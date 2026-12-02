package com.kira.training;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Reprograma las notificaciones tras reiniciar, actualizar la app o cambiar la hora. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        Notifier.createChannels(c);
        Notifier.scheduleAll(c);
    }
}
