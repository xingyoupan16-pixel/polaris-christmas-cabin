"""Build the unsigned arm64 Payload; signing and device provisioning are separate."""
import os,sys,subprocess as sp,shutil,pathlib as pl,zipfile,plistlib,stat
from pathlib import Path
import lief
os.chdir(Path(__file__).resolve().parents[1])
root=Path('stage/apple')
root.mkdir(exist_ok=True)
dest=root/'Payload/Polaris.app'
dest.mkdir(parents=True,exist_ok=True)
obj=root/'Cabin.o'
target=dest/'Polaris'
clang=os.environ.get('POLARIS_ZIG','tools/python/ziglang/zig.exe')
lld=os.environ.get('POLARIS_LLD','tools/rust-lld.exe')
sp.run([clang,'-cc1','-triple','arm64-apple-ios16.0.0','-emit-obj','-x','objective-c','-fobjc-runtime=ios-16.0.0','-mrelocation-model','pic','-pic-level','2','-DPOLARIS_CROSS=1','-fobjc-arc','-fblocks','-O2','-Wall','-Werror','src/ios/Cabin.m','-o',obj],check=True)
# Stubs describe only the public, system-supplied libraries. No system
# binaries or headers are copied into the package.
libs={
  'System':('/usr/lib/libSystem.B.dylib',[],['___stack_chk_fail','___stack_chk_guard','_memcpy','_memset','dyld_stub_binder']),
  'objc':('/usr/lib/libobjc.A.dylib',[],['__objc_empty_cache','_objc_alloc','_objc_autoreleasePoolPop','_objc_autoreleasePoolPush','_objc_msgSend','_objc_msgSendSuper2','_objc_release','_objc_retain','_objc_retainAutoreleasedReturnValue','_objc_storeStrong','_objc_unsafeClaimAutoreleasedReturnValue']),
  'Foundation':('', ['NSObject','NSArray','NSBundle','NSData','NSString'],['_NSStringFromClass']),
  'CoreFoundation':('',[],['___CFConstantStringClassReference']),
  'UIKit':('', ['UIActivityViewController','UIColor','UIImage','UIResponder','UIViewController','UIWindow','UIWindowScene'],['_UIApplicationMain']),
  'WebKit':('', ['WKWebView','WKWebViewConfiguration'],[]),
}
inlibs=[]
def array(xs):return '[ '+', '.join("'"+x+"'" for x in xs)+' ]'
for key,(name,objc,symbols) in libs.items():
  if not name:name='/System/Library/Frameworks/'+key+'.framework/'+key
  s='--- !tapi-tbd\n'+'tbd-version: 4\ntargets: [ arm64-ios ]\n'+"install-name: '"+name+"'\n"+"current-version: 1.0\ncompatibility-version: 1.0\nexports:\n  - targets: [ arm64-ios ]\n"
  if symbols:s+='    symbols: '+array(symbols)+'\n'
  if objc:s+='    objc-classes: '+array(objc)+'\n'
  tbd=root/(key+'.tbd');tbd.write_text(s+'...\n',encoding='ascii')
  inlibs.append(tbd)
sp.run([lld,'-flavor','darwin','-arch','arm64','-platform_version','ios','16.0','17.5','-pie','-e','_main','-no_adhoc_codesign','-headerpad','0x1300','-o',target,obj,*inlibs],check=True)
from app_info import info
(dest/'Info.plist').write_bytes(plistlib.dumps(info,fmt=plistlib.FMT_BINARY))
(dest/'PkgInfo').write_bytes(b'APPL????')
for dim,s in [(120,'60x60@2x'),(180,'60x60@3x'),(58,'29x29@2x'),(87,'29x29@3x'),(80,'40x40@2x'),(120,'40x40@3x')]:
  shutil.copyfile('stage/icons/app'+str(dim)+'.png',dest/('AppIcon'+s+'.png'))
shutil.copyfile('stage/mobile.html',dest/'index.html')
ipa=Path('stage/Polaris-unsigned.ipa')
with zipfile.ZipFile(ipa,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=8) as archive:
 for file in sorted(dest.iterdir()):
  zi=zipfile.ZipInfo(file.relative_to(root).as_posix(),date_time=(2026,12,18,12,0,0))
  zi.create_system=3;zi.compress_type=zipfile.ZIP_DEFLATED
  zi.external_attr=(stat.S_IFREG|(0o755 if file==target else 0o644))<<16
  archive.writestr(zi,file.read_bytes())
with zipfile.ZipFile(ipa) as z:
 assert z.testzip()==None
 assert z.read('Payload/Polaris.app/index.html')==Path('stage/mobile.html').read_bytes()
 assert z.getinfo('Payload/Polaris.app/Polaris').external_attr>>16 & 0o111
 assert plistlib.loads(z.read('Payload/Polaris.app/Info.plist'))==info
fat=lief.MachO.parse(str(target));binary=fat.at(0)
print(binary.header,binary.build_version,'entrypoint',hex(binary.entrypoint),'signed',binary.has_code_signature)
print([lib.name for lib in binary.libraries])
assert not binary.has_code_signature and binary.has_main_command and 'ARM64' in str(binary.header.cpu_type)
assert 'EXECUTE' in str(binary.header.file_type) and 'IOS' in str(binary.build_version.platform)
assert all(seg.virtual_address%16384==0 and seg.file_offset%16384==0 for seg in binary.segments)
assert all(sym.name for sym in binary.imported_symbols)
print('Checked',ipa,ipa.stat().st_size,'bytes')
