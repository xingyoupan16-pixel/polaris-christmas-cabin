"""Make a standalone Xcode project with the same offline game and no dependencies."""
from pathlib import Path
import plistlib,json,zipfile,shutil,os,re
os.chdir(Path(__file__).resolve().parents[1])
D=Path('stage/Xcode/Polaris')
P=D/'Polaris.xcodeproj'
P.mkdir(parents=True,exist_ok=True)
(D/'Assets.xcassets/AppIcon.appiconset').mkdir(parents=True,exist_ok=True)
def js(path,val):
 path.write_text(json.dumps(val,ensure_ascii=False,indent=2)+'\n','utf-8')
catalog=D/'Assets.xcassets'
js(catalog/'Contents.json',{'info':{'author':'xcode','version':1}})
icons=catalog/'AppIcon.appiconset'
images=[]
for points,dpi in [(20,2),(20,3),(29,2),(29,3),(40,2),(40,3),(60,2),(60,3),(1024,1)]:
 fname='icon-'+str(points)+'-'+str(dpi)+'.png'
 source=Path('stage/icons/app'+str(points*dpi)+'.png')
 shutil.copyfile(source,icons/fname)
 images.append(dict(filename=fname,size=f'{points}x{points}',scale=f'{dpi}x',idiom='iphone-marketing' if dpi==1 else 'iphone'))
js(icons/'Contents.json',{'images':images,'info':{'author':'xcode','version':1}})
from app_info import info
for key in ('CFBundleIcons','MinimumOSVersion','UIDeviceFamily','CFBundleSupportedPlatforms'):info.pop(key)
for key,value in {'CFBundleName':'PRODUCT_NAME','CFBundleIdentifier':'PRODUCT_BUNDLE_IDENTIFIER','CFBundleExecutable':'EXECUTABLE_NAME','CFBundleShortVersionString':'MARKETING_VERSION','CFBundleVersion':'CURRENT_PROJECT_VERSION'}.items():
 info[key]='$('+value+')'
(D/'Info.plist').write_bytes(plistlib.dumps(info))
shutil.copyfile('stage/mobile.html',D/'index.html')
src=Path('src/ios/Cabin.m').read_text('utf-8')
src=src[:src.index('#if')]+src[src.index('#import <UIKit'):].replace('#endif\n','')
(D/'Cabin.m').write_text(src,'utf-8')
refs={'Cabin.m':('sourcecode.c.objc','<group>'),'Info.plist':('text.plist.xml','<group>'),'index.html':('text.html','<group>'),'Assets.xcassets':('folder.assetcatalog','<group>'),'UIKit.framework':('wrapper.framework','SDKROOT'),'WebKit.framework':('wrapper.framework','SDKROOT'),'Foundation.framework':('wrapper.framework','SDKROOT'),'Polaris.app':('wrapper.application','BUILT_PRODUCTS_DIR')}
def id(n):return f'CA61C0DEBACA01{n:010X}'
def ids(seq):return '('+''.join(x+', ' for x in seq)+')'
def line(v):return '{ '+''.join(k+' = '+str(value)+'; ' for k,value in v.items())+'}'
entries=[]
def make(n,kind,**options):
 entry={'isa':kind,**options}
 a=id(n);entries.append('  '+a+' = '+line(entry)+';');return a
rr={};bb={}
for i,(filename,(ft,group)) in enumerate(refs.items()):
 value='System/Library/Frameworks/'+filename if group=='SDKROOT' else filename
 rr[filename]=make(10+i,'PBXFileReference',lastKnownFileType=ft,path='"'+value+'"',sourceTree='"'+group+'"')
 if filename not in ['Info.plist','Polaris.app']:bb[filename]=make(20+i,'PBXBuildFile',fileRef=rr[filename])
def group(n,name,kids):return make(n,'PBXGroup',children=ids(kids),name=name,sourceTree='"<group>"')
products=group(6,'Products',[rr['Polaris.app']])
fw=group(7,'Frameworks',[rr[f] for f in refs if f.endswith('framework')])
main=group(5,'Polaris',[rr[f] for f in list(refs)[:4]]+[fw,products])
def phase(n,t,files):return make(n,'PBX'+t+'BuildPhase',buildActionMask=2147483647,files=ids(bb[f] for f in files),runOnlyForDeploymentPostprocessing=0)
phases=[phase(31,'Sources',['Cabin.m']),phase(32,'Frameworks',[f for f in refs if f.endswith('framework')]),phase(33,'Resources',['Assets.xcassets','index.html'])]
proj={'ALWAYS_SEARCH_USER_PATHS':'NO','CLANG_ENABLE_OBJC_ARC':'YES','CLANG_ENABLE_MODULES':'YES','ENABLE_STRICT_OBJC_MSGSEND':'YES','IPHONEOS_DEPLOYMENT_TARGET':'16.0','SDKROOT':'iphoneos','GCC_C_LANGUAGE_STANDARD':'gnu17','CLANG_ENABLE_OBJC_WEAK':'YES'}
target={'ASSETCATALOG_COMPILER_APPICON_NAME':'AppIcon','CODE_SIGN_STYLE':'Automatic','CURRENT_PROJECT_VERSION':400,'GENERATE_INFOPLIST_FILE':'NO','INFOPLIST_FILE':'Info.plist','MARKETING_VERSION':'4.0','PRODUCT_BUNDLE_IDENTIFIER':'app.polaris.christmasflight','PRODUCT_NAME':'"$(TARGET_NAME)"','SUPPORTED_PLATFORMS':'"iphoneos iphonesimulator"','SUPPORTS_MACCATALYST':'NO','TARGETED_DEVICE_FAMILY':'1'}
def conf(n,settings):
 cfgs=[]
 for i,name in enumerate(['Debug','Release']):
  props=dict(settings)
  if not i:props.update(GCC_OPTIMIZATION_LEVEL=0,ONLY_ACTIVE_ARCH='YES')
  cfgs.append(make(n+i,'XCBuildConfiguration',name=name,buildSettings=line(props)))
 return make(n+2,'XCConfigurationList',buildConfigurations=ids(cfgs),defaultConfigurationIsVisible=0,defaultConfigurationName='Release')
