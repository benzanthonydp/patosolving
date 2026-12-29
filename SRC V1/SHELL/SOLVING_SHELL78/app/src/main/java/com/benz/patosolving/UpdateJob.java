package com.benz.patosolving;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.BitmapFactory;
import android.os.Build;
import java.io.File;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONObject;

/**
 * Tells the student outside the app that a new version is ready, the way PatoCOPAR's CloudJob does it (JobScheduler, no Firebase).
 * Reads only version.json of the PatoSolving site, sends nothing, and shows one notice per version.
 */
public class UpdateJob extends JobService {
    static final String CHANNEL_ID = "update";
    static final int JOB_ID = 7300, NOTICE_ID = 7301;
    static final long PERIOD_MS = 6L * 60L * 60L * 1000L;
    static final int MAX_BYTES = 8192;

    static void schedule(Context c) {
        try {
            JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js == null || js.getPendingJob(JOB_ID) != null) return;
            js.schedule(new JobInfo.Builder(JOB_ID, new ComponentName(c, UpdateJob.class))
                    .setPeriodic(PERIOD_MS)
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .setPersisted(true)
                    .build());
        } catch (Throwable ignore) {}
    }

    /* the app is open now and says it by itself */
    static void clear(Context c) {
        try { ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(NOTICE_ID); } catch (Throwable ignore) {}
    }

    @Override public boolean onStartJob(final JobParameters p) {
        new Thread(() -> {
            try { check(getApplicationContext()); } catch (Throwable ignore) {}
            jobFinished(p, false);
        }).start();
        return true;
    }

    @Override public boolean onStopJob(JobParameters p) { return false; }

    static void check(Context c) throws Exception {
        if (MainActivity.visible || !canNotify(c)) return;
        HttpURLConnection h = (HttpURLConnection) new URL(MainActivity.OTA_BASE + "version.json?t=" + System.currentTimeMillis()).openConnection();
        h.setConnectTimeout(15000);
        h.setReadTimeout(15000);
        h.setInstanceFollowRedirects(false);
        JSONObject o;
        try {
            if (h.getResponseCode() != 200) return;
            byte[] b = new byte[MAX_BYTES];
            int n = 0, r;
            try (InputStream in = h.getInputStream()) { while (n < b.length && (r = in.read(b, n, b.length - n)) > 0) n += r; }
            o = new JSONObject(new String(b, 0, n, "UTF-8"));
        } finally {
            h.disconnect();
        }
        String v = o.optString("version", "").trim(), news = o.optString("news", "").trim();
        SharedPreferences sp = c.getSharedPreferences("patosolving", Context.MODE_PRIVATE);
        if (!v.matches("\\d+(\\.\\d+){1,3}") || cmp(v, current(c, sp)) <= 0 || v.equals(sp.getString("seen_ver", ""))) return;
        if (news.length() > 120) news = "";
        show(c, "Version " + v + " is ready", (news.isEmpty() ? "" : "New: " + news + ". ") + "Tap to open PatoSolving.");
        sp.edit().putString("seen_ver", v).apply();
    }

    static boolean canNotify(Context c) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        return nm != null && nm.areNotificationsEnabled();
    }

    @SuppressWarnings("deprecation")
    static void show(Context c, String title, String text) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel(CHANNEL_ID, "App updates", NotificationManager.IMPORTANCE_DEFAULT));
            b = new Notification.Builder(c, CHANNEL_ID);
        } else b = new Notification.Builder(c);
        PendingIntent pi = PendingIntent.getActivity(c, NOTICE_ID, new Intent(c, MainActivity.class).putExtra("open", "update").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        nm.notify(NOTICE_ID, b.setSmallIcon(R.drawable.ic_notif).setLargeIcon(BitmapFactory.decodeResource(c.getResources(), R.drawable.notif_duck)).setColor(0xffc8641f)
                .setContentTitle(title).setContentText(text).setStyle(new Notification.BigTextStyle().bigText(text)).setAutoCancel(true).setContentIntent(pi).build());
    }

    /* the version the student really uses: the installed app, or a newer quick update on top of it */
    static String current(Context c, SharedPreferences sp) throws Exception {
        String a = c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionName, q = sp.getString("ota_ver", "");
        return new File(new File(c.getFilesDir(), "ota"), "pato.bin").isFile() && q.matches("\\d+(\\.\\d+){1,3}") && cmp(q, a) > 0 ? q : a;
    }

    static int cmp(String a, String b) {
        String[] x = a.split("\\."), y = b.split("\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int d = (i < x.length ? Integer.parseInt(x[i]) : 0) - (i < y.length ? Integer.parseInt(y[i]) : 0);
            if (d != 0) return d;
        }
        return 0;
    }
}
