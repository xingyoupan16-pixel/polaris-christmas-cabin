const fs=require('fs'),path=require('path'),sharp=require('sharp');
const output=path.resolve(__dirname,'../icons');fs.mkdirSync(output,{recursive:true});
let seed=14472,rand=()=> (seed=seed*16807%2147483647)/2147483647;
let stars='';
for(let i=0;i<160;i++)stars+='<circle cx="'+(rand()*1024).toFixed()+'" cy="'+(rand()*1024).toFixed()+'" r="'+(1+rand()**4*3).toFixed(1)+'" fill="#fff5d2" opacity="'+(rand()*.6+.2).toFixed(2)+'"/>';
let ticks='';
for(let i=0;i<48;i++)ticks+='<path transform="rotate('+(i*7.5)+' 512 512)" d="M512 190v'+(i%6===0?44:i%2===0?19:10)+'" stroke="#ffdda2" stroke-width="'+(i%6===0?7:4)+'" opacity=".79"/>';
const art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">'+
'<defs><radialGradient id="sky" cx=".45" cy=".38" r=".74"><stop stop-color="#1f625f"/><stop offset=".48" stop-color="#07363e"/><stop offset="1" stop-color="#070e21"/></radialGradient>'+
'<linearGradient id="gold" x2=".65" y2="1"><stop stop-color="#f0ac5e"/><stop offset=".32" stop-color="#ffe6aa"/><stop offset=".54" stop-color="#fff9db"/><stop offset=".88" stop-color="#f6c483"/><stop offset="1" stop-color="#ae5f2c"/></linearGradient>'+
'<radialGradient id="red" cx=".25" cy=".17" r=".86"><stop stop-color="#fff0c3"/><stop offset=".23" stop-color="#ff8860"/><stop offset=".6" stop-color="#d33c34"/><stop offset="1" stop-color="#791028"/></radialGradient>'+
'<radialGradient id="halo"><stop stop-color="#eae1a6" stop-opacity=".5"/><stop offset=".6" stop-color="#eecb91" stop-opacity=".12"/><stop offset="1" stop-color="#b7834b" stop-opacity="0"/></radialGradient></defs>'+
'<rect width="1024" height="1024" fill="url(#sky)"/>'+stars+
'<g stroke="url(#gold)" fill="none"><circle cx="512" cy="512" r="353" stroke-width="5"/><circle cx="512" cy="512" r="336" stroke-width="12"/></g>'+
ticks+'<circle cx="512" cy="512" r="400" fill="url(#halo)"/>'+
'<g transform="rotate(-27 512 512)"><ellipse cx="512" cy="512" rx="450" ry="159" stroke="url(#gold)" opacity=".78" fill="none" stroke-width="9"/>'+
'<circle cx="82" cy="471" r="18" fill="#fff2c3"/><circle cx="936" cy="565" r="44" fill="url(#red)" stroke="#ffc27f" stroke-width="5"/></g>'+
'<path d="M300 300L512 419L724 300L605 512L724 724L512 605L300 724L419 512Z" fill="#f0ab5b"/>'+
'<path d="M512 89C558 423 601 466 935 512C601 558 558 601 512 935C466 601 423 558 89 512C423 466 466 423 512 89" fill="url(#gold)" stroke="#fff6d8" stroke-width="6"/>'+
'<path d="M512 109L512 512L614 425Q540 352 512 109M915 512L512 512L602 612Q668 546 915 512M512 916L512 512L419 604Q485 681 512 916M108 512L512 512L414 419Q344 484 108 512" fill="#cf8638" opacity=".44"/>'+
'<circle cx="512" cy="512" r="73" stroke="#ffd288" fill="#113544" stroke-width="8"/><circle cx="512" cy="512" r="49" fill="url(#red)" stroke="#fff0b6" stroke-width="3"/></svg>';
(async()=>{
 fs.writeFileSync(output+'/art.svg',art);
 const icon=await sharp(Buffer.from(art)).png().toBuffer();
 const rounded=await sharp(icon).composite([{input:Buffer.from('<svg width="1024" height="1024"><rect width="1024" height="1024" rx="225" fill="white"/></svg>'),blend:'dest-in'}]).png().toBuffer();
 for(const n of [40,58,60,76,80,87,120,152,167,180,192,256,512,1024])await sharp(icon).resize(n,n).removeAlpha().png().toFile(output+'/app'+n+'.png');
 for(const n of [48,72,96,144,192,256,512])await sharp(rounded).resize(n,n).png().toFile(output+'/round'+n+'.png');
 const widths=[16,24,32,48,64,128,256],pieces=[],h=Buffer.alloc(6+16*widths.length);
 h.writeUInt16LE(1,2);h.writeUInt16LE(widths.length,4);let off=h.length;
 for(const [i,n] of widths.entries()){
  const buf=await sharp(rounded).resize(n,n).png().toBuffer();
  let j=6+i*16;h[j]=h[j+1]=n%256;h.writeUInt16LE(1,j+4);h.writeUInt16LE(32,j+6);h.writeUInt32LE(buf.length,j+8);h.writeUInt32LE(off,j+12);
  pieces.push(buf);off+=buf.length
 }
 fs.writeFileSync(output+'/polaris.ico',Buffer.concat([h,...pieces]));
})().catch(e=>{console.error(e);process.exitCode=1})
