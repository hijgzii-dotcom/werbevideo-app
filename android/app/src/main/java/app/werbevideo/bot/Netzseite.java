package app.werbevideo.bot;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import org.json.JSONObject;

/**
 * Der Browser des Bots: eine fremde Seite, sichtbar über der App. Oben steht immer die echte Adresse, unten was der Bot gerade tut, dazu „Stopp".
 * Diese Seite bekommt absichtlich KEINE Brücke zur App. Fremder Code kann also weder speichern noch teilen noch Schlüssel lesen.
 */
class Netzseite {
    interface Melder { void melde(String js); }
    private final Activity haus; private final Melder melder; private final LinearLayout kasten; private final WebView seite; private final TextView adresse, stand; private final Button weiter;
    private int warteId = -1; private AlertDialog frage; private boolean zu;

    @SuppressLint("SetJavaScriptEnabled")
    Netzseite(Activity haus, FrameLayout rahmen, Melder melder) {
        this.haus = haus; this.melder = melder;
        kasten = new LinearLayout(haus); kasten.setOrientation(LinearLayout.VERTICAL); kasten.setBackgroundColor(Color.WHITE); kasten.setClickable(true);
        LinearLayout oben = zeile(); adresse = text(15, 1); adresse.setEllipsize(TextUtils.TruncateAt.START); oben.addView(adresse, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1)); oben.addView(knopf("Schließen", v -> schliesse("zu")));
        seite = new WebView(haus); WebSettings s = seite.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSupportMultipleWindows(false); s.setJavaScriptCanOpenWindowsAutomatically(false); s.setBuiltInZoomControls(true); s.setDisplayZoomControls(false); s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true);
        LinearLayout unten = zeile(); stand = text(15, 3); unten.addView(stand, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1)); weiter = knopf("Weiter", v -> { int id = warteId; warteId = -1; v.setVisibility(View.GONE); if (id >= 0) antwort(id, "\"weiter\""); }); weiter.setVisibility(View.GONE); unten.addView(weiter); unten.addView(knopf("Stopp", v -> ereignis("stopp", "")));
        kasten.addView(oben); kasten.addView(seite, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1)); kasten.addView(unten); rahmen.addView(kasten);
        seite.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !erlaubt(r.getUrl()); } // keine anderen Apps, keine Dateien
            @Override public void onPageStarted(WebView v, String u, Bitmap b) { zeige(u); ereignis("laedt", u); }
            @Override public void onPageFinished(WebView v, String u) { zeige(u); ereignis("geladen", u); }
            @Override public void doUpdateVisitedHistory(WebView v, String u, boolean neu) { zeige(u); }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) ereignis("fehler", String.valueOf(e.getDescription())); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { schliesse("absturz"); return true; }
        });
        seite.setWebChromeClient(new WebChromeClient()); // Standort, Kamera und Mikrofon bleiben damit gesperrt
    }

    private LinearLayout zeile() { LinearLayout l = new LinearLayout(haus); l.setGravity(Gravity.CENTER_VERTICAL); l.setPadding(dp(14), dp(4), dp(6), dp(4)); l.setBackgroundColor(0xfff7f6f3); return l; }
    private TextView text(int sp, int zeilen) { TextView t = new TextView(haus); t.setTextSize(sp); t.setTextColor(0xff111111); t.setMaxLines(zeilen); t.setEllipsize(TextUtils.TruncateAt.END); return t; }
    private Button knopf(String name, View.OnClickListener tun) { Button b = new Button(haus, null, android.R.attr.borderlessButtonStyle); b.setText(name); b.setAllCaps(false); b.setTextColor(0xff111111); b.setTextSize(16); b.setMinWidth(dp(64)); b.setOnClickListener(tun); return b; }
    private int dp(int n) { return Math.round(n * haus.getResources().getDisplayMetrics().density); }
    private static boolean erlaubt(Uri u) { String a = u.getScheme(); return "https".equals(a) || "http".equals(a); }
    private void zeige(String u) { Uri x = Uri.parse(u); adresse.setText(x.getHost() == null ? u : x.getHost()); }
    private void ereignis(String art, String wert) { if (!zu || "zu".equals(art) || "absturz".equals(art)) melder.melde("window.wvaNetz&&wvaNetz({art:" + JSONObject.quote(art) + ",wert:" + JSONObject.quote(wert) + "})"); }
    private void antwort(int id, String wertAlsJson) { melder.melde("window.wvaNetz&&wvaNetz({art:'antwort',id:" + id + ",wert:" + (wertAlsJson == null ? "null" : wertAlsJson) + "})"); }

    void gehe(String u) { Uri x = Uri.parse(u); if (erlaubt(x)) seite.loadUrl(u); else ereignis("fehler", "Diese Adresse geht nicht."); }
    void stand(String t) { stand.setText(t); }
    /** Führt ein Stück Code der App in der fremden Seite aus. Das Ergebnis kommt als JSON zurück, nie als Code. */
    void fuehre(int id, String code) { seite.evaluateJavascript(code, w -> antwort(id, w)); }
    void zurueck(int id) { boolean geht = seite.canGoBack(); if (geht) seite.goBack(); antwort(id, String.valueOf(geht)); }
    /** Vor Absenden, Kaufen, Posten und Löschen. Die Frage kommt von der App, nicht von der Seite, und „Nein" ist die Vorgabe. */
    void frage(int id, String text) {
        if (frage != null) frage.dismiss(); boolean[] ja = { false };
        frage = new AlertDialog.Builder(haus).setTitle("Darf ich das?").setMessage(text).setPositiveButton("Ja, mach das", (d, w) -> ja[0] = true).setNegativeButton("Nein", null).setOnDismissListener(d -> { frage = null; antwort(id, String.valueOf(ja[0])); }).show();
    }
    /** Der Nutzer macht etwas selbst, zum Beispiel anmelden, und tippt danach auf „Weiter". */
    void warte(int id, String text) { stand.setText(text); warteId = id; weiter.setVisibility(View.VISIBLE); }
    void rueckwaerts() { if (seite.canGoBack()) seite.goBack(); else schliesse("zu"); }
    void schliesse(String grund) {
        if (zu) return; zu = true; if (frage != null) frage.dismiss(); ((ViewGroup) kasten.getParent()).removeView(kasten); seite.stopLoading(); seite.destroy(); ereignis(grund, "");
    }
    boolean offen() { return !zu; }
}
