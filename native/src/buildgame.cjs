const fs=require('fs'),p=require('path');
process.chdir(p.resolve(__dirname,'..'));
// Include the generated icons so a standard web build needs no native graphics libraries.
fs.mkdirSync('stage/icons',{recursive:true});
fs.cpSync('icons','stage/icons',{recursive:true});
for (const folder of ['stage','qa']) fs.mkdirSync(folder,{recursive:true});
const deps=p.resolve(process.env.STUDIO_NODE_MODULES||'../node_modules'), studio=p.resolve(process.env.STUDIO_ASSETS||'../studio');
const {build}=require(p.join(deps,'esbuild'));
const get=f=>fs.readFileSync(f,'utf8');
const read=f=>fs.readFileSync(f).toString('base64');
// Optional embedded recording. A clean checkout uses the built-in Web Audio music box.
const media={};
if(fs.existsSync('music/groove.mp3')){
 const meta=JSON.parse(get('music/loop.json'));
 if(!Number.isFinite(meta.start)||!Number.isFinite(meta.end)||meta.start<0||meta.end<=meta.start)
   throw new Error('music/loop.json requires 0 <= start < end (seconds)');
 Object.assign(media,{start:meta.start,end:meta.end,title:String(meta.title||''),artist:String(meta.artist||''),mp3:read('music/groove.mp3')});
}
const styles=get('game/src/style.css');
const page=get('game/src/page.html').replace('/* STYLE */',()=>styles)
  .replace('<title>','<link rel="icon" href="data:image/png;base64,'+read('stage/icons/round48.png')+'"><link rel="apple-touch-icon" href="data:image/png;base64,'+read('stage/icons/app180.png')+'"><title>');
const map=fs.readdirSync(p.join(studio,'compact')).filter(n=>n.endsWith('.webp')).map(n=>n.slice(0,-5));
const esc=s=>s.replace(/<\/script/gi,'<\\/script');
async function compile(pocket,check){
 const plugins=pocket?[{name:'no-splat-worker',setup(b){
  b.onResolve({filter:/^@sparkjsdev\/spark$/},()=>({path:'lite',namespace:'internal'}));
  b.onLoad({filter:/.*/,namespace:'internal'},()=>({contents:'export const SparkRenderer=null,SplatMesh=null;'}))
 }}]:[];
 const start=await build({entryPoints:['game/src/main.js'],nodePaths:[deps],bundle:true,format:'iife',target:'es2021',write:false,minify:true,legalComments:'none',plugins,define:{'import.meta.url':'document.baseURI','__CHECK__':String(check)}});
 let script=esc(start.outputFiles[0].text);
 const libs=pocket?['three']:['three','@sparkjsdev/spark'];
 const license=[get('../LICENSE'),...libs.map(m=>m+'\n'+get(p.join(deps,m,'LICENSE')))].join('\n\n');
 const images={}; for (const name of map)images[name]=pocket?'data:image/webp;base64,'+read(p.join(studio,'compact',name+'.webp')):'data:image/jpeg;base64,'+read(p.join(studio,'assets',name+'.jpg'));
 const boot='<script>const POLARIS_RECORD='+esc(JSON.stringify(media))+';const CABIN_ASSETS='+JSON.stringify(images)+';\n'+script+'<\/script>';
 const full=page.replace('<!-- APP -->',()=>boot).replace('<!-- LICENSES -->',()=>'<pre hidden>'+license.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre>').replace('电脑版可使用 Spark 高斯粒子。',pocket?'手机使用轻量粒子。':'电脑版可使用 Spark 高斯粒子。');
 const name=check?'qa/test.html':pocket?'stage/mobile.html':'stage/desktop.html';
 if(/(?:[A-Z]:[\\/]Users[\\/]|y\.qq\.com|\.mflac|_files[\\/]msg[\\/])/i.test(full))throw new Error('Unexpected reference to personal data or an external audio source');
 if(!check)for(const disabled of ['window.test=','keepQuiet','hook-launcher'])if(full.includes(disabled))throw new Error('Development feature in release');
 fs.writeFileSync(name,full);console.log(name,Buffer.byteLength(full))
}
(async()=>{await compile(true,false);await compile(false,false);await compile(true,true)})().catch(e=>{console.error(e);process.exitCode=1});
