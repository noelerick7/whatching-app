package com.ricks.whatching;

import android.os.Build;

import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.FragmentActivity;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.concurrent.Executor;

/**
 * NEVIATALK 2.11.1 — verouye app la ak rekonesans facial / anprent.
 * Itilize BiometricPrompt Android la : figi a ak anprent la depann
 * de sa telefòn nan genyen epi sa itilizatè a deja anrejistre nan
 * paramèt telefòn li. BIOMETRIC_WEAK kouvri rekonesans facial pifò
 * telefòn Android yo (figi a souvan pa "strong").
 */
@CapacitorPlugin(name = "NeviatalkBiometric")
public class NeviatalkBiometricPlugin extends Plugin {

    private int authenticators(boolean allowDeviceCredential) {
        int auth = BiometricManager.Authenticators.BIOMETRIC_WEAK;
        if (allowDeviceCredential
                && Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            auth |= BiometricManager.Authenticators.DEVICE_CREDENTIAL;
        }
        return auth;
    }

    @PluginMethod
    public void check(PluginCall call) {
        BiometricManager manager = BiometricManager.from(getContext());
        int weak = manager.canAuthenticate(
                BiometricManager.Authenticators.BIOMETRIC_WEAK);
        int strong = manager.canAuthenticate(
                BiometricManager.Authenticators.BIOMETRIC_STRONG);
        JSObject result = new JSObject();
        result.put("available",
                weak == BiometricManager.BIOMETRIC_SUCCESS
                        || strong == BiometricManager.BIOMETRIC_SUCCESS);
        result.put("enrolled",
                weak == BiometricManager.BIOMETRIC_SUCCESS
                        || strong == BiometricManager.BIOMETRIC_SUCCESS);
        result.put("noneEnrolled",
                weak == BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED
                        || strong
                        == BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED);
        result.put("noHardware",
                weak == BiometricManager.BIOMETRIC_ERROR_NO_HARDWARE
                        || weak
                        == BiometricManager.BIOMETRIC_ERROR_HW_UNAVAILABLE);
        result.put("code", weak);
        result.put("strongCode", strong);
        call.resolve(result);
    }

    @PluginMethod
    public void authenticate(PluginCall call) {
        String title = call.getString("title", "NEVIATALK");
        String subtitle = call.getString("subtitle", "");
        String cancel = call.getString("cancel", "Anile");
        boolean allowDevice = Boolean.TRUE.equals(
                call.getBoolean("allowDeviceCredential", false));
        FragmentActivity activity;
        try {
            activity = (FragmentActivity) getActivity();
        } catch (Exception e) {
            call.reject("Biometric pa disponib sou aparèy sa a", e);
            return;
        }
        if (activity == null) {
            call.reject("Biometric pa disponib kounye a");
            return;
        }
        Executor executor = ContextCompat.getMainExecutor(getContext());
        BiometricPrompt prompt = new BiometricPrompt(activity, executor,
                new BiometricPrompt.AuthenticationCallback() {
                    @Override
                    public void onAuthenticationSucceeded(
                            BiometricPrompt.AuthenticationResult result) {
                        JSObject out = new JSObject();
                        out.put("success", true);
                        call.resolve(out);
                    }

                    @Override
                    public void onAuthenticationError(int errorCode,
                            CharSequence errString) {
                        JSObject out = new JSObject();
                        out.put("success", false);
                        out.put("code", errorCode);
                        out.put("message", String.valueOf(errString));
                        // Negatif/anile : JS la deside (PIN an rete).
                        call.resolve(out);
                    }

                    @Override
                    public void onAuthenticationFailed() {
                        // Figi/anprent pa rekonèt : prompt la rete
                        // louvri, itilizatè a ka reeseye oswa anile.
                    }
                });
        BiometricPrompt.PromptInfo.Builder builder =
                new BiometricPrompt.PromptInfo.Builder()
                        .setTitle(title)
                        .setSubtitle(subtitle)
                        .setAllowedAuthenticators(authenticators(allowDevice));
        // Bouton negatif la pa konpatib ak DEVICE_CREDENTIAL.
        if (!(allowDevice
                && Build.VERSION.SDK_INT >= Build.VERSION_CODES.R)) {
            builder.setNegativeButtonText(cancel);
        }
        try {
            prompt.authenticate(builder.build());
        } catch (Exception e) {
            call.reject("Biometric pa ka demare", e);
        }
    }
}
