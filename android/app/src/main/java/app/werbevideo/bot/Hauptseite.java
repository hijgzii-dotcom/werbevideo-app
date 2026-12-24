package app.werbevideo.bot;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.IOException;
import java.io.OutputStream;

/** Zeigt die Werbevideo-App und gibt ihr, was eine Webseite allein nicht darf: im Hintergrund arbeiten, in die Galerie speichern, teilen. */
public class Hauptseite extends Activity {
    private static final String LIVE = "https://hijgzii-dotcom.github.io/werbevideo-app/index.html";
    private static final int DATEI = 1;
    private String start = LIVE;
    private Seite web;
    private boolean sichtbar;
    private ValueCallback<Uri[]> auswahl;

    /** Meldet der Seite immer „sichtbar", solange gearbeitet wird. Sonst bremst das System ihre Uhren aus. */
    private static class Seite extends WebView {
        Seite(Context k) { super(k); }
        @Override protected void onWindowVisibilityChanged(int v) { super.onWindowVisibilityChanged(Arbeit.aktiv ? View.VISIBLE : v); }
    }

    @Override protected void onCreate(Bundle alt) {
        super.onCreate(alt); Arbeit.kanaele(this);
        if (BuildConfig.DEBUG) { WebView.setWebContentsDebuggingEnabled(true); String a = getIntent().getStringExtra("adresse"); if (a != null) start = a; }
        FrameLayout rahmen = new FrameLayout(this); rahmen.setBackgroundColor(getColor(R.color.grund));
        rahmen.setOnApplyWindowInsetsListener((v, w) -> { // nicht unter Uhr, Kamera und Tastatur zeichnen
            if (Build.VERSION.SDK_INT < 30) { v.setPadding(w.getSystemWindowInsetLeft(), w.getSystemWindowInsetTop(), w.getSystemWindowInsetRight(), w.getSystemWindowInsetBottom()); return w.consumeSystemWindowInsets(); }
            Insets i = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(i.left, i.top, i.right, i.bottom); return WindowInsets.CONSUMED;
        });
        setContentView(rahmen); baueSeite(rahmen); oeffne(getIntent());
    }

