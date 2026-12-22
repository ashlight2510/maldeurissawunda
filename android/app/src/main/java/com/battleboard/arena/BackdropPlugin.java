package com.battleboard.arena;

import android.content.res.Configuration;
import android.graphics.Color;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Colours the strips behind the status and navigation bars. WebView versions before 140
 * cannot draw there, so the page's own background does not reach them.
 */
@CapacitorPlugin(name = "Backdrop")
public class BackdropPlugin extends Plugin {

    private int color = Color.parseColor("#FFCB3D");

    @PluginMethod
    public void setColor(PluginCall call) {
        color = Color.parseColor(call.getString("color", "#FFCB3D"));
        paint();
        call.resolve();
    }

    /** Capacitor resets the colour to the theme's after a rotation, so paint again once it is done. */
    @Override
    protected void handleOnConfigurationChanged(Configuration newConfig) {
        super.handleOnConfigurationChanged(newConfig);
        paint();
    }

    private void paint() {
        getBridge().getWebView().post(() -> getActivity().getWindow().getDecorView().setBackgroundColor(color));
    }
}
