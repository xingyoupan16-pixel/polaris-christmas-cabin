using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
class Banner {
 static Color C(string s){ return ColorTranslator.FromHtml("#"+s); }
 static void Text(Graphics g,string s,int x,int y,int size,string face,string color,bool bold=false){
  using(var f=new Font(face,size,bold?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel))
  using(var b=new SolidBrush(C(color)))g.DrawString(s,f,b,x,y,StringFormat.GenericTypographic);
 }
 static void Main(string[] args){
  using(var im=new Bitmap(1160,470,PixelFormat.Format24bppRgb))
  using(var g=Graphics.FromImage(im))
  using(var bg=Image.FromFile(args[0]))
  using(var icon=Image.FromFile("stage/icons/round256.png")){
    g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;g.SmoothingMode=SmoothingMode.AntiAlias;
    g.InterpolationMode=InterpolationMode.HighQualityBicubic;
    g.Clear(C("08262F"));g.DrawImage(bg,new Rectangle(452,-31,708,531));
    using(var b=new LinearGradientBrush(new Rectangle(0,0,1160,470),C("123D3A"),Color.Transparent,0f)){
      b.InterpolationColors=new ColorBlend{Colors=new Color[]{C("0B1C29"),C("0C3537"),Color.FromArgb(210,C("153A37")),Color.FromArgb(0,C("1C2728")),Color.FromArgb(21,C("091728"))},Positions=new float[]{0,.385f,.427f,.569f,1}};
      g.FillRectangle(b,0,0,1160,470);
    }
    using(var b=new SolidBrush(Color.FromArgb(141,245,217,164)))
    using(var v=new Pen(Color.FromArgb(65,218,202,154),2f)){
     var seed=new Random(44);for(int i=0;i<97;i++){int x=seed.Next(0,480),y=seed.Next(470);int size=i%7==0?4:2;g.FillEllipse(b,x,y,size,size);}
     g.DrawEllipse(v,-286,-118,900,764);g.DrawEllipse(v,-277,-104,867,737);
     g.DrawLine(v,56,321,437,321);
    }
    g.DrawImage(icon,new Rectangle(52,61,84,84));
    Text(g,"POLARIS",158,68,35,"Georgia","FFDA9D",true);
    Text(g,"C H R I S T M A S    O R B I T",158,111,15,"Georgia","F8E1BE");
    Text(g,"北辰号",52,180,79,"Microsoft YaHei UI","FFF2D7",true);
    Text(g,"圣 诞 夜 航",57,270,28,"Microsoft YaHei UI","F5D59F");
    Text(g,"12.25    /    OFFLINE EDITION",56,363,21,"Georgia","EDC897",true);
    im.Save("stage/Banner.bmp",ImageFormat.Bmp);
  }
 }
}
