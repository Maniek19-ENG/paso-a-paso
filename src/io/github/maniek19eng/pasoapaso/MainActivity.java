package io.github.maniek19eng.pasoapaso;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** Ekrany są w assets (HTML i JS). Ta klasa daje im głos, mikrofon i zapis postępu. */
public class MainActivity extends Activity {
    private static final int ZGODA_MIK = 7, PLIK = 8;
    private String czeka = ""; // tekst z innej aplikacji, zanim strona się wczyta
    private static int awarie = 0;
    private WebView web;
    private FrameLayout ramka;
    private TextToSpeech tts;
    private volatile int glos = 0; // 0 ładuje się, 1 działa, 2 brak hiszpańskiego
    private SpeechRecognizer sr;
    private boolean slucha;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setTextZoom(Math.min(130, Math.round(100 * getResources().getConfiguration().fontScale)));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new WebViewClient() {
            // system zabił proces strony (np. mało pamięci): otwórz ekran od nowa, postęp jest zapisany
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                if (v == web) { ramka.removeView(web); web.destroy(); web = null; if (++awarie > 3) finish(); else if (!isFinishing()) recreate(); }
                return true;
            }
        });
        web.addJavascriptInterface(new Most(), "Native");
        ramka = new FrameLayout(this);
        ramka.addView(web, new FrameLayout.LayoutParams(-1, -1));
        ramka.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            return in.consumeSystemWindowInsets();
        });
        setContentView(ramka);
        kolory();
        startGlosu();
        if (b == null) { String t = zIntencji(getIntent()); if (t != null) czeka = t; }
        web.loadUrl("file:///android_asset/index.html");
        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::wstecz);
    }

    private void kolory() {
        boolean noc = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        int tlo = getColor(R.color.tlo);
        ramka.setBackgroundColor(tlo);
        web.setBackgroundColor(tlo);
        getWindow().setStatusBarColor(tlo);
        getWindow().setNavigationBarColor(tlo);
        getWindow().getDecorView().setSystemUiVisibility(noc ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }

    @Override public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        // motyw jasny/ciemny mógł się zmienić
        getTheme().applyStyle(R.style.Motyw, true);
        kolory();
    }

    private void js(String kod) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(kod, null); }); }

    /* ---- materiał z pliku lub z innej aplikacji ---- */
    private String zIntencji(Intent i) {
        if (i == null || i.getAction() == null) return null;
        try {
            if (Intent.ACTION_VIEW.equals(i.getAction()) && i.getData() != null) return czytaj(i.getData());
            if (Intent.ACTION_SEND.equals(i.getAction())) {
                Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM);
                if (u != null) return czytaj(u);
                CharSequence t = i.getCharSequenceExtra(Intent.EXTRA_TEXT);
                return t == null ? null : t.toString();
            }
        } catch (Exception e) { return "{}"; } // strona pokaże, że to nie jest plik z lekcjami
        return null;
    }

    private String czytaj(Uri u) throws Exception {
        if (!"content".equals(u.getScheme())) throw new Exception("schemat");
        try (InputStream in = getContentResolver().openInputStream(u)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            int n;
            while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 2_000_000) throw new Exception("za duży"); }
            return o.toString("UTF-8");
        }
    }

    private void podaj(String t) { js("onPlik(" + JSONObject.quote(t) + ")"); }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String t = zIntencji(i);
        if (t != null) podaj(t);
    }

    @Override protected void onActivityResult(int kod, int wynik, Intent d) {
        super.onActivityResult(kod, wynik, d);
        if (kod != PLIK || wynik != RESULT_OK || d == null || d.getData() == null) return;
        try { podaj(czytaj(d.getData())); } catch (Exception e) { js("onPlikBlad()"); }
    }

    /* ---- głos ---- */
    private void startGlosu() {
        if (tts != null) tts.shutdown();
        glos = 0;
        tts = new TextToSpeech(this, stan -> runOnUiThread(() -> {
            int g = 2;
            if (stan == TextToSpeech.SUCCESS && tts != null) {
                int r = tts.setLanguage(new Locale("es", "ES"));
                if (r < 0) r = tts.setLanguage(new Locale("es"));
                if (r >= 0) g = 1;
            }
            glos = g;
            js("window.onGlos&&onGlos(" + g + ")");
        }));
    }

    @Override protected void onResume() {
        super.onResume();
        if (glos == 2) startGlosu(); // po powrocie z instalowania głosu
    }

    @Override protected void onPause() {
        super.onPause();
        if (tts != null) tts.stop();
    }

    @Override protected void onDestroy() {
        if (tts != null) { tts.shutdown(); tts = null; }
        if (sr != null) { sr.destroy(); sr = null; }
        if (web != null) { ramka.removeView(web); web.destroy(); web = null; }
        super.onDestroy();
    }

    /* ---- mikrofon ---- */
    private void sluchaj() {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, ZGODA_MIK);
            return;
        }
        if (tts != null) tts.stop();
        if (sr != null) sr.destroy();
        sr = SpeechRecognizer.createSpeechRecognizer(this);
        sr.setRecognitionListener(new RecognitionListener() {
            public void onReadyForSpeech(Bundle p) {}
            public void onBeginningOfSpeech() {}
            public void onRmsChanged(float r) {}
            public void onBufferReceived(byte[] b) {}
            public void onEndOfSpeech() {}
            public void onPartialResults(Bundle p) {}
            public void onEvent(int t, Bundle p) {}
            public void onError(int e) { if (slucha) { slucha = false; blad(e); } }
            public void onResults(Bundle w) {
                if (!slucha) return;
                slucha = false;
                ArrayList<String> l = w.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (l == null || l.isEmpty()) { blad(SpeechRecognizer.ERROR_NO_MATCH); return; }
                js("onMowa('ok'," + JSONObject.quote(new JSONArray(l).toString()) + ")");
            }
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "es-ES");
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
        i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
        slucha = true;
        sr.startListening(i);
    }

    private void blad(int e) { js("onMowa('blad'," + e + ")"); }

    @Override public void onRequestPermissionsResult(int kod, String[] p, int[] w) {
        if (kod != ZGODA_MIK) return;
        if (w.length > 0 && w[0] == PackageManager.PERMISSION_GRANTED) sluchaj();
        else blad(SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS);
    }

    /* ---- wstecz ---- */
    private void wstecz() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("window.wstecz?wstecz():false", r -> { if (!"true".equals(r)) finish(); });
    }

    @Override public void onBackPressed() { wstecz(); }

    private void otworz(Intent i) {
        try { startActivity(i); }
        catch (Exception e) {
            try { startActivity(new Intent(Settings.ACTION_SETTINGS)); } catch (Exception ignored) {}
        }
    }

    class Most {
        @JavascriptInterface public void speak(String t, double tempo) {
            runOnUiThread(() -> {
                if (tts == null || glos != 1 || slucha) return;
                tts.setSpeechRate((float) tempo);
                tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "m");
            });
        }
        @JavascriptInterface public int voiceState() { return glos; }
        @JavascriptInterface public boolean canListen() { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
        @JavascriptInterface public void listen() { runOnUiThread(MainActivity.this::sluchaj); }
        @JavascriptInterface public void stopListen() { runOnUiThread(() -> { if (sr != null && slucha) sr.stopListening(); }); }
        @JavascriptInterface public String load() { return getSharedPreferences("postep", MODE_PRIVATE).getString("s", ""); }
        @JavascriptInterface public void save(String s) { getSharedPreferences("postep", MODE_PRIVATE).edit().putString("s", s).commit(); }
        @JavascriptInterface public String pending() { String t = czeka; czeka = ""; return t; }
        @JavascriptInterface public void pickFile() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try { startActivityForResult(i, PLIK); } catch (Exception e) { js("onPlikBlad()"); }
            });
        }
        @JavascriptInterface public void installVoice() { otworz(new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA)); }
        @JavascriptInterface public void ttsSettings() { otworz(new Intent("com.android.settings.TTS_SETTINGS")); }
        @JavascriptInterface public void appSettings() {
            otworz(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
        }
    }
}
