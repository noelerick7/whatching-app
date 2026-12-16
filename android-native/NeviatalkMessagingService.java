package com.ricks.whatching;

import android.app.ActivityManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;

import androidx.core.app.NotificationCompat;

import com.capacitorjs.plugins.pushnotifications.PushNotificationsPlugin;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import java.util.Map;

/**
 * NEVIATALK 2.3.0 — sèvis FCM natif la.
 *
 * Li ranplase sèvis plugin Capacitor a (tools:node="remove" nan
 * manifest la) epi li deleje ba li tout sa ki pa apèl, pou
 * evènman JS yo (registration, pushNotificationReceived,
 * pushNotificationActionPerformed) kontinye mache.
 *
 * Apèl (data type=call / group-call, gwo priyorite, data-only) :
 * si app la an aryèplan oswa fèmen, nou montre yon notifikasyon
 * full-screen kategori CALL sou chanèl "Apèl NEVIATALK" la —
 * sonri apèl telefòn nan, vibrasyon, bouton Aksepte / Refize —
 * ki louvri app la dirèkteman sou ekran apèl k ap antre a
 * (lyen neviatalk://call/...). Si app la devan, ekran apèl JS la
 * deja sone, kidonk nou pa montre notifikasyon an (pa gen doub son).
 *
 * Nivo ki atenn : notifikasyon full-screen tankou WhatsApp/Signal
 * anvan ConnectionService — se pa UI apèl sistèm Android la
 * (ConnectionService/Telecom), men apèl la monte sou ekran
 * verouye a ak Aksepte / Refize.
 */
public class NeviatalkMessagingService extends FirebaseMessagingService {

    @Override
    public void onNewToken(String token) {
        PushNotificationsPlugin.onNewToken(token);
    }

    @Override
    public void onMessageReceived(RemoteMessage remoteMessage) {
        Map<String, String> data = remoteMessage.getData();
        String type = data.get("type");
        NeviatalkChannels.create(this);

        if ("call".equals(type) || "group-call".equals(type)) {
            if (isAppInForeground()) {
                // Ekran apèl JS la ap sone deja (WebSocket/push JS).
                PushNotificationsPlugin.sendRemoteMessage(remoteMessage);
            } else {
                showIncomingCallNotification(data);
            }
            return;
        }
        if ("call-cancelled".equals(type)) {
            cancelCallNotification(data);
            PushNotificationsPlugin.sendRemoteMessage(remoteMessage);
            return;
        }
        // Mesaj / anons / lòt : plugin Capacitor a jere yo
        // (notifikasyon sistèm lè app la fèmen, evènman JS lè l devan).
        PushNotificationsPlugin.sendRemoteMessage(remoteMessage);
    }

    private boolean isAppInForeground() {
        ActivityManager manager =
            (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
        if (manager == null) return false;
        java.util.List<ActivityManager.RunningAppProcessInfo> processes =
            manager.getRunningAppProcesses();
        if (processes == null) return false;
        for (ActivityManager.RunningAppProcessInfo process : processes) {
            if (process.processName.equals(getPackageName())) {
                return process.importance ==
                    ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND;
            }
        }
        return false;
    }

    private int notificationId(Map<String, String> data) {
        String key = data.get("callId");
        if (key == null) key = data.get("groupId");
        if (key == null) key = "neviatalk-call";
        return 7300 + Math.abs(key.hashCode() % 100000);
    }

    private void cancelCallNotification(Map<String, String> data) {
        NotificationManager manager =
            (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null) manager.cancel(notificationId(data));
    }

    private PendingIntent deepLinkIntent(String url, int requestCode) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        intent.setPackage(getPackageName());
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
            | Intent.FLAG_ACTIVITY_CLEAR_TOP
            | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getActivity(this, requestCode, intent, flags);
    }

    private void showIncomingCallNotification(Map<String, String> data) {
        boolean group = "group-call".equals(data.get("type"));
        boolean video = "1".equals(data.get("video"));
        String fromName = data.get("fromName");
        String groupName = data.get("groupName");
        String title = group
            ? (groupName != null ? groupName : "NEVIATALK")
            : (fromName != null ? fromName : "NEVIATALK");
        String text = group
            ? "Apèl gwoup ap antre…"
            : (video ? "Apèl videyo ap antre…" : "Apèl vwa ap antre…");

        String base;
        if (group) {
            base = "neviatalk://group-call/";
        } else {
            base = "neviatalk://call/";
        }
        String query = "?callId=" + Uri.encode(value(data.get("callId")))
            + "&groupId=" + Uri.encode(value(data.get("groupId")))
            + "&from=" + Uri.encode(value(data.get("from")))
            + "&video=" + (video ? "1" : "0");
        int id = notificationId(data);
        PendingIntent contentIntent =
            deepLinkIntent(base + "incoming" + query, id);
        PendingIntent acceptIntent =
            deepLinkIntent(base + "accept" + query, id + 1);
        PendingIntent declineIntent =
            deepLinkIntent(base + "decline" + query, id + 2);

        NotificationCompat.Builder builder =
            new NotificationCompat.Builder(this, NeviatalkChannels.CALLS)
                .setSmallIcon(android.R.drawable.sym_call_incoming)
                .setContentTitle(title)
                .setContentText(text)
                .setCategory(NotificationCompat.CATEGORY_CALL)
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setOngoing(true)
                .setAutoCancel(false)
                .setOnlyAlertOnce(false)
                .setTimeoutAfter(60000)
                .setContentIntent(contentIntent)
                .setFullScreenIntent(contentIntent, true)
                .addAction(android.R.drawable.sym_call_outgoing,
                    "Aksepte", acceptIntent)
                .addAction(android.R.drawable.sym_call_missed,
                    "Refize", declineIntent);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            builder.setSound(android.media.RingtoneManager.getDefaultUri(
                android.media.RingtoneManager.TYPE_RINGTONE));
            builder.setVibrate(new long[] {0, 800, 400, 800, 400, 800});
        }
        Notification notification = builder.build();
        notification.flags |= Notification.FLAG_INSISTENT;

        // Reve ekran an pou apèl la parèt sou ekran verouye a.
        try {
            PowerManager power =
                (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (power != null) {
                PowerManager.WakeLock lock = power.newWakeLock(
                    PowerManager.SCREEN_BRIGHT_WAKE_LOCK
                        | PowerManager.ACQUIRE_CAUSES_WAKEUP
                        | PowerManager.ON_AFTER_RELEASE,
                    "neviatalk:incoming-call");
                lock.acquire(60000);
            }
        } catch (Exception ignored) {}

        NotificationManager manager =
            (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        NeviatalkChannels.rememberCallNotification(this, id);
        if (manager != null) manager.notify(id, notification);
    }

    private static String value(String s) {
        return s == null ? "" : s;
    }
}
