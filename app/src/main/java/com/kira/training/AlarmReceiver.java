package com.kira.training;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String action = i.getAction();
        if (Notifier.ACTION_ONCE.equals(action)) {
            Notifier.post(c, i.getIntExtra("id", 1001), i.getStringExtra("title"), i.getStringExtra("body"), Notifier.CH_TIMER);
        } else if (Notifier.ACTION_DAILY.equals(action)) {
            Notifier.onDaily(c, i.getIntExtra("id", 0));
        }
    }
}
