"""iOS app metadata shared by Xcode and the optional cross build."""
names=['UIInterfaceOrientationLandscapeRight','UIInterfaceOrientationLandscapeLeft']
icons={'CFBundlePrimaryIcon':{'CFBundleIconFiles':['AppIcon60x60'],'UIPrerenderedIcon':True}}
info={
 'CFBundleDevelopmentRegion':'zh_CN','CFBundleDisplayName':'北辰号','CFBundleExecutable':'Polaris',
 'CFBundleIdentifier':'app.polaris.christmasflight','CFBundleInfoDictionaryVersion':'6.0',
 'CFBundleName':'Polaris','CFBundlePackageType':'APPL','CFBundleShortVersionString':'4.0','CFBundleVersion':'400',
 'CFBundleIcons':icons,'CFBundleSupportedPlatforms':['iPhoneOS'],'LSRequiresIPhoneOS':True,'MinimumOSVersion':'16.0',
 'UIDeviceFamily':[1],'UIRequiredDeviceCapabilities':['arm64'],'UILaunchScreen':{},'UIUserInterfaceStyle':'Dark',
 'UISupportedInterfaceOrientations':names,'UIStatusBarHidden':True,'UIRequiresFullScreen':True,
 'NSPhotoLibraryAddUsageDescription':'仅在你选择保存时，把船舱照片存入相册。',
 'UIApplicationSceneManifest':{'UIApplicationSupportsMultipleScenes':False,
 'UISceneConfigurations':{'UIWindowSceneSessionRoleApplication':[{'UISceneConfigurationName':'Orbit','UISceneDelegateClassName':'OrbitScene','UISceneClassName':'UIWindowScene'}]}}}
