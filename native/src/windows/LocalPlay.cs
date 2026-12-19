// Polaris / offline phone companion. .NET Framework 4.5+, no third-party assemblies.
// QR byte mode, version 4, medium error correction. The only payload is a fresh
// http URL consisting of a private IPv4 address, ephemeral port and 128-bit key.
using System;
using System.IO;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Text;
using System.Net;
using System.Net.Sockets;
using System.Net.NetworkInformation;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using System.Collections.Generic;
using System.Linq;

[assembly: AssemblyTitle("北辰号 · 手机直连")]
[assembly: AssemblyDescription("在同一私有局域网内传送内置的单文件横屏游戏。")]
[assembly: AssemblyProduct("北辰号 · 圣诞夜航")]
[assembly: AssemblyVersion("4.0.0.0")]
[assembly: AssemblyFileVersion("4.0.0.0")]

internal sealed class LocalQr {
 const int Size=33;
 readonly bool[,] a=new bool[Size,Size], fixedCell=new bool[Size,Size];
 static int Product(int x,int y) {
  int z=0;
  for (int bit=7;bit>=0;bit--) {
   z=(z<<1)^(((z>>7)&1)*0x11d);
   if(((y>>bit)&1)!=0)z^=x;
  }
  return z;
 }
 static byte[] Parity(byte[] data) {
  int[] poly=new int[]{1};
  int root=1;
  for(int n=0;n<18;n++){
   int[] next=new int[poly.Length+1];
   for(int j=0;j<poly.Length;j++){next[j]^=poly[j];next[j+1]^=Product(poly[j],root);}
   poly=next;root=Product(root,2);
  }
  byte[] all=new byte[data.Length+18];Array.Copy(data,all,data.Length);
  for(int i=0;i<data.Length;i++){
   int head=all[i];
   for(int j=0;j<poly.Length;j++)all[i+j]^=(byte)Product(poly[j],head);
  }
  return all.Skip(data.Length).ToArray();
 }
 static byte[] Encode(string s) {
  byte[] v=Encoding.ASCII.GetBytes(s);
  if(v.Length>62||s!=Encoding.ASCII.GetString(v))throw new ArgumentException("URL");
  var parts=new List<byte>();parts.Add((byte)(64|(v.Length>>4)));
  int buf=(v.Length&15)<<4;
  foreach(byte c in v){parts.Add((byte)(buf|(c>>4)));buf=(c&15)<<4;}
  parts.Add((byte)buf);
  for(int i=0;parts.Count<64;i++)parts.Add((byte)((i&1)==0?236:17));
  byte[] one=parts.Take(32).ToArray(),two=parts.Skip(32).ToArray(),x=Parity(one),y=Parity(two);
  var code=new List<byte>(100);
  for(int j=0;j<32;j++){code.Add(one[j]);code.Add(two[j]);}
  for(int j=0;j<18;j++){code.Add(x[j]);code.Add(y[j]);}
  return code.ToArray();
 }
 void Dot(int x,int y,bool value) {
  if(x<0||x>=Size||y<0||y>=Size)return;
  a[x,y]=value;fixedCell[x,y]=true;
 }
 void Finder(int x,int y) {
  for(int i=-4;i<=4;i++)for(int j=-4;j<=4;j++){
   int d=Math.Max(Math.Abs(i),Math.Abs(j));Dot(x+i,y+j,d==3||d<=1);
  }
 }
 void Format(int mask) {
  int rem=mask;
  for(int i=0;i<10;i++)rem=(rem<<1)^(((rem>>9)&1)*0x537);
  int bits=((mask<<10)|rem)^0x5412;
  Func<int,bool> bit=i=>((bits>>i)&1)!=0;
  for(int j=0;j<6;j++)Dot(8,j,bit(j));
  Dot(8,7,bit(6));Dot(8,8,bit(7));Dot(7,8,bit(8));
  for(int j=9;j<15;j++)Dot(14-j,8,bit(j));
  for(int j=0;j<8;j++)Dot(Size-1-j,8,bit(j));
  for(int j=8;j<15;j++)Dot(8,Size-15+j,bit(j));
  Dot(8,Size-8,true);
 }
 static bool Mask(int m,int x,int y) {
  switch(m){
   case 0:return (x+y)%2==0;
   case 1:return y%2==0;
   case 2:return x%3==0;
   case 3:return (x+y)%3==0;
   case 4:return ((y/2)+(x/3))%2==0;
   case 5:return (x*y)%2+(x*y)%3==0;
   case 6:return ((x*y)%2+(x*y)%3)%2==0;
   default:return ((x+y)%2+(x*y)%3)%2==0;
  }
 }
 void Layout(byte[] data,int mask) {
  Format(mask);int t=0;bool up=true;
  for(int right=Size-1;right>0;right-=2){
   if(right==6)right--;
   for(int row=0;row<Size;row++)for(int k=0;k<2;k++){
    int y=up?Size-1-row:row,x=right-k;if(fixedCell[x,y])continue;
    bool active=t<800 && ((data[t>>3]>>(7-(t&7)))&1)!=0;
    a[x,y]=active^Mask(mask,x,y);t++;
   }
   up=!up;
  }
  if(t!=807)throw new InvalidOperationException("QR layout");
 }
 int Penalty(){
  int score=0,count=0;
  for(int k=0;k<2;k++)for(int line=0;line<Size;line++){
   int bits=0,run=0;bool last=false;
   for(int z=0;z<Size;z++){
    bool b=k==0?a[z,line]:a[line,z];
    if(b&&k==0)count++;
    if(z>0&&b==last){run++;if(run==5)score+=3;else if(run>5)score++;}
    else{run=1;last=b;}
    bits=((bits<<1)|(b?1:0))&2047;
    if(z>=10&&(bits==0x05d||bits==0x5d0))score+=40;
   }
  }
  for(int x=1;x<Size;x++)for(int y=1;y<Size;y++){
   bool b=a[x,y];if(a[x-1,y]==b&&a[x,y-1]==b&&a[x-1,y-1]==b)score+=3;
  }
  return score+10*(Math.Abs(count*20-10*Size*Size)/(Size*Size));
 }
 public LocalQr(string v){
  for(int j=0;j<Size;j++){Dot(6,j,j%2==0);Dot(j,6,j%2==0);}
  Finder(3,3);Finder(Size-4,3);Finder(3,Size-4);
  for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)Dot(26+i,26+j,Math.Max(Math.Abs(i),Math.Abs(j))!=1);
  var data=Encode(v);int pick=0,best=Int32.MaxValue;
  for(int m=0;m<8;m++){Layout(data,m);int k=Penalty();if(k<best){best=k;pick=m;}}
  Layout(data,pick);
 }
 public void Draw(Graphics g,int left,int top,int unit){
  using(var paper=new SolidBrush(Color.FromArgb(255,251,237)))
  using(var ink=new SolidBrush(Color.FromArgb(10,44,46))){
   g.FillRectangle(paper,left,top,41*unit,41*unit);
   for(int y=0;y<Size;y++)for(int x=0;x<Size;x++)if(a[x,y])g.FillRectangle(ink,left+(4+x)*unit,top+(4+y)*unit,unit,unit);
  }
 }
}

