package com.ricks.whatching;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.PixelFormat;
import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.media.Image;
import android.media.ImageReader;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.util.Base64;
import android.util.DisplayMetrics;
import android.view.WindowManager;

import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;

/**
 * NEVIATALK 2.9.0 — sèvis pataje ekran natif (MediaProjection).
 *
 * Poukisa : getDisplayMedia pa disponib nan WebView Android la,
 * donk Mòd 3 (pataje ekran) te echwe nan app la. Sèvis sa a
 * kaptire ekran an ak MediaProjection + VirtualDisplay +
 * ImageReader, li redui l (maksimòm 720px lajè), li konprese
 * chak imaj an JPEG (~10 imaj pa segonn) epi li voye yo bay
 * plugin an, ki pase yo bay JS. JS la desine yo sou yon canvas
 * epi canvas.captureStream(10) vin sous videyo live la.
 *
 * Android 14 : sèvis foreground la dwe demare ak tip
 * mediaProjection ANVAN yo kreye MediaProjection la, epi yo
 * dwe anrejistre yon callback anvan createVirtualDisplay.
 * Pa gen son anndan telefòn nan (mikwo a pase apa nan JS).
 */
public class NeviatalkScreenService extends Service {

    public interface FrameListener {
        void onFrame(String jpegBase64, int width, int height);
        void onStopped(String reason);
    }

    private static final String CHANNEL_ID = "neviatalk_screen";
    private static final int NOTIFICATION_ID = 2901;
    private static final int MAX_WIDTH = 720;
    private static final int MAX_HEIGHT = 1280;
    private static final long FRAME_INTERVAL_MS = 100; // ~10 fps
    private static final int JPEG_QUALITY = 60;

    public static final String EXTRA_RESULT_CODE = "resultCode";
    public static final String EXTRA_RESULT_DATA = "resultData";

    private static volatile FrameListener listener;
    private static volatile NeviatalkScreenService instance;

    private MediaProjection projection;
    private VirtualDisplay virtualDisplay;
    private ImageReader imageReader;
    private HandlerThread captureThread;
    private Handler captureHandler;
    private long lastFrameAt = 0;
    private boolean stopping = false;

    public static void setListener(FrameListener frameListener) {
        listener = frameListener;
    }

    public static boolean isRunning() {
        return instance != null;
    }

