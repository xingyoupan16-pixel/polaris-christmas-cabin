using System;
using System.IO;
using System.Threading.Tasks;
using System.Drawing;
using System.Diagnostics;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("北辰号 · 圣诞夜航")]
[assembly: AssemblyProduct("北辰号 · 圣诞夜航")]
[assembly: AssemblyVersion("4.0.0.0")]
[assembly: AssemblyFileVersion("4.0.0.0")]

internal static class Flight {
 [STAThread] static void Main() {
  Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
  using(var cabin=new Deck()) Application.Run(cabin);
 }
}
internal sealed class Deck:Form {
 readonly string root=AppDomain.CurrentDomain.BaseDirectory;
 readonly Uri game;
 readonly WebView2 browser;
 Rectangle original;
 bool max,full,exiting,flushed,loaded;
 CoreWebView2 core;
 protected override bool ProcessCmdKey(ref Message msg, Keys key){
  if(key==Keys.F11 || (key==Keys.Escape&&full)){Fullscreen();return true;}
  return base.ProcessCmdKey(ref msg,key);
 }
 void Fullscreen(){
  if(full){
   full=false;FormBorderStyle=FormBorderStyle.Sizable;WindowState=FormWindowState.Normal;
   Bounds=original;if(max)WindowState=FormWindowState.Maximized;
  }else{
   var display=Screen.FromControl(this);
   max=WindowState==FormWindowState.Maximized;WindowState=FormWindowState.Normal;
   original=Bounds;FormBorderStyle=FormBorderStyle.None;Bounds=display.Bounds;full=true;
  }
 }
 public Deck(){
  Text="北辰号 · 圣诞夜航";Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  BackColor=Color.FromArgb(12,20,30);StartPosition=FormStartPosition.CenterScreen;
  AutoScaleMode=AutoScaleMode.Dpi;AutoScaleDimensions=new SizeF(96,96);
  MinimumSize=new Size(690,425);
  var area=Screen.PrimaryScreen.WorkingArea;
  int h=Math.Max(410,Math.Min(945,Math.Min(area.Height-115,(int)(area.Width*.51))));
  ClientSize=new Size(Math.Min(area.Width-40,h*16/9),h);
  game=new Uri(Path.Combine(root,"Cabin.html"));
  browser=new WebView2{Dock=DockStyle.Fill,DefaultBackgroundColor=BackColor};
  Controls.Add(browser);
  FormClosing+=(s,e)=>exiting=true;
  Resize+=(s,e)=>{if(core==null||exiting)return;bool hidden=WindowState==FormWindowState.Minimized;
    if(flushed!=hidden){flushed=hidden;StateChange(hidden);}
  };
#if VERIFY
  ShowInTaskbar=false;Opacity=0;StartPosition=FormStartPosition.Manual;Location=new Point(-3600,-2200);ClientSize=new Size(1152,648);
#endif
  Shown+=async (s,e)=>{try{await Ready();}catch(Exception error){if(!exiting)Unavailable(error);}};
 }
 async void StateChange(bool away){
  try{if(loaded)await core.ExecuteScriptAsync("window.dispatchEvent(new Event('polaris-"+(away?"hide":"show")+"'))");}
  catch(InvalidOperationException){}catch(COMException){}
 }
 void Unavailable(Exception ex){
#if VERIFY
  Console.Error.WriteLine(ex.ToString());Environment.ExitCode=1;
#else
  if(File.Exists(game.LocalPath)&&MessageBox.Show("当前系统的 WebView2 暂时无法启动。是否用默认浏览器打开内置的离线游戏？","北辰号",MessageBoxButtons.YesNo, MessageBoxIcon.Information)==DialogResult.Yes)
    try{Process.Start(new ProcessStartInfo(game.LocalPath){UseShellExecute=true});}catch{MessageBox.Show("请在安装文件夹中打开 Cabin.html。");}
  else if(!File.Exists(game.LocalPath))MessageBox.Show("游戏文件不完整，请重新安装北辰号。");
#endif
  Close();
 }
 bool Ours(string source){
  Uri u;return Uri.TryCreate(source,UriKind.Absolute,out u)&&u.IsFile&&String.Equals(u.LocalPath,game.LocalPath,StringComparison.OrdinalIgnoreCase);
 }
 void Command(object sender,CoreWebView2WebMessageReceivedEventArgs e){
  if(!Ours(e.Source)||exiting)return;
  const string jpg="data:image/jpeg;base64,";
  try{
   string s=e.TryGetWebMessageAsString();
   if(s=="show-lan"){
    var name=Path.Combine(root,"PhoneLink.exe");
    if(File.Exists(name))Process.Start(new ProcessStartInfo(name){UseShellExecute=false,WorkingDirectory=root});
    else MessageBox.Show("请把手机直连工具和游戏放在同一文件夹。",Text);return;
   }
   if(s=="fullscreen"){Fullscreen();return;}
   if(!s.StartsWith(jpg,StringComparison.Ordinal)||s.Length>24000000)return;
   byte[] image=Convert.FromBase64String(s.Substring(jpg.Length));
   if(image.Length<30||image[0]!=255||image[1]!=216)return;
   using(var dialog=new SaveFileDialog()){
    dialog.FileName="北辰号-"+DateTime.Now.ToString("yyyyMMdd-HHmmss")+".jpg";
    dialog.AddExtension=true;dialog.DefaultExt="jpg";dialog.Filter="JPEG 图片|*.jpg";dialog.RestoreDirectory=true;
    if(dialog.ShowDialog(this)==DialogResult.OK)File.WriteAllBytes(dialog.FileName,image);
   }
  }catch(Exception x){MessageBox.Show("操作未完成。\n"+x.Message,Text,MessageBoxButtons.OK,MessageBoxIcon.Information);}
 }
 async Task Ready(){
  if(!File.Exists(game.LocalPath))throw new FileNotFoundException();
#if VERIFY
  string profile=Path.GetFullPath(Path.Combine(root,"..","test-browser"));
#else
  string profile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"PolarisNight","WebView");
#endif
  var opts=new CoreWebView2EnvironmentOptions("--disable-background-networking --disable-sync --disable-component-update --no-first-run --no-default-browser-check");
  var env=await CoreWebView2Environment.CreateAsync(null,profile,opts);
  if(exiting)return;
  await browser.EnsureCoreWebView2Async(env);
  if(exiting)return;
  core=browser.CoreWebView2;
  var prefs=core.Settings;
  prefs.UserAgent+=" PolarisPC/4";
  prefs.AreDefaultContextMenusEnabled=false;prefs.AreDevToolsEnabled=false;
  prefs.IsStatusBarEnabled=false;prefs.IsZoomControlEnabled=false;
  prefs.AreBrowserAcceleratorKeysEnabled=false;
  prefs.IsGeneralAutofillEnabled=false;prefs.IsPasswordAutosaveEnabled=false;
  core.PermissionRequested+=(s,e)=>e.State=CoreWebView2PermissionState.Deny;
  core.NewWindowRequested+=(s,e)=>e.Handled=true;
  core.NavigationStarting+=(s,e)=>{if(!Ours(e.Uri))e.Cancel=true;};
  core.AddWebResourceRequestedFilter("http://*",CoreWebView2WebResourceContext.All);
  core.AddWebResourceRequestedFilter("https://*",CoreWebView2WebResourceContext.All);
  core.WebResourceRequested+=(s,e)=>{e.Response=env.CreateWebResourceResponse(new MemoryStream(),403,"Offline","Cache-Control: no-store");};
  core.WebMessageReceived+=Command;
  core.NavigationCompleted+=async (s,e)=>{
   if(!e.IsSuccess||exiting)return;
   loaded=true;browser.Focus();
#if VERIFY
   try{await Check();}catch(Exception err){Console.Error.WriteLine(err);Environment.ExitCode=1;}
   Close();
#else
   await Task.Yield();
#endif
  };
  core.Navigate(game.AbsoluteUri);
 }
