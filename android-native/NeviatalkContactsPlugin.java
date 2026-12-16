package com.ricks.whatching;

import android.Manifest;
import android.database.Cursor;
import android.provider.ContactsContract;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.HashSet;
import java.util.Set;

/**
 * NEVIATALK 2.7.1 — plugin natif sinkronizasyon kontak telefòn.
 *
 * Nou ranplase @capacitor-community/contacts (ki pa t fyab ak
 * Capacitor 7 sou aparèy itilizatè yo) ak pwòp plugin pa nou :
 * li li ContactsContract dirèkteman, ak pèmisyon READ_CONTACTS.
 * Nimewo yo rete sou telefòn nan : kliyan an matche yo lokalman
 * ak kont NEVIATALK yo, epi UI a montre non sèlman.
 */
@CapacitorPlugin(
    name = "NeviatalkContacts",
    permissions = {
        @Permission(
            alias = "contacts",
            strings = { Manifest.permission.READ_CONTACTS }
        )
    }
)
public class NeviatalkContactsPlugin extends Plugin {

    @PluginMethod
    public void checkPermissions(PluginCall call) {
        JSObject result = new JSObject();
        result.put("contacts", permissionState());
        call.resolve(result);
    }

    @PluginMethod
    public void requestPermissions(PluginCall call) {
        if (getPermissionState("contacts") == PermissionState.GRANTED) {
            JSObject result = new JSObject();
            result.put("contacts", "granted");
            call.resolve(result);
            return;
        }
        requestPermissionForAlias("contacts", call, "contactsPermissionCallback");
    }

    @PermissionCallback
    private void contactsPermissionCallback(PluginCall call) {
        JSObject result = new JSObject();
        result.put("contacts", permissionState());
        call.resolve(result);
    }

    private String permissionState() {
        PermissionState state = getPermissionState("contacts");
        if (state == PermissionState.GRANTED) return "granted";
        if (state == PermissionState.DENIED) return "denied";
        return "prompt";
    }

    @PluginMethod
    public void getContacts(PluginCall call) {
        if (getPermissionState("contacts") != PermissionState.GRANTED) {
            call.reject("Pèmisyon kontak yo pa bay.", "PERMISSION_DENIED");
            return;
        }
        new Thread(() -> {
            JSArray contacts = new JSArray();
            Set<String> seen = new HashSet<>();
            Cursor cursor = null;
            try {
                cursor = getContext().getContentResolver().query(
                    ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                    new String[] {
                        ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                        ContactsContract.CommonDataKinds.Phone.NUMBER
                    },
                    null, null,
                    ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " ASC"
                );
                if (cursor != null) {
                    int nameIdx = cursor.getColumnIndex(
                        ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME);
                    int numberIdx = cursor.getColumnIndex(
                        ContactsContract.CommonDataKinds.Phone.NUMBER);
                    while (cursor.moveToNext()) {
                        String name = nameIdx >= 0 ? cursor.getString(nameIdx) : null;
                        String number = numberIdx >= 0 ? cursor.getString(numberIdx) : null;
                        if (number == null || number.trim().isEmpty()) continue;
                        String key = (name == null ? "" : name) + "|" +
                            number.replaceAll("[^0-9]", "");
                        if (!seen.add(key)) continue;
                        JSObject entry = new JSObject();
                        entry.put("name", name == null ? "" : name);
                        entry.put("number", number);
                        contacts.put(entry);
                        if (contacts.length() >= 5000) break;
                    }
                }
                JSObject result = new JSObject();
                result.put("contacts", contacts);
                call.resolve(result);
            } catch (Exception e) {
                call.reject("Erè lekti kontak yo : " + e.getMessage(), "READ_ERROR", e);
            } finally {
                if (cursor != null) cursor.close();
            }
        }).start();
    }
}