internal sealed class Choice {
 public string Name;
 public IPAddress Ip,Mask;
 public int Rank;
 public override string ToString(){return Name+"   ·   "+Ip;}
 public static bool Private(IPAddress ip){
  if(ip==null||ip.AddressFamily!=AddressFamily.InterNetwork)return false;
  var b=ip.GetAddressBytes();return (b[0]==10)||(b[0]==172&&b[1]>=16&&b[1]<32)||(b[0]==192&&b[1]==168);
 }
 public static List<Choice> List(){
  var list=new List<Choice>();
  foreach(var net in NetworkInterface.GetAllNetworkInterfaces()){
   if(net.OperationalStatus!=OperationalStatus.Up||net.NetworkInterfaceType==NetworkInterfaceType.Loopback||net.NetworkInterfaceType==NetworkInterfaceType.Tunnel)continue;
   IPInterfaceProperties props;
   try{props=net.GetIPProperties();}catch{continue;}
   foreach(var ip in props.UnicastAddresses){
    if(!Private(ip.Address)||ip.IPv4Mask==null||ip.IPv4Mask.Equals(IPAddress.Any))continue;
    int rank=net.NetworkInterfaceType==NetworkInterfaceType.Wireless80211?4:0;
    if(props.GatewayAddresses.Any(g=>g.Address.AddressFamily==AddressFamily.InterNetwork&&!g.Address.Equals(IPAddress.Any)))rank+=8;
    if(net.Name.IndexOf("virtual",StringComparison.OrdinalIgnoreCase)>=0)rank-=2;
    list.Add(new Choice(){Ip=ip.Address,Mask=ip.IPv4Mask,Name=net.Name,Rank=rank});
   }
  }
  return list.OrderByDescending(x=>x.Rank).ToList();
 }
 public bool IsLocal(IPAddress peer){
  if(peer==null||peer.AddressFamily!=AddressFamily.InterNetwork)return false;
  if(IPAddress.IsLoopback(Ip))return peer.Equals(Ip);
  if(!Private(peer))return false;
  byte[] a=Ip.GetAddressBytes(),b=peer.GetAddressBytes(),m=Mask.GetAddressBytes();
  for(int j=0;j<4;j++)if((a[j]&m[j])!=(b[j]&m[j]))return false;
  return true;
 }
}
// An explicitly started, temporary, same-subnet, one-document web server.
// No file system mapping, no directory listing, no account, no telemetry.
internal sealed class PhoneLink : IDisposable {
 readonly Choice network;
 readonly byte[] game;
 readonly TcpListener listener;
 readonly HashSet<TcpClient> clients=new HashSet<TcpClient>();
 volatile bool active;
 string endpoint,route;
 int sent;
 public string Url{get{return "http://"+endpoint+route;}}
 public int Copies{get{return Interlocked.CompareExchange(ref sent,0,0);}}
 public static byte[] Game(){
  using(var r=Assembly.GetExecutingAssembly().GetManifestResourceStream("polaris.game"))
  using(var b=new MemoryStream()){if(r==null)throw new InvalidDataException("Missing game");r.CopyTo(b);return b.ToArray();}
 }
 public PhoneLink(Choice net){
  network=net;
  if(!Choice.Private(net.Ip)&&!IPAddress.IsLoopback(net.Ip))throw new InvalidOperationException("LAN only");
  game=Game();
  byte[] nonce=new byte[16];
  using(var random=RandomNumberGenerator.Create()){random.GetBytes(nonce);}
  route="/"+BitConverter.ToString(nonce).Replace("-","").ToLowerInvariant();
  listener=new TcpListener(net.Ip,0);listener.ExclusiveAddressUse=true;
  listener.Start(12);endpoint=listener.LocalEndpoint.ToString();active=true;
  var thread=new Thread(Receive);thread.IsBackground=true;thread.Start();
 }
 void Receive(){
  while(active){
   try{
    var c=listener.AcceptTcpClient();
    var peer=c.Client.RemoteEndPoint as IPEndPoint;
    lock(clients){
     if(!active||peer==null||!network.IsLocal(peer.Address)||clients.Count>=12){c.Close();continue;}
     clients.Add(c);
    }
    ThreadPool.QueueUserWorkItem(_=>Send(c));
   }catch(ObjectDisposedException){break;}catch(SocketException){if(active)Thread.Sleep(150);}
  }
 }
 void Send(TcpClient c){
  try{
   c.ReceiveTimeout=4000;c.SendTimeout=10000;
   using(NetworkStream io=c.GetStream()){
    byte[] h=new byte[8192];int n=0;DateTime deadline=DateTime.UtcNow.AddSeconds(5);bool found=false;
    while(active&&n<h.Length&&DateTime.UtcNow<deadline){
     int old=n,got=io.Read(h,n,h.Length-n);if(got<1)return;n+=got;
     for(int j=Math.Max(3,old);j<n;j++)if(h[j-3]==13&&h[j-2]==10&&h[j-1]==13&&h[j]==10){found=true;break;}
     if(found)break;
    }
    if(!found)return;
    var lines=Encoding.ASCII.GetString(h,0,n).Split(new string[]{"\r\n"},StringSplitOptions.None);
    var req=lines[0].Split(' ');
    bool valid=req.Length==3&&(req[0]=="GET"||req[0]=="HEAD")&&req[1]==route&&(req[2]=="HTTP/1.1"||req[2]=="HTTP/1.0")&&
     lines.Count(x=>x.StartsWith("Host:",StringComparison.OrdinalIgnoreCase))==1&&lines.Any(x=>x.StartsWith("Host:",StringComparison.OrdinalIgnoreCase)&&x.Substring(5).Trim()==endpoint);
    var response="HTTP/1.1 "+(valid?"200 OK":"404 Not Found")+"\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: "+(valid?game.Length:0)+"\r\nCache-Control: private, no-store\r\nX-Content-Type-Options: nosniff\r\nX-Frame-Options: DENY\r\nReferrer-Policy: no-referrer\r\nContent-Security-Policy: default-src 'none'; script-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; style-src 'unsafe-inline'; connect-src data: blob:; worker-src blob:; base-uri 'none'; frame-ancestors 'none'\r\nConnection: close\r\n\r\n";
    byte[] text=Encoding.ASCII.GetBytes(response);io.Write(text,0,text.Length);
    if(active&&valid&&req[0]=="GET"){io.Write(game,0,game.Length);io.Flush();Interlocked.Increment(ref sent);}
   }
  }catch(IOException){}catch(SocketException){}catch(InvalidOperationException){}finally{lock(clients){clients.Remove(c);}c.Close();}
 }
 public void Dispose(){
  if(!active)return;active=false;listener.Stop();lock(clients){foreach(var c in clients)c.Close();}
 }
}

