package games.hartvale.siege;

import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.app.AlertDialog;
import android.webkit.*;
import java.io.IOException;
import java.io.ByteArrayInputStream;
import java.util.Locale;

public final class GameActivity extends Activity {
    private WebView game;
    private static final String ORIGIN = "https://appassets.androidplatform.net/";

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        launch();
    }

    private void launch() {
        game = new WebView(this);
        game.setBackgroundColor(0xff0e1c2a);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (view.getParent() instanceof ViewGroup) {
                    ((ViewGroup)view.getParent()).removeView(view);
                }
                view.destroy();
                if (game != view) return true;
                game = null;
                if (!isFinishing() && !isDestroyed()) {
                    boolean ar = "ar".equals(Locale.getDefault().getLanguage());
                    new AlertDialog.Builder(GameActivity.this)
                        .setTitle(ar ? "توقّف عرض اللعبة" : "The game display stopped")
                        .setMessage(ar ? "أعد المحاولة من آخر حفظ تلقائي. إذا استمرت المشكلة، حدّث Android System WebView وأعد تشغيل الجهاز." : "Retry from the last autosave. If the problem persists, update Android System WebView and restart your device.")
                        .setCancelable(false)
                        .setPositiveButton(ar ? "إعادة المحاولة" : "Retry", (d, which) -> launch())
                        .setNegativeButton(ar ? "خروج" : "Exit", (d, which) -> finish()).show();
                }
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.startsWith(ORIGIN)) {
                    String path = url.substring(ORIGIN.length());
                    String mime = typeOf(path);
                    if (!path.contains("..") && mime != null) {
                        try {
                            return new WebResourceResponse(mime, mime.startsWith("text/") ? "UTF-8" : null,
                                getAssets().open(path));
                        } catch (IOException ignored) { }
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Missing asset", null,
                    new ByteArrayInputStream(new byte[0]));
            }
        });
        setContentView(game);
        game.loadUrl(ORIGIN + "index.html");
    }

    private static String typeOf(String filename) {
        String f = filename.toLowerCase(Locale.ROOT);
        if(f.endsWith(".html")) return "text/html";
        if(f.endsWith(".js")) return "text/javascript";
        if(f.endsWith(".css")) return "text/css";
        if(f.endsWith(".ttf")) return "font/ttf";
        if(f.endsWith(".ogg")) return "audio/ogg";
        if(f.endsWith(".mp3")) return "audio/mpeg";
        if(f.endsWith(".webp")) return "image/webp";
        return null;
    }
    @SuppressWarnings("deprecation")
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (!focused) return;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.systemBars());
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override public void onBackPressed() {
        if (game != null) game.evaluateJavascript("if(window.back) window.back()",null);
        else finish();
    }
    @Override protected void onPause() {
        if (game != null) {
            game.evaluateJavascript("if(window.save) save()",null);
            game.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
    }
    @Override protected void onDestroy() {
        if (game != null) game.destroy();
        super.onDestroy();
    }
}
