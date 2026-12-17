package com.ricks.whatching;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/** NEVIATALK 2.10.6 — foreground service pandan live ofisyèl la.
 * Kenbe pwosesis app la (WebView + playlist videyo + WebRTC)
 * vivan lè admin nan minimize app la oswa ekran an fèmen,
 * otan Android pèmèt. Si telefòn nan fèmen / pa gen entènèt,
 * live la pa ka kontinye. */
public class NeviatalkLiveService extends Service {
    private static final String CHANNEL_ID = "neviatalk_live_background";
    private static final int NOTIFICATION_ID = 2106;
    private static volatile NeviatalkLiveService instance;
    private PowerManager.WakeLock wakeLock;

    public static boolean isRunning() { return instance != null; }

    public static void start(Context context, String title) {
        Intent intent = new Intent(context, NeviatalkLiveService.class);
        if (title != null) intent.putExtra("title", title);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(intent);
        } else {
            context.startService(intent);
        }
    }

    public static void stop(Context context) {
        NeviatalkLiveService service = instance;
        if (service != null) service.shutdown();
        else context.stopService(new Intent(context, NeviatalkLiveService.class));
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        instance = this;
        String title = intent != null ? intent.getStringExtra("title") : null;
        startForegroundWithNotification(title);
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null && (wakeLock == null || !wakeLock.isHeld())) {
                wakeLock = pm.newWakeLock(
                    PowerManager.PARTIAL_WAKE_LOCK, "NEVIATALK:LiveBackground");
                wakeLock.setReferenceCounted(false);
                wakeLock.acquire();
            }
        } catch (Exception ignored) {}
        return START_STICKY;
    }

    private void startForegroundWithNotification(String liveTitle) {
        NotificationManager manager = (NotificationManager)
            getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID, "NEVIATALK LIVE an background",
                NotificationManager.IMPORTANCE_LOW);
            channel.setDescription("Live ofisyèl la ap kontinye an background");
            manager.createNotificationChannel(channel);
        }
        Intent openApp = getPackageManager().getLaunchIntentForPackage(getPackageName());
        PendingIntent contentIntent = null;
        if (openApp != null) {
            int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                pendingFlags |= PendingIntent.FLAG_IMMUTABLE;
            }
            contentIntent = PendingIntent.getActivity(this, 2106, openApp, pendingFlags);
        }
        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? new Notification.Builder(this, CHANNEL_ID)
            : new Notification.Builder(this);
        builder.setSmallIcon(android.R.drawable.presence_video_online)
            .setContentTitle("🔴 NEVIATALK LIVE ap kontinye")
            .setContentText(liveTitle != null && !liveTitle.isEmpty()
                ? liveTitle : "Live la ap kontinye an background")
            .setOngoing(true)
            .setCategory(Notification.CATEGORY_SERVICE);
        if (contentIntent != null) builder.setContentIntent(contentIntent);
        Notification notification = builder.build();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIFICATION_ID, notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    private synchronized void shutdown() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        } catch (Exception ignored) {}
        wakeLock = null;
        if (instance == this) instance = null;
        try { stopForeground(true); } catch (Exception ignored) {}
        stopSelf();
    }

    @Override
    public void onDestroy() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        } catch (Exception ignored) {}
        if (instance == this) instance = null;
        super.onDestroy();
    }
}
