package com.ricks.whatching;

import android.app.DownloadManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileInputStream;
import java.security.MessageDigest;

/**
 * NEVIATALK 2.12.0 — aktyalizasyon otomatik.
 * DownloadManager telechaje nouvo APK a an background (Wi-Fi oswa
 * done mobil), ak notifikasyon pwogrè Android la. Lè l fini, nou
 * louvri enstalasyon Android la otomatikman sou ansyen app la :
 * kont la ak done yo rete. Android egzije itilizatè a tape
 * « Enstale » pou konfime (sekirite) — okenn app pa ka enstale
 * an silans san Play Store / device-owner.
 */
@CapacitorPlugin(name = "NeviatalkUpdater")
public class NeviatalkUpdaterPlugin extends Plugin {
    private static final String PREFS = "neviatalk_updater";
    private static final String KEY_ID = "download_id";
    private static final String KEY_VERSION = "version";
    private static final String KEY_URL = "url";
    private static final String KEY_SHA = "sha256";
    private static final String KEY_SIZE = "size";

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private DownloadManager dm() {
        return (DownloadManager) getContext()
                .getSystemService(Context.DOWNLOAD_SERVICE);
    }

    private File apkFile(String version) {
        File dir = getContext().getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
        if (dir == null) dir = getContext().getFilesDir();
        return new File(dir, "NEVIATALK-" + version + ".apk");
    }

