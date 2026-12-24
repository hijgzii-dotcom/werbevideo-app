package app.werbevideo.bot;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.IBinder;
import android.os.PowerManager;

/** Hält die App wach, solange der Bot sucht oder ein Video baut, und zeigt den Fortschritt als Benachrichtigung. */
public class Arbeit extends Service {
    static final String LAEUFT = "laeuft", FERTIG = "fertig";
    private static final long HOECHSTENS = 2 * 60 * 60 * 1000L; // falls etwas hängt, wird das Handy trotzdem wieder schlafen gelassen
    static volatile boolean aktiv = false;
    private static volatile String titel = "Bot arbeitet", text = "";
    private static volatile int prozent = -1;
    private PowerManager.WakeLock wach;

    static void kanaele(Context k) {
        NotificationManager n = k.getSystemService(NotificationManager.class);
        n.createNotificationChannel(new NotificationChannel(LAEUFT, "Bot arbeitet", NotificationManager.IMPORTANCE_LOW));
        n.createNotificationChannel(new NotificationChannel(FERTIG, "Fertig", NotificationManager.IMPORTANCE_HIGH));
    }

    static void starte(Context k, String neuerTitel) {
        titel = neuerTitel; text = ""; prozent = -1; aktiv = true;
        k.startForegroundService(new Intent(k, Arbeit.class));
    }

    static void fortschritt(Context k, String neuerText, int neueProzent) {
        text = neuerText; prozent = neueProzent;
        if (aktiv) k.getSystemService(NotificationManager.class).notify(1, laufend(k));
    }

    static void beende(Context k, String meldung, boolean zeigen) {
        aktiv = false; k.stopService(new Intent(k, Arbeit.class));
        if (zeigen) k.getSystemService(NotificationManager.class).notify(2, grund(k, FERTIG).setContentTitle(titel).setContentText(meldung).setStyle(new Notification.BigTextStyle().bigText(meldung)).setAutoCancel(true).build());
    }

    private static Notification.Builder grund(Context k, String kanal) {
        Intent auf = new Intent(k, Hauptseite.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return new Notification.Builder(k, kanal).setSmallIcon(R.drawable.ic_meldung).setContentIntent(PendingIntent.getActivity(k, 0, auf, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
    }

    private static Notification laufend(Context k) {
        Notification.Builder b = grund(k, LAEUFT).setContentTitle(titel).setContentText(text).setOngoing(true).setOnlyAlertOnce(true).setProgress(100, Math.max(0, prozent), prozent < 0);
        if (android.os.Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        return b.build();
    }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        if (i == null) { // das System hat die App mitten in der Arbeit beendet und nur diesen Dienst neu gestartet: Bescheid sagen statt still zu verschwinden
            kanaele(this); titel = "Arbeit unterbrochen"; beende(this, "Das Handy hat die App beendet. Tippe hier und starte noch einmal.", true); return START_NOT_STICKY;
        }
        startForeground(1, laufend(this), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        if (!aktiv) { stopSelf(); return START_NOT_STICKY; } // die Arbeit war schon vorbei, bevor der Dienst da war
        if (wach == null) { wach = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "werbevideo:arbeit"); wach.setReferenceCounted(false); }
        wach.acquire(HOECHSTENS);
        return START_STICKY; // wird die App beendet, kommt der Dienst ohne Auftrag wieder, siehe oben
    }

    @Override public void onTimeout(int id, int typ) { stopSelf(); } // Android 15: höchstens 6 Stunden am Tag
    @Override public void onTaskRemoved(Intent i) { aktiv = false; stopSelf(); } // App weggewischt, dann gibt es auch keine Arbeit mehr
    @Override public void onDestroy() { if (wach != null && wach.isHeld()) wach.release(); super.onDestroy(); }
    @Override public IBinder onBind(Intent i) { return null; }
}
