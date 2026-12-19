package app.polaris.christmasflight;

import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.os.Bundle;
import android.os.Build;
import android.net.Uri;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.OutputStream;

public final class CabinActivity extends Activity {
  private static final String HOME = "file:///android_asset/index.html";
  private static final int MUSIC=51, PHOTO=52;
  private WebView pane;
  private ValueCallback<Uri[]> choose;
  private byte[] shot;
  private int insetL, insetR;

  public void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    try { pane=new WebView(this); }
    catch (RuntimeException e) {
      TextView label=new TextView(this);label.setText("请在系统设置中启用 Android System WebView 后再打开北辰号。");label.setGravity(Gravity.CENTER);setContentView(label);return;
    }
    setContentView(pane);
    screen();
    if(Build.VERSION.SDK_INT>=33) BackSupport.add(this);
    pane.setBackgroundColor(0xff071922);pane.setHorizontalScrollBarEnabled(false);
    pane.setVerticalScrollBarEnabled(false);pane.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings w=pane.getSettings();
    w.setJavaScriptEnabled(true);w.setDomStorageEnabled(true);
    w.setUserAgentString(w.getUserAgentString()+" PolarisPhone/4");
    w.setSupportZoom(false);w.setBuiltInZoomControls(false);w.setDisplayZoomControls(false);
    w.setMediaPlaybackRequiresUserGesture(true);
    w.setCacheMode(WebSettings.LOAD_NO_CACHE);
    w.setBlockNetworkLoads(true);w.setAllowContentAccess(false);
    // Android's built-in asset location remains available. The user filesystem is off.
    w.setAllowFileAccess(false);w.setAllowFileAccessFromFileURLs(false);w.setAllowUniversalAccessFromFileURLs(false);
    w.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    if(Build.VERSION.SDK_INT>=29)w.setForceDark(WebSettings.FORCE_DARK_OFF);
    pane.setOnApplyWindowInsetsListener((v,i)->{
      if(Build.VERSION.SDK_INT>=28){
        DisplayCutout c=i.getDisplayCutout();
        insetL=c==null?0:c.getSafeInsetLeft();insetR=c==null?0:c.getSafeInsetRight();applyInsets();
      }
      return i;
    });
    pane.setWebViewClient(new WebViewClient(){
      @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){return true;}
      @Override public void onPageFinished(WebView view,String url){applyInsets();}
      @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail info){
        ((ViewGroup)v.getParent()).removeView(v);v.destroy();pane=null;
        toast("图形进程已结束，请重新打开北辰号。");finish();return true;
      }
    });
    pane.setWebChromeClient(new WebChromeClient(){
      @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
        if(choose!=null)choose.onReceiveValue(null);
        choose=cb; Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("audio/*");
        try{startActivityForResult(i,MUSIC);}
        catch(ActivityNotFoundException ex){choose=null;cb.onReceiveValue(null);toast("设备没有可用的文件选择器");}
        return true;
      }
    });
    pane.addJavascriptInterface(new LocalActions(),"PolarisPhone");
    pane.loadUrl(HOME);
  }
  private void toast(String s){Toast.makeText(this,s,Toast.LENGTH_SHORT).show();}
  private void js(String s){if(pane!=null)pane.evaluateJavascript(s,null);}
  private void applyInsets(){
    float d=getResources().getDisplayMetrics().density;
    js("if(document.documentElement){const rt=document.documentElement.style;rt.setProperty('--safe-left','"+Math.round(insetL/d)+"px');rt.setProperty('--safe-right','"+Math.round(insetR/d)+"px')}");
  }
  private void screen(){
    if(pane==null)return;
    if(Build.VERSION.SDK_INT>=30){
      WindowInsetsController c=getWindow().getInsetsController();
      if(c!=null){
        c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsets.Type.systemBars());
      }
    } else {
      getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN|
        View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|
        View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }
  }
  public void onWindowFocusChanged(boolean has){super.onWindowFocusChanged(has);if(has)screen();}
  @Override protected void onPause(){
    if(pane!=null){js("window.dispatchEvent(new Event('polaris-hide'))");pane.onPause();pane.pauseTimers();}
    super.onPause();
  }
  @Override protected void onResume(){
    super.onResume();if(pane!=null){pane.resumeTimers();pane.onResume();js("window.dispatchEvent(new Event('polaris-show'))");screen();}
  }
  @Override protected void onDestroy(){
    if(choose!=null){choose.onReceiveValue(null);choose=null;}
    if(pane!=null){
      if(pane.getParent()!=null)((ViewGroup)pane.getParent()).removeView(pane);
      pane.removeJavascriptInterface("PolarisPhone");pane.destroy();pane=null;
    }
    shot=null;super.onDestroy();
  }
  @Override public void onBackPressed(){back();}
  private void back(){
    if(pane==null||pane.getProgress()<100){finish();return;}
    pane.evaluateJavascript("document.body.dataset.ready==='yes'?(window.dispatchEvent(new Event('polaris-back')),true):false",
      result->{if(!"true".equals(result))finish();});
  }
  private static final class BackSupport {
    static void add(CabinActivity a){
      a.getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, a::back);
    }
  }
  final class LocalActions {
    @JavascriptInterface public void leave(){runOnUiThread(()->moveTaskToBack(true));}
    @JavascriptInterface public void savePhoto(String s){
      if(s==null||s.length()>14000000||!s.startsWith("data:image/jpeg;base64,"))return;
      final byte[] bytes;
      try{bytes=Base64.decode(s.substring(s.indexOf(',')+1), Base64.DEFAULT);}
      catch(IllegalArgumentException ex){return;}
      if(bytes.length<32||bytes[0]!=(byte)255||bytes[1]!=(byte)216)return;
      runOnUiThread(()->{
        if(isFinishing()||shot!=null)return;
        Intent save=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
        save.setType("image/jpeg");save.putExtra(Intent.EXTRA_TITLE,"北辰号-星夜.jpg");shot=bytes;
        try{startActivityForResult(save,PHOTO);}
        catch(ActivityNotFoundException ex){shot=null;toast("没有可用的文件选择器");}
      });
    }
  }
  @Override protected void onActivityResult(int request,int result,Intent data){
    super.onActivityResult(request,result,data);
    final Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
    boolean good=uri!=null&&"content".equals(uri.getScheme());
    if(request==MUSIC&&choose!=null){
      choose.onReceiveValue(good?new Uri[]{uri}:null);choose=null;
    }else if(request==PHOTO&&shot!=null){
      final byte[] bytes=shot;shot=null;
      if(!good)return;
      new Thread(()->{
        try(OutputStream f=getContentResolver().openOutputStream(uri,"w")){
          if(f==null)throw new java.io.IOException();
          f.write(bytes);f.flush();runOnUiThread(()->toast("照片已保存"));
        }catch(Exception ex){runOnUiThread(()->toast("未能保存照片"));}
      }).start();
    }
  }
}