    private JSObject statusObject() {
        JSObject out = new JSObject();
        SharedPreferences p = prefs();
        long id = p.getLong(KEY_ID, -1);
        String version = p.getString(KEY_VERSION, null);
        out.put("downloadId", id);
        out.put("version", version);
        out.put("status", "none");
        out.put("progress", 0);
        out.put("downloadedBytes", 0);
        out.put("totalBytes", p.getLong(KEY_SIZE, 0));
        if (id < 0 || version == null) return out;
        Cursor c = null;
        try {
            c = dm().query(new DownloadManager.Query().setFilterById(id));
            if (c != null && c.moveToFirst()) {
                int status = c.getInt(c.getColumnIndexOrThrow(
                        DownloadManager.COLUMN_STATUS));
                long done = c.getLong(c.getColumnIndexOrThrow(
                        DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                long total = c.getLong(c.getColumnIndexOrThrow(
                        DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
                out.put("downloadedBytes", done);
                if (total > 0) out.put("totalBytes", total);
                if (total > 0) {
                    out.put("progress", (int) Math.min(100, done * 100 / total));
                }
                if (status == DownloadManager.STATUS_SUCCESSFUL) {
                    out.put("status", "downloaded");
                    out.put("progress", 100);
                } else if (status == DownloadManager.STATUS_FAILED) {
                    out.put("status", "failed");
                    out.put("reason", c.getInt(c.getColumnIndexOrThrow(
                            DownloadManager.COLUMN_REASON)));
                } else if (status == DownloadManager.STATUS_PAUSED) {
                    out.put("status", "paused");
                } else {
                    out.put("status", "downloading");
                }
                return out;
            }
        } catch (Exception ignored) {
        } finally {
            if (c != null) c.close();
        }
        // DownloadManager pa konnen id a ankò : si fichye a la, li fini.
        File f = apkFile(version);
        if (f.exists() && f.length() > 1000000) {
            out.put("status", "downloaded");
            out.put("progress", 100);
            out.put("downloadedBytes", f.length());
            out.put("totalBytes", f.length());
        } else {
            out.put("status", "failed");
        }
        return out;
    }

    @PluginMethod
    public void getState(PluginCall call) {
        call.resolve(statusObject());
    }

    @PluginMethod
    public void startDownload(PluginCall call) {
        String url = call.getString("url");
        String version = call.getString("version");
        String sha = call.getString("sha256", "");
        long size = call.getLong("size", 0L);
        if (url == null || version == null ||
                !url.startsWith("https://github.com/noelerick7/whatching-app/")) {
            call.reject("URL aktyalizasyon an pa valab");
            return;
        }
        // Pa telechaje de fwa menm vèsyon an.
        JSObject current = statusObject();
        if (version.equals(current.getString("version")) &&
                !"failed".equals(current.getString("status")) &&
                !"none".equals(current.getString("status"))) {
            call.resolve(current);
            return;
        }
        try {
            File dest = apkFile(version);
            if (dest.exists()) dest.delete();
            DownloadManager.Request req =
                    new DownloadManager.Request(Uri.parse(url));
            req.setTitle("NEVIATALK " + version);
            req.setDescription("NEVIATALK");
            req.setMimeType("application/vnd.android.package-archive");
            req.setAllowedNetworkTypes(
                    DownloadManager.Request.NETWORK_WIFI |
                    DownloadManager.Request.NETWORK_MOBILE);
            req.setAllowedOverRoaming(true);
            req.setNotificationVisibility(
                    DownloadManager.Request.VISIBILITY_VISIBLE);
            req.setDestinationUri(Uri.fromFile(dest));
            long id = dm().enqueue(req);
            prefs().edit()
                    .putLong(KEY_ID, id)
                    .putString(KEY_VERSION, version)
                    .putString(KEY_URL, url)
                    .putString(KEY_SHA, sha == null ? "" : sha)
                    .putLong(KEY_SIZE, size)
                    .apply();
            call.resolve(statusObject());
        } catch (Exception e) {
            call.reject("Telechajman an pa ka kòmanse", e);
        }
    }

    private String sha256(File f) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (FileInputStream in = new FileInputStream(f)) {
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) md.update(buf, 0, n);
        }
        StringBuilder sb = new StringBuilder();
        for (byte b : md.digest()) sb.append(String.format("%02x", b));
        return sb.toString();
    }

    @PluginMethod
    public void install(PluginCall call) {
        SharedPreferences p = prefs();
        String version = call.getString("version", p.getString(KEY_VERSION, null));
        if (version == null) {
            call.reject("Pa gen aktyalizasyon telechaje");
            return;
        }
        File f = apkFile(version);
        if (!f.exists() || f.length() < 1000000) {
            call.reject("Fichye aktyalizasyon an pa la");
            return;
        }
        long expectedSize = p.getLong(KEY_SIZE, 0);
        if (expectedSize > 0 && f.length() != expectedSize) {
            call.reject("Gwosè fichye a pa koresponn");
            return;
        }
        String expectedSha = p.getString(KEY_SHA, "");
        if (expectedSha != null && !expectedSha.isEmpty()) {
            try {
                if (!expectedSha.equalsIgnoreCase(sha256(f))) {
                    call.reject("Checksum fichye a pa koresponn");
                    return;
                }
            } catch (Exception e) {
                call.reject("Pa ka verifye fichye a", e);
                return;
            }
        }
        Context ctx = getContext();
        // Android 8+ : otorizasyon « enstale app enkoni » pou app sa a.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
                !ctx.getPackageManager().canRequestPackageInstalls()) {
            try {
                Intent settings = new Intent(
                        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + ctx.getPackageName()));
                settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(settings);
                JSObject out = new JSObject();
                out.put("opened", "settings");
                call.resolve(out);
                return;
            } catch (Exception ignored) {}
        }
        try {
            Uri uri = FileProvider.getUriForFile(ctx,
                    ctx.getPackageName() + ".fileprovider", f);
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(uri,
                    "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK |
                    Intent.FLAG_GRANT_READ_URI_PERMISSION);
            ctx.startActivity(intent);
            JSObject out = new JSObject();
            out.put("opened", "installer");
            call.resolve(out);
        } catch (Exception e) {
            call.reject("Enstalasyon an pa ka louvri", e);
        }
    }

    @PluginMethod
    public void clear(PluginCall call) {
        long id = prefs().getLong(KEY_ID, -1);
        try {
            if (id >= 0) dm().remove(id);
        } catch (Exception ignored) {}
        prefs().edit().clear().apply();
        call.resolve(new JSObject());
    }
}