    /** Sispann kaptire a (depi plugin an / fen live la). */
    public static void stopCapture(Context context) {
        NeviatalkScreenService service = instance;
        if (service != null) {
            service.shutdown("stopped");
        } else {
            context.stopService(new Intent(context, NeviatalkScreenService.class));
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null || !intent.hasExtra(EXTRA_RESULT_DATA)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        instance = this;
        // Android 14 : foreground ak tip mediaProjection anvan tout bagay.
        startForegroundWithNotification();

        int resultCode = intent.getIntExtra(EXTRA_RESULT_CODE, 0);
        Intent resultData = intent.getParcelableExtra(EXTRA_RESULT_DATA);
        MediaProjectionManager manager = (MediaProjectionManager)
            getSystemService(Context.MEDIA_PROJECTION_SERVICE);
        if (manager == null || resultData == null) {
            shutdown("unavailable");
            return START_NOT_STICKY;
        }
        try {
            projection = manager.getMediaProjection(resultCode, resultData);
        } catch (Exception e) {
            shutdown("unavailable");
            return START_NOT_STICKY;
        }
        if (projection == null) {
            shutdown("unavailable");
            return START_NOT_STICKY;
        }
        // Obligatwa sou Android 14 anvan createVirtualDisplay.
        projection.registerCallback(new MediaProjection.Callback() {
            @Override
            public void onStop() {
                // Itilizatè a sispann pataje a (oswa sistèm nan).
                shutdown("projection_stopped");
            }
        }, null);

        DisplayMetrics metrics = new DisplayMetrics();
        WindowManager windowManager =
            (WindowManager) getSystemService(Context.WINDOW_SERVICE);
        int screenWidth;
        int screenHeight;
        int density;
        if (windowManager != null) {
            windowManager.getDefaultDisplay().getRealMetrics(metrics);
            screenWidth = metrics.widthPixels;
            screenHeight = metrics.heightPixels;
            density = metrics.densityDpi;
        } else {
            screenWidth = MAX_WIDTH;
            screenHeight = MAX_HEIGHT;
            density = DisplayMetrics.DENSITY_DEFAULT;
        }
        // Redui : maksimòm 720px lajè / 1280px wotè, menm pwopòsyon.
        float scale = Math.min(1f, Math.min(
            (float) MAX_WIDTH / screenWidth,
            (float) MAX_HEIGHT / screenHeight));
        int width = Math.max(2, Math.round(screenWidth * scale) & ~1);
        int height = Math.max(2, Math.round(screenHeight * scale) & ~1);

        captureThread = new HandlerThread("neviatalk-screen-capture");
        captureThread.start();
        captureHandler = new Handler(captureThread.getLooper());

        imageReader = ImageReader.newInstance(
            width, height, PixelFormat.RGBA_8888, 2);
        imageReader.setOnImageAvailableListener(
            reader -> onImageAvailable(reader, width, height), captureHandler);
        try {
            virtualDisplay = projection.createVirtualDisplay(
                "NEVIATALK LIVE",
                width, height, density,
                DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
                imageReader.getSurface(), null, captureHandler);
        } catch (Exception e) {
            shutdown("unavailable");
            return START_NOT_STICKY;
        }
        return START_NOT_STICKY;
    }

    private void onImageAvailable(ImageReader reader, int width, int height) {
        Image image = null;
        try {
            image = reader.acquireLatestImage();
            if (image == null || stopping) return;
            long now = System.currentTimeMillis();
            if (now - lastFrameAt < FRAME_INTERVAL_MS) return;
            lastFrameAt = now;

            Image.Plane plane = image.getPlanes()[0];
            ByteBuffer buffer = plane.getBuffer();
            int pixelStride = plane.getPixelStride();
            int rowStride = plane.getRowStride();
            int rowPadding = rowStride - pixelStride * width;
            int paddedWidth = width + rowPadding / pixelStride;

            Bitmap padded = Bitmap.createBitmap(
                paddedWidth, height, Bitmap.Config.ARGB_8888);
            padded.copyPixelsFromBuffer(buffer);
            Bitmap frame = (paddedWidth == width)
                ? padded
                : Bitmap.createBitmap(padded, 0, 0, width, height);
            if (frame != padded) padded.recycle();

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            frame.compress(Bitmap.CompressFormat.JPEG, JPEG_QUALITY, out);
            frame.recycle();
            String base64 = Base64.encodeToString(
                out.toByteArray(), Base64.NO_WRAP);
            FrameListener current = listener;
            if (current != null && !stopping) {
                current.onFrame(base64, width, height);
            }
        } catch (Exception ignored) {
            // Yon imaj ki echwe pa dwe touye live la.
        } finally {
            if (image != null) image.close();
        }
    }

    private void startForegroundWithNotification() {
        NotificationManager manager =
            (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID, "NEVIATALK LIVE — pataje ekran",
                NotificationManager.IMPORTANCE_LOW);
            channel.setDescription(
                "Ekran w ap pataje an dirèk sou NEVIATALK LIVE");
            manager.createNotificationChannel(channel);
        }
        Intent openApp = getPackageManager()
            .getLaunchIntentForPackage(getPackageName());
        PendingIntent contentIntent = null;
        if (openApp != null) {
            int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                pendingFlags |= PendingIntent.FLAG_IMMUTABLE;
            }
            contentIntent = PendingIntent.getActivity(
                this, 0, openApp, pendingFlags);
        }
        Notification.Builder builder =
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(this, CHANNEL_ID)
                : new Notification.Builder(this);
        builder
            .setSmallIcon(android.R.drawable.presence_video_online)
            .setContentTitle("NEVIATALK LIVE")
            .setContentText("Ekran w ap pataje an dirèk")
            .setOngoing(true);
        if (contentIntent != null) builder.setContentIntent(contentIntent);
        Notification notification = builder.build();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIFICATION_ID, notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    private synchronized void shutdown(String reason) {
        if (stopping) return;
        stopping = true;
        try {
            if (virtualDisplay != null) virtualDisplay.release();
        } catch (Exception ignored) {}
        virtualDisplay = null;
        try {
            if (imageReader != null) imageReader.close();
        } catch (Exception ignored) {}
        imageReader = null;
        try {
            if (projection != null) projection.stop();
        } catch (Exception ignored) {}
        projection = null;
        if (captureThread != null) {
            captureThread.quitSafely();
            captureThread = null;
        }
        if (instance == this) instance = null;
        try {
            stopForeground(true);
        } catch (Exception ignored) {}
        stopSelf();
        FrameListener current = listener;
        if (current != null) current.onStopped(reason);
    }

    @Override
    public void onDestroy() {
        if (!stopping) shutdown("destroyed");
        super.onDestroy();
    }
}