#if VERIFY
 async Task Check(){
   for(int i=0;i<110;i++){
    if(await core.ExecuteScriptAsync("document.body.dataset.ready")=="\"yes\"")break;
    if(i==109)throw new Exception("No 3D frame: "+await core.ExecuteScriptAsync("document.getElementById('loadmsg').textContent"));
    await Task.Delay(420);
   }
   await Task.Delay(850);
   Console.WriteLine("WebView2 "+core.Environment.BrowserVersionString);
   Console.WriteLine(await core.ExecuteScriptAsync("[document.title,document.body.dataset.ready,document.querySelector('#amount').textContent,document.querySelector('#share').hidden,innerWidth,innerHeight,typeof AudioContext,typeof window.test]"));
   using(var stream=File.Create(Path.Combine(root,"..","webview.png")))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,stream);
   await core.ExecuteScriptAsync("document.getElementById('guide').click()");
   await Task.Delay(320);
   if(await core.ExecuteScriptAsync("document.getElementById('info').open")!="true")throw new Exception("missing menu");
   await core.ExecuteScriptAsync("document.getElementById('info').close();document.getElementById('gravity').click()");
   await Task.Delay(650);
   if(await core.ExecuteScriptAsync("document.getElementById('gravity').getAttribute('aria-pressed')")!="\"true\"")throw new Exception("gravity toggle failed");
   Console.WriteLine("native control OK");
 }
#endif
}
