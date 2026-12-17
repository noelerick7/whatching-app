package com.ricks.whatching;

import android.app.Activity;
import android.content.Context;
import android.os.Bundle;

import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.credentials.exceptions.NoCredentialException;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetGoogleIdOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

import java.util.concurrent.Executors;

/**
 * NEVIATALK 2.10.0 — plugin natif Google Sign-In (Credential
 * Manager). JS la pase WEB CLIENT ID pwojè Firebase la (soti
 * nan /app-info sou sèvè a, GOOGLE_WEB_CLIENT_ID) epi plugin
 * la retounen ID token Google la ; sèvè NEVIATALK la verifye
 * token an (siyati JWKS, iss, aud, exp) anvan li lye/konekte
 * kont la.
 *
 * ATANSYON : google-services.json aktyèl la pa gen okenn
 * oauth_client (pa gen web client id) — jiskaske yo aktive
 * Google Sign-In nan Firebase (Authentication > Sign-in
 * method > Google) epi yo mete GOOGLE_WEB_CLIENT_ID sou
 * sèvè a, JS la pa rele plugin sa a epi bouton Google la di
 * klèman li poko konfigire. Nou pa janm envante yon client id.
 */
@CapacitorPlugin(name = "NeviatalkGoogleSignIn")
public class NeviatalkGoogleSignInPlugin extends Plugin {

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject result = new JSObject();
        result.put("available", true);
        call.resolve(result);
    }

    @PluginMethod
    public void signIn(final PluginCall call) {
        String serverClientId = call.getString("serverClientId", "");
        if (serverClientId == null || serverClientId.trim().isEmpty()) {
            call.reject(
                "Koneksyon Google la poko konfigire sou NEVIATALK.",
                "GOOGLE_NOT_CONFIGURED");
            return;
        }
        Activity activity = getActivity();
        Context context = activity != null ? activity : getContext();
        if (context == null) {
            call.reject("Pa ka louvri Google Sign-In kounye a.",
                "GOOGLE_UNAVAILABLE");
            return;
        }
        GetGoogleIdOption googleIdOption =
            new GetGoogleIdOption.Builder()
                .setServerClientId(serverClientId.trim())
                .setFilterByAuthorizedAccounts(false)
                .setAutoSelectEnabled(false)
                .build();
        GetCredentialRequest request = new GetCredentialRequest.Builder()
            .addCredentialOption(googleIdOption)
            .build();
        CredentialManager credentialManager =
            CredentialManager.create(context);
        credentialManager.getCredentialAsync(
            context,
            request,
            null,
            Executors.newSingleThreadExecutor(),
            new CredentialManagerCallback<GetCredentialResponse,
                    GetCredentialException>() {
                @Override
                public void onResult(GetCredentialResponse response) {
                    handleCredential(call, response.getCredential());
                }

                @Override
                public void onError(GetCredentialException e) {
                    if (e instanceof GetCredentialCancellationException) {
                        call.reject("Ou anile koneksyon Google la.",
                            "GOOGLE_CANCELLED");
                    } else if (e instanceof NoCredentialException) {
                        call.reject(
                            "Pa gen kont Google sou telefòn sa a. " +
                            "Ajoute kont Google ou a nan paramèt " +
                            "telefòn nan, oswa konekte ak kòd email la.",
                            "GOOGLE_NO_CREDENTIAL");
                    } else {
                        call.reject(
                            "Koneksyon Google la echwe. Eseye ankò, " +
                            "oswa konekte ak kòd email la.",
                            "GOOGLE_FAILED");
                    }
                }
            });
    }

    private void handleCredential(PluginCall call, Credential credential) {
        try {
            if (credential instanceof CustomCredential &&
                    GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
                        .equals(credential.getType())) {
                Bundle data = ((CustomCredential) credential).getData();
                GoogleIdTokenCredential googleCredential =
                    GoogleIdTokenCredential.createFrom(data);
                JSObject result = new JSObject();
                result.put("idToken", googleCredential.getIdToken());
                result.put("email", googleCredential.getId());
                result.put("name", googleCredential.getDisplayName());
                call.resolve(result);
                return;
            }
            call.reject("Koneksyon Google la echwe. Eseye ankò, " +
                "oswa konekte ak kòd email la.", "GOOGLE_FAILED");
        } catch (Exception e) {
            call.reject("Koneksyon Google la echwe. Eseye ankò, " +
                "oswa konekte ak kòd email la.", "GOOGLE_FAILED");
        }
    }
}