internal static class Poster {
 public static Color Tint(string rgb){return ColorTranslator.FromHtml("#"+rgb);}
 public static Font Type(string family,float size,FontStyle style=FontStyle.Regular){return new Font(family,size,style,GraphicsUnit.Pixel);}
 static void Words(Graphics g,string s,float x,float y,float size,string rgb,bool bold=false,string family="Microsoft YaHei UI"){
  using(Font f=Type(family,size,bold?FontStyle.Bold:FontStyle.Regular))
  using(Brush b=new SolidBrush(Tint(rgb))){g.DrawString(s,f,b,x,y,StringFormat.GenericTypographic);}
 }
 static GraphicsPath Shape(Rectangle rect,int radius){
  var p=new GraphicsPath();int d=radius*2;
  p.AddArc(rect.X,rect.Y,d,d,180,90);p.AddArc(rect.Right-d,rect.Y,d,d,270,90);
  p.AddArc(rect.Right-d,rect.Bottom-d,d,d,0,90);p.AddArc(rect.X,rect.Bottom-d,d,d,90,90);p.CloseFigure();return p;
 }
 static void Gem(Graphics g,int x,int y,int r){
  using(Brush b=new SolidBrush(Tint("FFDF9B")))using(Pen pen=new Pen(Tint("CEA471"),1.25f)){
   int a=r/2;g.DrawEllipse(pen,x-a,y-a,2*a,2*a);
   g.FillPolygon(b,new Point[]{new Point(x,y-r),new Point(x+r/6,y-r/6),new Point(x+r,y),new Point(x+r/6,y+r/6),new Point(x,y+r),new Point(x-r/6,y+r/6),new Point(x-r,y),new Point(x-r/6,y-r/6)});
  }
 }
 public static Bitmap Card(string url,int sent,bool available,Image picture){
  var b=new Bitmap(798,484);
  using(Graphics g=Graphics.FromImage(b)){
   g.SmoothingMode=SmoothingMode.AntiAlias;g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;
   using(var paint=new LinearGradientBrush(new Rectangle(0,0,798,484),Tint("123930"),Tint("0B1821"),29))g.FillRectangle(paint,0,0,798,484);
   using(var star=new SolidBrush(Color.FromArgb(92,244,207,155)))using(var orbit=new Pen(Color.FromArgb(33,249,215,163))){
    var rand=new Random(125);
    for(int i=0;i<175;i++){int x=rand.Next(0,797),y=rand.Next(0,484);if(x>438||y<66)g.FillEllipse(star,x,y,i%3==0?2:1,1);}
    g.DrawEllipse(orbit,396,-44,447,476);g.DrawEllipse(orbit,420,-68,464,473);
   }
   Gem(g,56,45,24);Words(g,"北辰号",90,20,22,"FFEAC6",true);
   Words(g,"POLARIS    /    CHRISTMAS ORBIT",91,49,11,"D9B47F",true,"Georgia");
   using(var border=new Pen(Color.FromArgb(77,223,197,132))){g.DrawLine(border,38,84,758,84);g.DrawLine(border,38,423,758,423);}
   bool live=url!=null;
   Words(g,live?"扫码，登上飞船":(available?"用手机横屏玩":"还没找到局域网"),37,109,35,"FFF2D6",true);
   Words(g,live?"用手机自带相机扫码，在浏览器打开。":(available?"让电脑和手机连上同一个 Wi-Fi。":"连接家庭 Wi-Fi 或有线网络后，点刷新。"),39,172,18,"E6E4D2");
   Words(g,live?"也可复制地址，发到同一网络的设备。":(available?"选择电脑所连的网络，再生成本地二维码。":"你也可以直接启动电脑上的北辰号。"),39,203,18,"E6E4D2");
   Words(g,live?"正在直连的网络":"电脑网络",39,261,14,"E3BF87",true);
   var rect=new Rectangle(469,107,288,287);
   using(var shape=Shape(rect,20))using(var edge=new Pen(Tint("D2B782"),1.3f)){
    var state=g.Save();g.SetClip(shape);
    if(live){
     g.Clear(Tint("FFFBED"));g.SmoothingMode=SmoothingMode.None;
     new LocalQr(url).Draw(g,490,123,6);
    }else{
     g.InterpolationMode=InterpolationMode.HighQualityBicubic;
     g.DrawImage(picture,new Rectangle(440,105,354,291));
     using(var shade=new LinearGradientBrush(new Rectangle(468,315,300,86),Color.Transparent,Color.FromArgb(235,9,17,19),90))g.FillRectangle(shade,469,315,288,86);
     Words(g,"圣诞夜航     /     12 · 25",494,350,17,"FFE9C0",true);
    }
    g.Restore(state);g.SmoothingMode=SmoothingMode.AntiAlias;g.DrawPath(edge,shape);
   }
   using(var dot=new SolidBrush(Tint(live?"85D4AB":"ECD09A"))){g.FillEllipse(dot,42,449,9,9);}
   Words(g,live?(sent>0?"游戏已传送。手机画面加载完毕后，可停止直连。":"等待扫码。手机加载完成前，请保持这个窗口打开。"):"仅传送内置游戏和配乐。无需外网，关掉窗口即停止直连。",63,441,15,"D2DED3");
   Words(g,"仅限本地网络",662,441,15,"E6C796",true);
  }
  return b;
 }
 public static Bitmap Cover(){
  using(var input=Assembly.GetExecutingAssembly().GetManifestResourceStream("polaris.jpg"))
  using(var image=Image.FromStream(input)){return new Bitmap(image);}
 }
}