    private void baueSeite(FrameLayout rahmen) {
        web = new Seite(this); web.setBackgroundColor(getColor(R.color.grund)); rahmen.removeAllViews(); rahmen.addView(web);
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
        web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false); // auch im Hintergrund wichtig
        web.addJavascriptInterface(new Bruecke(), "Handy"); // fremde Seiten öffnen immer im Browser, darum sieht nur die eigene App die Brücke
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (eigene(r.getUrl())) return false;
                String art = r.getUrl().getScheme(); if ("https".equals(art) || "http".equals(art)) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { /* kein Browser da */ }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(null, "<body style='background:#0b0b0d;color:#fff;font:20px sans-serif;padding:80px 24px;text-align:center'><p>Keine Verbindung zum Internet.</p><a style='color:#ffc42e' href='" + start + "'>Noch einmal versuchen</a>", "text/html", "utf-8", null);
            }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // zu wenig Speicher: Seite neu aufbauen statt abstürzen
                boolean lief = Arbeit.aktiv; Arbeit.beende(Hauptseite.this, "Die Arbeit wurde abgebrochen, das Handy hatte zu wenig Speicher. Öffne die App und starte noch einmal.", lief);
                v.destroy(); baueSeite(rahmen); web.loadUrl(start); return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public Bitmap getDefaultVideoPoster() { return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888); } // sonst liegt ein graues Symbol über dem Video
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> zurueck, FileChooserParams p) {
                if (auswahl != null) auswahl.onReceiveValue(null); auswahl = zurueck;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                String art = p.getAcceptTypes().length > 0 ? p.getAcceptTypes()[0] : ""; i.setType(art.contains("/") ? art : "*/*");
                try { startActivityForResult(i, DATEI); return true; } catch (ActivityNotFoundException e) { auswahl = null; return false; }
            }
        });
    }

    private boolean eigene(Uri u) { Uri s = Uri.parse(start); return s.getScheme().equals(u.getScheme()) && s.getAuthority().equals(u.getAuthority()) && u.getPath() != null && u.getPath().startsWith(s.getPath().substring(0, s.getPath().lastIndexOf('/') + 1)); }

    private void oeffne(Intent i) {
        String code = i.getData() != null && "werbevideo".equals(i.getData().getScheme()) ? i.getData().getQueryParameter("code") : null;
        if (code != null) web.loadUrl(start + "?code=" + Uri.encode(code)); else if (web.getUrl() == null) web.loadUrl(start);
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); oeffne(i); }
    @Override protected void onStart() { super.onStart(); sichtbar = true; }
    @Override protected void onStop() { sichtbar = false; super.onStop(); }
    @Override protected void onDestroy() { if (Arbeit.aktiv) Arbeit.beende(this, "", false); web.destroy(); super.onDestroy(); }

    @Override protected void onActivityResult(int was, int erg, Intent d) {
        super.onActivityResult(was, erg, d); if (was != DATEI || auswahl == null) return;
        Uri[] u = null;
        if (erg == RESULT_OK && d != null) { ClipData c = d.getClipData(); if (c != null) { u = new Uri[c.getItemCount()]; for (int k = 0; k < u.length; k++) u[k] = c.getItemAt(k).getUri(); } else if (d.getData() != null) u = new Uri[] { d.getData() }; }
        auswahl.onReceiveValue(u); auswahl = null;
    }

    @Override public void onBackPressed() { // erst die Videoseite schließen. Läuft gerade etwas, geht die App in den Hintergrund und arbeitet weiter.
        if (Arbeit.aktiv) { moveTaskToBack(true); return; }
        web.evaluateJavascript("(()=>{const v=document.querySelector('#videoseite');if(!v||v.classList.contains('versteckt'))return false;document.querySelector('#videoZu').click();return true})()", zu -> { if (!"true".equals(zu)) moveTaskToBack(true); });
    }

    /** Diese Funktionen ruft js/handyapp.js auf. */
    private class Bruecke {
        private OutputStream strom; private Uri datei;

        @JavascriptInterface public void start(String titel) {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, 2);
                try { Arbeit.starte(Hauptseite.this, titel); } catch (RuntimeException e) { Arbeit.aktiv = false; } // im Hintergrund darf kein neuer Dienst starten
            });
        }
        @JavascriptInterface public void fortschritt(String text, int prozent) { Arbeit.fortschritt(Hauptseite.this, text, prozent); }
        @JavascriptInterface public void ende(String text) { runOnUiThread(() -> { Arbeit.beende(Hauptseite.this, text, !sichtbar); if (!sichtbar) web.dispatchWindowVisibilityChanged(View.GONE); }); }
        @JavascriptInterface public void akku() { runOnUiThread(() -> startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null)))); }
        @JavascriptInterface public String zwischenablage() { ClipData c = getSystemService(ClipboardManager.class).getPrimaryClip(); return c == null || c.getItemCount() == 0 ? "" : String.valueOf(c.getItemAt(0).coerceToText(Hauptseite.this)); }

        // Ein Video kommt in Stücken aus der Seite und landet direkt in der Galerie, Ordner Movies/Werbevideo.
        @JavascriptInterface public boolean videoAnfang(String name) {
            ContentValues w = new ContentValues(); w.put(MediaStore.Video.Media.DISPLAY_NAME, name); w.put(MediaStore.Video.Media.MIME_TYPE, "video/mp4"); w.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/Werbevideo"); w.put(MediaStore.Video.Media.IS_PENDING, 1);
            try { datei = getContentResolver().insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, w); strom = datei == null ? null : getContentResolver().openOutputStream(datei); return strom != null; } catch (IOException | RuntimeException e) { return false; }
        }
        @JavascriptInterface public boolean videoStueck(String b64) { try { strom.write(Base64.decode(b64, Base64.NO_WRAP)); return true; } catch (IOException | RuntimeException e) { verwirf(); return false; } }
        @JavascriptInterface public String videoEnde() {
            try { strom.close(); ContentValues w = new ContentValues(); w.put(MediaStore.Video.Media.IS_PENDING, 0); getContentResolver().update(datei, w, null, null); return datei.toString(); } catch (IOException | RuntimeException e) { verwirf(); return ""; }
        }
        private void verwirf() { try { if (strom != null) strom.close(); } catch (IOException e) { /* egal */ } if (datei != null) getContentResolver().delete(datei, null, null); datei = null; strom = null; }
        @JavascriptInterface public boolean gibtEs(String uri) { try (java.io.InputStream i = getContentResolver().openInputStream(Uri.parse(uri))) { return i != null; } catch (IOException | RuntimeException e) { return false; } }
        @JavascriptInterface public void teile(String uri) {
            Uri u = Uri.parse(uri); Intent i = new Intent(Intent.ACTION_SEND).setType("video/mp4").putExtra(Intent.EXTRA_STREAM, u).putExtra(Intent.EXTRA_TITLE, "Dein Video").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(ClipData.newRawUri("", u));
            runOnUiThread(() -> startActivity(Intent.createChooser(i, "Video teilen")));
        }
    }
}
