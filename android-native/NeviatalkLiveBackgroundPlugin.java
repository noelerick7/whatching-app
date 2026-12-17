package com.ricks.whatching;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** NEVIATALK 2.10.6 — demare/kanpe foreground service live la. */
@CapacitorPlugin(name = "NeviatalkLiveBackground")
public class NeviatalkLiveBackgroundPlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {
        String title = call.getString("title", "NEVIATALK LIVE");
        try {
            NeviatalkLiveService.start(getContext(), title);
            JSObject result = new JSObject();
            result.put("running", true);
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Live background service pa ka demare", e);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        try {
            NeviatalkLiveService.stop(getContext());
        } catch (Exception ignored) {}
        JSObject result = new JSObject();
        result.put("running", false);
        call.resolve(result);
    }

    @PluginMethod
    public void isRunning(PluginCall call) {
        JSObject result = new JSObject();
        result.put("running", NeviatalkLiveService.isRunning());
        call.resolve(result);
    }
}
