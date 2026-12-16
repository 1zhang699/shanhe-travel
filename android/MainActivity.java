package app.shanhe.localtravel;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.graphics.Insets;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
  private static final String HOME = "https://appassets.androidplatform.net/index.html";
  private static final int OPEN = 21, SAVE = 22;
  private WebView browser;
  private ValueCallback<Uri[]> picker;
  private String backup;
  private void inform(String message) {
    runOnUiThread(() -> Toast.makeText(this, message, Toast.LENGTH_LONG).show());
  }
  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    FrameLayout frame=new FrameLayout(this);
    browser=new WebView(this);
    frame.addView(browser,new FrameLayout.LayoutParams(-1,-1));
    if (android.os.Build.VERSION.SDK_INT>=30) {
      getWindow().setDecorFitsSystemWindows(false);
      frame.setOnApplyWindowInsetsListener((view,insets)->{
        Insets bar=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
        view.setPadding(bar.left,bar.top,bar.right,bar.bottom);
        return insets;
      });
    }
    setContentView(frame);
    WebSettings settings=browser.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setAllowFileAccess(false);
    settings.setAllowContentAccess(false);
    settings.setBlockNetworkLoads(true);
    settings.setGeolocationEnabled(false);
    settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    browser.setWebViewClient(new WebViewClient(){
      @Override public boolean shouldOverrideUrlLoading(WebView web,WebResourceRequest request){return true;}
      @Override public WebResourceResponse shouldInterceptRequest(WebView web,WebResourceRequest request){
        return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
      }
    });
    browser.setWebChromeClient(new WebChromeClient(){
      @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> callback,FileChooserParams params) {
        if(picker!=null)picker.onReceiveValue(null);
        picker=callback;
        try{
          Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
          startActivityForResult(pick,OPEN);
        }catch(Exception ex){picker.onReceiveValue(null);picker=null;inform("无法选择文件");}
        return true;
      }
    });
    browser.addJavascriptInterface(new BackupWriter(),"TravelFiles");
    try(InputStream input=getAssets().open("index.html");ByteArrayOutputStream out=new ByteArrayOutputStream()){
      byte[] buf=new byte[16384];int n;
      while((n=input.read(buf))!=-1)out.write(buf,0,n);
      browser.loadDataWithBaseURL(HOME,out.toString("UTF-8"),"text/html","UTF-8",HOME);
    }catch(IOException ex){inform("地图加载失败，请重新打开应用");}
  }
  public final class BackupWriter {
    @JavascriptInterface public void save(String json){
      runOnUiThread(()->{
        if(backup!=null||json==null||json.length()>6000000)return;
        backup=json;
        Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE,"山河足迹-"+java.time.LocalDate.now()+".json");
        try{startActivityForResult(intent,SAVE);}catch(Exception ex){backup=null;inform("无法打开文件管理器");}
      });
    }
  }
  @Override protected void onActivityResult(int code,int result,Intent data){
    super.onActivityResult(code,result,data);
    Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
    if(uri!=null&&!"content".equals(uri.getScheme()))uri=null;
    if(code==OPEN&&picker!=null){
      picker.onReceiveValue(uri==null?null:new Uri[]{uri});picker=null;
    }else if(code==SAVE){
      String json=backup;backup=null;
      if(uri==null||json==null)return;
      final Uri destination=uri;
      new Thread(()->{
        try(OutputStream output=getContentResolver().openOutputStream(destination,"wt")){
          if(output==null)throw new IOException();
          output.write(json.getBytes(StandardCharsets.UTF_8));
        }catch(Exception e){inform("备份保存失败，请重新选择位置");return;}
        inform("备份已保存");
      }).start();
    }
  }
  @Override public void onBackPressed(){
    browser.evaluateJavascript("window.travelBack ? window.travelBack() : false",value->{
      if(!"true".equals(value))moveTaskToBack(true);
    });
  }
  @Override protected void onDestroy(){
    if(picker!=null)picker.onReceiveValue(null);
    browser.removeJavascriptInterface("TravelFiles");browser.destroy();super.onDestroy();
  }
}
