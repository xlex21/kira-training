package com.kira.training;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/** Notificaciones locales programadas con AlarmManager. La configuración llega desde la web en JSON. */
public final class Notifier {
    static final String PREFS = "kira_native";
    static final String CH_MAIN = "kira_main";
    static final String CH_TIMER = "kira_timer";
    static final String ACTION_DAILY = "com.kira.training.DAILY";
    static final String ACTION_ONCE = "com.kira.training.ONCE";
    private static final int MAX_ALARMS = 10;

    private Notifier() { }

    static void createChannels(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        NotificationChannel main = new NotificationChannel(CH_MAIN, "Recordatorios de Kira", NotificationManager.IMPORTANCE_DEFAULT);
        main.setDescription("Buenos días, recordatorios, resumen semanal y objetivos");
        main.enableLights(true);
        main.setLightColor(0xFFFF2A44);
        NotificationChannel timer = new NotificationChannel(CH_TIMER, "Temporizador de descanso", NotificationManager.IMPORTANCE_HIGH);
        timer.setDescription("Aviso al terminar el descanso entre series");
        timer.enableVibration(true);
        nm.createNotificationChannel(main);
        nm.createNotificationChannel(timer);
    }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    static String today() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }

    static void saveConfig(Context c, String json) {
        prefs(c).edit().putString("config", json).apply();
        scheduleAll(c);
    }

    static boolean canExact(Context c) {
        if (Build.VERSION.SDK_INT < 31) return true;
        AlarmManager am = c.getSystemService(AlarmManager.class);
        return am != null && am.canScheduleExactAlarms();
    }

    private static void setAlarm(Context c, long at, PendingIntent pi) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        if (am == null) return;
        try {
            if (canExact(c)) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

    private static PendingIntent dailyIntent(Context c, int id) {
        Intent i = new Intent(c, AlarmReceiver.class).setAction(ACTION_DAILY).putExtra("id", id);
        return PendingIntent.getBroadcast(c, 100 + id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Cancela y vuelve a programar todas las alarmas diarias según la configuración guardada. */
    static void scheduleAll(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        if (am == null) return;
        for (int id = 1; id <= MAX_ALARMS; id++) am.cancel(dailyIntent(c, id));
        try {
            JSONArray alarms = new JSONObject(prefs(c).getString("config", "{\"alarms\":[]}")).optJSONArray("alarms");
            if (alarms == null) return;
            for (int k = 0; k < alarms.length(); k++) {
                JSONObject a = alarms.getJSONObject(k);
                long at = nextTrigger(a);
                if (at > 0) setAlarm(c, at, dailyIntent(c, a.getInt("id")));
            }
        } catch (Exception ignored) { }
    }

    /** Próximo momento (hoy o días siguientes) en que esta alarma tiene mensaje. */
    static long nextTrigger(JSONObject a) {
        String[] hm = a.optString("time", "08:30").split(":");
        int h = Integer.parseInt(hm[0]), m = Integer.parseInt(hm[1]);
        JSONObject bodies = a.optJSONObject("bodies");
        long now = System.currentTimeMillis();
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, h);
        cal.set(Calendar.MINUTE, m);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        for (int i = 0; i < 9; i++) {
            if (cal.getTimeInMillis() > now + 20000) {
                int wd = cal.get(Calendar.DAY_OF_WEEK) - 1; // 0 = domingo (igual que JS)
                String body = bodies == null ? "" : bodies.optString(String.valueOf(wd), "");
                if (!body.isEmpty()) return cal.getTimeInMillis();
            }
            cal.add(Calendar.DAY_OF_MONTH, 1);
        }
        return -1;
    }

    static void onDaily(Context c, int id) {
        try {
            JSONArray alarms = new JSONObject(prefs(c).getString("config", "{\"alarms\":[]}")).optJSONArray("alarms");
            if (alarms != null) for (int k = 0; k < alarms.length(); k++) {
                JSONObject a = alarms.getJSONObject(k);
                if (a.getInt("id") != id) continue;
                int wd = Calendar.getInstance().get(Calendar.DAY_OF_WEEK) - 1;
                JSONObject bodies = a.optJSONObject("bodies");
                String body = bodies == null ? "" : bodies.optString(String.valueOf(wd), "");
                String flag = a.optString("skipFlag", "");
                boolean skip = !flag.isEmpty() && today().equals(prefs(c).getString("flag_" + flag, ""));
                if (!body.isEmpty() && !skip) post(c, id, a.optString("title", "KIRA TRAINING"), body, CH_MAIN);
            }
        } catch (Exception ignored) { }
        scheduleAll(c);
    }

    static void scheduleOnce(Context c, int id, long delayMs, String title, String body) {
        Intent i = new Intent(c, AlarmReceiver.class).setAction(ACTION_ONCE)
                .putExtra("id", id).putExtra("title", title).putExtra("body", body);
        PendingIntent pi = PendingIntent.getBroadcast(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        setAlarm(c, System.currentTimeMillis() + Math.max(1000, delayMs), pi);
    }

    static void cancelOnce(Context c, int id) {
        Intent i = new Intent(c, AlarmReceiver.class).setAction(ACTION_ONCE);
        PendingIntent pi = PendingIntent.getBroadcast(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager am = c.getSystemService(AlarmManager.class);
        if (am != null) am.cancel(pi);
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm != null) nm.cancel(id);
    }

    static void post(Context c, int notifId, String title, String body, String channel) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        createChannels(c);
        Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(c, channel)
                .setSmallIcon(R.drawable.ic_stat)
                .setColor(0xFFFF2A44)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setContentIntent(pi)
                .build();
        nm.notify(notifId, n);
    }
}