parent=conf(40,proj)
unit=conf(44,target)
mainTarget=make(2,'PBXNativeTarget',buildConfigurationList=unit,buildPhases=ids(phases),buildRules='()',dependencies='()',name='Polaris',productName='Polaris',productReference=rr['Polaris.app'],productType='"com.apple.product-type.application"')
root=make(1,'PBXProject',attributes='{ LastUpgradeCheck = 1600; TargetAttributes = { '+mainTarget+' = { ProvisioningStyle = Automatic; }; }; }',buildConfigurationList=parent,compatibilityVersion='"Xcode 14.0"',developmentRegion='"zh-Hans"',hasScannedForEncodings=0,knownRegions='("zh-Hans", en, Base)',mainGroup=main,productRefGroup=products,projectDirPath='""',projectRoot='""',targets=ids([mainTarget]))
text='// !$*UTF8*$!\n{\n archiveVersion = 1;\n classes = {};\n objectVersion = 56;\n objects = {\n'+'\n'.join(entries)+'\n };\n rootObject = '+root+';\n}\n'
(P/'project.pbxproj').write_text(text,'utf-8')
assert len(set(re.findall('[0-9A-F]{24}',text)))==len(entries)
share=P/'xcshareddata/xcschemes';share.mkdir(parents=True,exist_ok=True)
ref='<BuildableReference BuildableIdentifier="primary" BlueprintIdentifier="'+mainTarget+'" BuildableName="Polaris.app" BlueprintName="Polaris" ReferencedContainer="container:Polaris.xcodeproj"/>'
(share/'Polaris.xcscheme').write_text('''<?xml version="1.0" encoding="UTF-8"?>
<Scheme LastUpgradeVersion="1600" version="1.7">
 <BuildAction parallelizeBuildables="YES" buildImplicitDependencies="YES">
 <BuildActionEntries><BuildActionEntry buildForTesting="YES" buildForRunning="YES" buildForProfiling="YES" buildForArchiving="YES" buildForAnalyzing="YES">'''+ref+'''</BuildActionEntry></BuildActionEntries>
 </BuildAction>
 <TestAction buildConfiguration="Debug"/>
 <LaunchAction buildConfiguration="Debug" selectedDebuggerIdentifier="Xcode.DebuggerFoundation.Debugger.LLDB" selectedLauncherIdentifier="Xcode.DebuggerFoundation.Launcher.LLDB" launchStyle="0" useCustomWorkingDirectory="NO" ignoresPersistentStateOnLaunch="NO" debugDocumentVersioning="YES" debugServiceExtension="internal" allowLocationSimulation="NO">
 <BuildableProductRunnable runnableDebuggingMode="0">'''+ref+'''</BuildableProductRunnable>
 </LaunchAction>
 <ProfileAction buildConfiguration="Release"><BuildableProductRunnable runnableDebuggingMode="0">'''+ref+'''</BuildableProductRunnable></ProfileAction>
 <AnalyzeAction buildConfiguration="Debug"/>
 <ArchiveAction buildConfiguration="Release" revealArchiveInOrganizer="YES"/>
</Scheme>''','utf-8')
(D/'在iPhone上运行.txt').write_text("""北辰号 · 圣诞夜航    /    iPhone 原生工程

如仅有 Windows，可使用单独提供的 iPhone 离线单文件版。
本文件夹用于拥有 Mac 和 Xcode 的用户。工程仅使用系统框架，不用安装第三方依赖。
请使用自己的 Apple 开发团队签名，游戏本身可离线运行。

1   用 Mac 上的 Xcode 打开 Polaris.xcodeproj，连接自己的 iPhone（iOS 16 或更新）。
2   在工程的 Polaris 目标里选择 Signing & Capabilities，保留自动签名并选择自己的 Team。
    若标识已占用，请把 Bundle Identifier 改为自己的唯一标识。
3   顶部运行设备选择这台 iPhone，按 ⌘R。按系统提示允许开发者模式（如适用）。
4   安装后从主屏幕点「北辰号」。第一次点物品时会播放配乐。
    签名和描述文件的有效期取决于所选开发团队。

签名信息只需在自己的 Mac 上操作，不必向他人发送账户、密码或证书。
https://developer.apple.com/help/account/basics/about-your-developer-account
""",encoding='utf-8')
with zipfile.ZipFile('stage/Polaris-Xcode.zip','w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
 for f in sorted(D.rglob('*')):
  if f.is_file():z.write(f,f.relative_to(D.parent).as_posix())
with zipfile.ZipFile('stage/Polaris-Xcode.zip') as z:assert not z.testzip() and z.read('Polaris/index.html')==Path('stage/mobile.html').read_bytes()
print('Xcode project',len(entries),'references',len(list(D.rglob('*'))),'items')