internal sealed class MainForm:Form {
 readonly ComboBox pick=new ComboBox();readonly Button go=new Button(),extra=new Button();
 readonly Bitmap cover;
 PhoneLink live;
 readonly System.Windows.Forms.Timer heartbeat=new System.Windows.Forms.Timer();
 int last=-1;
 public MainForm(){
  Icon=System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  Text="北辰号  ·  手机直连";FormBorderStyle=FormBorderStyle.FixedDialog;MaximizeBox=false;MinimizeBox=true;
  StartPosition=FormStartPosition.CenterScreen;AutoScaleMode=AutoScaleMode.None;
  ClientSize=new Size(798,484);DoubleBuffered=true;BackColor=Poster.Tint("0B2424");cover=Poster.Cover();
  pick.DropDownStyle=ComboBoxStyle.DropDownList;pick.Font=Poster.Type("Microsoft YaHei UI",16);
  pick.Bounds=new Rectangle(42,289,370,38);pick.BackColor=Poster.Tint("FFFAE6");pick.ForeColor=Poster.Tint("143831");pick.FlatStyle=FlatStyle.Flat;
  Controls.Add(pick);MakeButton(go,42,343,221,true);MakeButton(extra,276,343,136,false);
  go.Click+=(sender,e)=>Toggle();
  extra.Click+=(sender,e)=>{
   if(live==null)RefreshNets();else{
    try{Clipboard.SetText(live.Url);extra.Text="已复制";}catch{MessageBox.Show("无法复制，请用手机相机扫码。",Text);}
   }
  };
  heartbeat.Interval=850;heartbeat.Tick+=(sender,e)=>{if(live!=null&&last!=live.Copies){last=live.Copies;Redraw();}};
  FormClosed+=(sender,e)=>{CloseLink();cover.Dispose();if(BackgroundImage!=null)BackgroundImage.Dispose();heartbeat.Dispose();};
  RefreshNets();AcceptButton=go;
 }
 void MakeButton(Button button,int x,int y,int width,bool primary){
  button.Bounds=new Rectangle(x,y,width,49);button.FlatStyle=FlatStyle.Flat;
  button.FlatAppearance.BorderColor=Poster.Tint(primary?"F1CC91":"58766D");button.BackColor=Poster.Tint(primary?"F2CF96":"153930");button.ForeColor=Poster.Tint(primary?"15291E":"F8E4C2");
  button.Cursor=Cursors.Hand;button.Font=Poster.Type("Microsoft YaHei UI",16,FontStyle.Bold);Controls.Add(button);
 }
 void CloseLink(){heartbeat.Stop();if(live!=null){live.Dispose();live=null;}}
 void RefreshNets(){
  pick.Items.Clear();
  try{foreach(Choice item in Choice.List())pick.Items.Add(item);}catch(NetworkInformationException){}
  if(pick.Items.Count>0)pick.SelectedIndex=0;Redraw();
 }
 void Redraw(){
  go.Enabled=pick.Items.Count>0;pick.Enabled=go.Enabled&&live==null;
  go.Text=live==null?"生成本地二维码":"停止直连";extra.Text=live==null?"刷新网络":"复制地址";
  var prev=BackgroundImage;BackgroundImage=Poster.Card(live==null?null:live.Url,last,go.Enabled,cover);if(prev!=null)prev.Dispose();
 }
 void Toggle(){
  if(live!=null){CloseLink();Redraw();return;}
  var choice=pick.SelectedItem as Choice;if(choice==null)return;
  try{live=new PhoneLink(choice);last=0;Redraw();heartbeat.Start();}
  catch(Exception e){CloseLink();Redraw();MessageBox.Show("这个网络暂时无法直连。请检查连接或刷新重试。\n"+e.Message,Text,MessageBoxButtons.OK,MessageBoxIcon.Information);}
 }
}

internal static class StartPoint {
 [STAThread] static void Main(){
  Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
  Application.Run(new MainForm());
 }
}
