package games.hartvale.test;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.MotionEvent;
import android.view.ViewGroup;
import android.webkit.WebView;
import org.json.JSONArray;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;

// Installed separately on the emulator. The game has no test hooks or debug bridge.
public final class DeviceTest extends Instrumentation {
    private String phase;
    private WebView game;
    @Override public void onCreate(Bundle args) {
        super.onCreate(args);
        phase = args.getString("phase");
        start();
    }
    private String read(String script) throws Exception {
        return read(script,25);
    }
    private String read(String script,int timeout) throws Exception {
        ArrayBlockingQueue<String> value = new ArrayBlockingQueue<>(1);
        game.post(() -> game.evaluateJavascript(script, result -> value.offer(result == null ? "null" : result)));
        String result = value.poll(timeout, TimeUnit.SECONDS);
        if (result == null) throw new AssertionError("WebView timed out");
        return result;
    }
    private void expect(String test) throws Exception {
        android.util.Log.i("HartvaleCheck","Checking " + test);
        for (int n=0; n<80; n++) {
            // Software WebView may still be rasterizing the initial map.
            int timeout = test.startsWith("document.getElementById('loading')") ? 60 : 25;
            if ("true".equals(read("Boolean(" + test + ")",timeout))) return;
            SystemClock.sleep(500);
        }
        throw new AssertionError(test + " failed. Screen " + read("document.body.innerText.slice(-300)"));
    }
    private void tap(String selector) throws Exception {
        android.util.Log.i("HartvaleCheck","Touch " + selector);
        String button = "document.querySelector('" + selector + "')";
        read(button + ".scrollIntoView({block:'nearest'})");
        expect("document.fonts.status==='loaded' && " + button + ".offsetWidth>0");
        // DOM updates can precede the composited frame by several seconds on the emulator.
        ArrayBlockingQueue<Boolean> presented = new ArrayBlockingQueue<>(1);
        game.post(() -> game.postVisualStateCallback(1, new WebView.VisualStateCallback() {
            @Override public void onComplete(long requestId) { presented.offer(true); }
        }));
        if (presented.poll(25, TimeUnit.SECONDS) == null) throw new AssertionError("No frame");
        SystemClock.sleep(1500);
        String point = read("(()=>{const r=document.querySelector('" + selector +
            "').getBoundingClientRect();return [(r.x+r.width/2)*devicePixelRatio,(r.y+r.height/2)*devicePixelRatio]})()");
        android.util.Log.i("HartvaleCheck","Tap point " + point);
        JSONArray xy = new JSONArray(point);
        // Deliver Android touch events only to the game view. Host overlays can
        // otherwise intercept or reject an instrumentation-wide pointer event.
        float x=(float)xy.getDouble(0), y=(float)xy.getDouble(1);
        if(x<0 || x>=game.getWidth() || y<0 || y>=game.getHeight()) throw new AssertionError("Offscreen " + selector);
        expect("(()=>{const b=" + button + ",r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()");
        // Queue both events on the UI thread. A slow frame between two
        // synchronous calls must not turn a normal tap into a long press.
        runOnMainSync(() -> {
            long t = SystemClock.uptimeMillis();
            for (int action : new int[]{MotionEvent.ACTION_DOWN,MotionEvent.ACTION_UP}) {
                MotionEvent event = MotionEvent.obtain(t,SystemClock.uptimeMillis(),action,x,y,0);
                event.setSource(android.view.InputDevice.SOURCE_TOUCHSCREEN);
                game.dispatchTouchEvent(event);
                event.recycle();
            }
        });
    }
    // Only on the disposable emulator, after validating the recovered save.
    // Record real WebView callbacks and field submissions. Host speed varies.
    private String measureField() throws Exception {
        read("(()=>{Object.assign(graphics,graphicsPresets[1],{reduced:false});adaptiveField.reset();fieldTiming.reset();resize();landscape();titleEffects();" +
             "window.samples=[];let n=0;const draw=c.drawImage.bind(c);" +
             "c.drawImage=(...args)=>{n++;return draw(...args)};" +
             "const scenes=['balanced','village','drag','overview'];" +
             "function sample(){const label=scenes.shift(),init=performance.now();" +
             "if(label==='village'){Object.assign(graphics,graphicsPresets[0]);adaptiveField.reset();fieldTiming.reset();resize();landscape();titleEffects()}" +
             "let start=0,prev=0,t=0,frames=[];" +
             "function step(now){" +
             "cam.z=label==='overview'?.15:1;cam.y=center;" +
             "cam.x=(label==='village'||label==='balanced')?804:label==='drag'?1100+480*Math.sin((now-init)/600):MW/2;constrain();" +
             "if(now-init<1000)return requestAnimationFrame(step);" +
             "if(!start){start=prev=now;t=g.t;n=0;return requestAnimationFrame(step)}" +
             "frames.push(now-prev);prev=now;if(now-start<5000)return requestAnimationFrame(step);" +
             "frames.sort((a,b)=>a-b);samples.push([label,canvas.width,canvas.height," +
             "Math.round(frames.length*10000/(now-start))/10,Math.round(frames[Math.floor(frames.length*.95)])," +
             "Math.round(n/frames.length),Math.round((g.t-t)*100)/100,adaptiveField.level]);" +
             "if(scenes.length)sample();else c.drawImage=draw}" +
             "requestAnimationFrame(step)}sample()})()");
        expect("window.samples?.length===4");
        expect("samples.every(row=>row[5]>0 && row[6]>0)");
        return read("samples");
    }
    // Run only after checking the real cold-start save in this disposable profile.
    private String measureArmy() throws Exception {
        try (java.io.InputStream file = getContext().getAssets().open("army.js");
             java.util.Scanner scanner = new java.util.Scanner(file, "UTF-8")) {
            read(scanner.useDelimiter("\\A").next());
        }
        read("window.armyResults=[]");
        for (String scene : new String[]{"march","fog","sweep","place","battle"}) {
            read("window.armyResult=null;armySample('" + scene + "',5).then(r=>{armyResults.push(r);window.armyResult=r});true");
            expect("armyResult && armyResult.simulated>0 && armyResult.images>0");
        }
        expect("armyResult.hits>0");
        read("watchArmyTap()");
        tap("#stock");
        expect("dialog==='store' && window.armyTap>=0");
        read("window.storeTime=g.t");
        expect("dialog==='store' && g.t>storeTime+.2");
        // Use only the disposable benchmark settlement after the cold restart.
        read("g.add(7,1070,center+130);g.staff();g.stock[2]=137;show('trade')");
        tap("#panel [data-a=\"quantity:100\"]");
        expect("marketQuantity===100");
        tap("#panel [data-a=\"sell:2\"]");
        expect("dialog==='trade' && g.stock[2]===37");
        return read("[armyResults,armyTap]");
    }
    @Override public void onStart() {
        Bundle out = new Bundle();
        try {
            Intent launch = new Intent(Intent.ACTION_MAIN)
                .setClassName(getTargetContext().getPackageName(),"games.hartvale.siege.GameActivity")
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            long before = SystemClock.elapsedRealtime();
            Activity activity = startActivitySync(launch);
            runOnMainSync(() -> game = (WebView)((ViewGroup)activity.findViewById(android.R.id.content)).getChildAt(0));
            expect("document.getElementById('loading')?.hidden && document.fonts.status==='loaded'");
            long startup = SystemClock.elapsedRealtime() - before;
            if ("launch".equals(phase)) {
                expect("dialog==='title' && $('panel').innerText.toLowerCase().includes('play now')");
                tap("#panel [data-a=language]");
                expect("arabic && document.documentElement.dir==='rtl' && $('panel').innerText.includes('العب الآن')");
                tap("#panel [data-a=new]");
                expect("dialog==='new'");
                tap("#panel [data-a=\"setup:0\"]");
                expect("dialog==='setup' && $('survey').width>0");
                tap("#panel [data-a=maps]");
                expect("dialog==='maps'");
                tap("#panel [data-a=\"region:6\"]");
                expect("dialog==='setup' && setup.map===6");
                tap("#panel [data-a=launch]");
                expect("!dialog && g.started && g.t>0 && g.soldiers.length===3 && field.layout===3 && MW===5880 && field.channels.length===2");
                // Wait for the first timed save before dispatching the patrol.
                expect("JSON.parse(localStorage.getItem(profileKey()+'current'))?.t > 0");
                tap("#stock");
                expect("dialog==='store'");
                tap("#panel [data-a=supplies]");
                expect("dialog==='supplies' && $('panel').innerText.includes('خطوط الإمداد')");
                tap("#panel [data-a^=\"escort:\"]");
                expect("!dialog && g.showSupply && chosen().length===2 && chosen().every(u=>u.supplyPost && u.patrol)");
                expect("JSON.parse(localStorage.getItem(profileKey()+'current')).u.filter(u=>u.supplyPost).length===2");
                // Let Android WebView commit its asynchronous DOM storage writes.
                SystemClock.sleep(8000);
            } else {
                expect("dialog==='menu' && g.started && g.t>0 && arabic && $('panel').innerText.includes('متابعة')");
                tap("#panel .primary[data-a=close]");
                expect("!dialog && g.started && g.t>0 && g.soldiers.length===3 && field.layout===3 && MW===5880 && field.channels.length===2");
                expect("g.showSupply && g.soldiers.filter(u=>u.supplyPost && u.patrol).length===2");
            }
            String state = read("[document.documentElement.lang,g.t,g.soldiers.length,MW,MH,field.channels.length,g.soldiers.filter(u=>u.supplyPost).length]");
            String metrics = "restart".equals(phase) ? "\nFIELD " + measureField() + "\nARMY " + measureArmy() : "";
            out.putString("stream","PASS " + phase + " " + state + " startup_ms=" + startup + metrics);
            finish(Activity.RESULT_OK,out);
        } catch (Throwable ex) {
            out.putString("stream","FAIL " + phase + " " + android.util.Log.getStackTraceString(ex));
            finish(Activity.RESULT_CANCELED,out);
        }
    }
}
