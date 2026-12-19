using System;
using System.IO;
using System.Drawing;
using System.Drawing.Imaging;
using System.Net;
using System.Linq;
using System.Text;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Threading;
using System.Windows.Forms;
internal static class TestLocal {
 static string Url(string ip,int p,int n){return "http://"+ip+":"+p+"/"+String.Concat(Enumerable.Range(0,32).Select(j=>"0123456789abcdef"[(n*17+j*3+j*n)%16]));}
 [STAThread] static void Main(string[] args) {
  var place=new Choice { Ip=IPAddress.Parse("192.168.38.12"),Mask=IPAddress.Parse("255.255.255.0") };
  if(place.IsLocal(IPAddress.Parse("192.168.39.12"))||!place.IsLocal(IPAddress.Parse("192.168.38.78"))||place.IsLocal(IPAddress.Parse("8.8.8.8")))throw new Exception("network");
  if(args.Length==0){
   string title=Url("192.168.175.181",63947,5);
   using(var cover=Poster.Cover()){
    using(var c=Poster.Card(title,1,true,cover))c.Save("lan-live.png",ImageFormat.Png);
    using(var c=Poster.Card(null,0,true,cover))c.Save("lan-idle.png",ImageFormat.Png);
   }
   using(var output=new StreamWriter("lan-cases.txt"))for(int i=0;i<16;i++){
    string u=Url(i%2==0?"10.4.1.1":"192.168.211.122",46000+7*i,i);output.WriteLine(u);
    using(Bitmap b=new Bitmap(246,246)){
     using(Graphics g=Graphics.FromImage(b))new LocalQr(u).Draw(g,0,0,6);
     b.Save("lan-test"+i+".png",ImageFormat.Png);
    }
   }
   Console.WriteLine("QR tests ready");
  }else{
   Choice net=new Choice{Ip=IPAddress.Loopback,Mask=IPAddress.Parse("255.0.0.0")};
   using(var running=new PhoneLink(net)){
    Console.WriteLine(running.Url);Console.Out.Flush();Console.ReadLine();
    Console.WriteLine("copies "+running.Copies);
   }
  }
 }
}
