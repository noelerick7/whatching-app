package com.ricks.whatching;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.media.projection.MediaProjectionManager;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import androidx.activity.result.ActivityResult;

/**
 * NEVIATALK 2.9.0 — plugin natif pataje ekran (Mòd 3 NEVIATALK LIVE).
 *
 * getDisplayMedia pa disponib nan WebView Android la, donk nou
 * pase pa MediaProjection : start() montre dyalòg pèmisyon
 * Android la, apre sa li lanse NeviatalkScreenService (foreground,
 * tip mediaProjection) ki kaptire ekran an epi voye imaj JPEG
 * (base64, ~720p / ~10 fps) bay JS via evènman "frame". JS la
 * desine yo sou yon canvas epi canvas.captureStream(10) vin sous
 * videyo live la. Evènman "stopped" la avèti JS lè pataje a fini
 * (itilizatè a sispann li, oswa sistèm nan koupe l).
 */
@CapacitorPlugin(name = "NeviatalkScreenShare")
public class NeviatalkScreenSharePlugin extends Plugin {

    @Override
    public void load() {
        NeviatalkScreenService.setListener(new NeviatalkScreenService.FrameListener() {
            @Override
            public void onFrame(String jpegBase64, int width, int height) {
                JSObject data = new JSObject();
                data.put("jpeg", jpegBase64);
                data.put("width", width);
                data.put("height", height);
                notifyListeners("frame", data);
            }

            @Override
            public void onStopped(String reason) {
                JSObject data = new JSObject();
                data.put("reason", reason);
                notifyListeners("stopped", data);
            }
        });
    }

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject result = new JSObject();
        result.put("available",
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP);
        result.put("running", NeviatalkScreenService.isRunning());
        call.resolve(result);
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.LOLLIPOP) {
            call.reject("Pataje ekran an pa disponib sou aparèy sa a.",
                "UNAVAILABLE");
            return;
        }
        MediaProjectionManager manager = (MediaProjectionManager)
            getContext().getSystemService(Context.MEDIA_PROJECTION_SERVICE);
        if (manager == null) {
            call.reject("Pataje ekran an pa disponib sou aparèy sa a.",
                "UNAVAILABLE");
            return;
        }
        // Dyalòg pèmisyon Android la : « Kòmanse anrejistre oswa
        // difize ak NEVIATALK ? » — itilizatè a deside.
        Intent intent = manager.createScreenCaptureIntent();
        startActivityForResult(call, intent, "screenCaptureCallback");
    }

    @ActivityCallback
    private void screenCaptureCallback(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK
                || result.getData() == null) {
            call.reject("Ou pa bay pèmisyon pataje ekran an.",
                "PERMISSION_DENIED");
            return;
        }
        Intent service = new Intent(getContext(), NeviatalkScreenService.class);
        service.putExtra(NeviatalkScreenService.EXTRA_RESULT_CODE,
            result.getResultCode());
        service.putExtra(NeviatalkScreenService.EXTRA_RESULT_DATA,
            result.getData());
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                getContext().startForegroundService(service);
            } else {
                getContext().startService(service);
            }
        } catch (Exception e) {
            call.reject("Pataje ekran an pa ka kòmanse sou aparèy sa a.",
                "START_FAILED", e);
            return;
        }
        JSObject resultObject = new JSObject();
        resultObject.put("started", true);
        call.resolve(resultObject);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        NeviatalkScreenService.stopCapture(getContext());
        JSObject result = new JSObject();
        result.put("stopped", true);
        call.resolve(result);
    }

    @Override
    protected void handleOnDestroy() {
        NeviatalkScreenService.stopCapture(getContext());
        super.handleOnDestroy();
    }
}
