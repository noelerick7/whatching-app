package com.ricks.whatching;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

/**
 * NEVIATALK 2.3.0 — chanèl notifikasyon yo.
 * - neviatalk_calls : gwo enpòtans, sonri apèl telefòn nan,
 *   vibrasyon — pou apèl k ap antre yo sonnen tankou yon apèl nòmal.
 * - neviatalk_messages : mesaj ak anons yo.
 * Kreye depi MainActivity (chak demaraj) ak depi sèvis FCM la,
 * pou chanèl yo egziste anvan premye push la rive.
 */
public final class NeviatalkChannels {
    public static final String CALLS = "neviatalk_calls";
    public static final String MESSAGES = "neviatalk_messages_v2";

    private NeviatalkChannels() {}

    /** Sonje id notifikasyon apèl aktif yo pou nou ka anile yo
     *  lè app la louvri (ekran apèl JS la pran relè a). */
    public static void rememberCallNotification(Context context, int id) {
        java.util.Set<String> ids = new java.util.HashSet<>(
            context.getSharedPreferences("neviatalk_calls", Context.MODE_PRIVATE)
                .getStringSet("ids", new java.util.HashSet<String>()));
        ids.add(String.valueOf(id));
        context.getSharedPreferences("neviatalk_calls", Context.MODE_PRIVATE)
            .edit().putStringSet("ids", ids).apply();
    }

    public static void cancelActiveCallNotifications(Context context) {
        NotificationManager manager =
            (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        java.util.Set<String> ids =
            context.getSharedPreferences("neviatalk_calls", Context.MODE_PRIVATE)
                .getStringSet("ids", new java.util.HashSet<String>());
        if (manager != null) {
            for (String id : ids) {
                try { manager.cancel(Integer.parseInt(id)); } catch (Exception ignored) {}
            }
        }
        context.getSharedPreferences("neviatalk_calls", Context.MODE_PRIVATE)
            .edit().remove("ids").apply();
    }

    public static void create(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager =
            (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;

        NotificationChannel calls = new NotificationChannel(
            CALLS, "Apèl NEVIATALK", NotificationManager.IMPORTANCE_HIGH);
        calls.setDescription("Apèl k ap antre sou NEVIATALK");
        calls.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        calls.enableVibration(true);
        calls.setVibrationPattern(new long[] {0, 800, 400, 800, 400, 800});
        Uri ringtone = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        if (ringtone != null) {
            AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();
            calls.setSound(ringtone, attrs);
        }
        manager.createNotificationChannel(calls);

        NotificationChannel messages = new NotificationChannel(
            MESSAGES, "Mesaj NEVIATALK", NotificationManager.IMPORTANCE_HIGH);
        messages.setDescription("Nouvo mesaj ak anons NEVIATALK");
        messages.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        messages.enableVibration(true);
        messages.setVibrationPattern(new long[] {0, 250, 150, 250});
        Uri msgSound = RingtoneManager.getDefaultUri(
            RingtoneManager.TYPE_NOTIFICATION);
        if (msgSound != null) {
            AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();
            messages.setSound(msgSound, attrs);
        }
        manager.createNotificationChannel(messages);
    }
}
