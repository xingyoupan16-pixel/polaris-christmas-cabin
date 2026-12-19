// Polaris. Native iOS shell. Its only page, textures and recording are in the app.
#if defined(POLARIS_CROSS)
#import "PublicInterfaces.h"
#else
#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>
#endif

@interface Cabin : UIViewController <WKScriptMessageHandler,WKNavigationDelegate>
@property(nonatomic,strong) WKWebView *flight;
- (void)setActive:(BOOL)active;
@end

@implementation Cabin
- (void)viewDidLoad {
    [super viewDidLoad];
    self.view.backgroundColor = [UIColor colorWithRed:.035 green:.087 blue:.124 alpha:1.0];
    WKWebViewConfiguration *settings = [WKWebViewConfiguration new];
    settings.allowsInlineMediaPlayback = YES;
    settings.mediaTypesRequiringUserActionForPlayback = WKAudiovisualMediaTypeNone;
    settings.applicationNameForUserAgent = @"PolarisPhone/4";
    [settings.userContentController addScriptMessageHandler:self name:@"photo"];
    self.flight = [[WKWebView alloc] initWithFrame:self.view.bounds configuration:settings];
    self.flight.navigationDelegate = self;
    self.flight.opaque = NO;
    self.flight.backgroundColor = self.view.backgroundColor;
    self.flight.autoresizingMask = UIViewAutoresizingFlexibleWidth|UIViewAutoresizingFlexibleHeight;
    self.flight.scrollView.scrollEnabled = NO;
    self.flight.scrollView.bounces = NO;
    self.flight.scrollView.contentInsetAdjustmentBehavior = UIScrollViewContentInsetAdjustmentNever;
    [self.view addSubview:self.flight];
    NSURL *game = [[NSBundle mainBundle] URLForResource:@"index" withExtension:@"html"];
    if (game) [self.flight loadFileURL:game allowingReadAccessToURL:game];
}
- (void)setActive:(BOOL)active {
    [self.flight evaluateJavaScript:active ? @"window.dispatchEvent(new Event('polaris-show'))" :
                                            @"window.dispatchEvent(new Event('polaris-hide'))" completionHandler:nil];
}
- (void)webView:(WKWebView *)view decidePolicyForNavigationAction:(WKNavigationAction *)action
 decisionHandler:(void (^)(WKNavigationActionPolicy))decide {
    NSURL *url=action.request.URL;
    decide(url.isFileURL ? WKNavigationActionPolicyAllow : WKNavigationActionPolicyCancel);
}
- (BOOL)prefersStatusBarHidden { return YES; }
- (BOOL)prefersHomeIndicatorAutoHidden { return YES; }
- (BOOL)shouldAutorotate { return YES; }
- (UIInterfaceOrientationMask)supportedInterfaceOrientations { return UIInterfaceOrientationMaskLandscape; }
- (void)userContentController:(WKUserContentController *)controller didReceiveScriptMessage:(WKScriptMessage *)message {
    if (!message.frameInfo.isMainFrame || ![message.name isEqualToString:@"photo"] ||
        ![message.body isKindOfClass:[NSString class]] || self.presentedViewController!=nil) return;
    NSString *prefix=@"data:image/jpeg;base64,";
    NSString *value=(NSString *)message.body;
    if (![value hasPrefix:prefix] || value.length>14000000) return;
    NSData *d=[[NSData alloc] initWithBase64EncodedString:[value substringFromIndex:prefix.length] options:0];
    UIImage *image=d?[UIImage imageWithData:d]:nil;
    if (!image) return;
    UIActivityViewController *share=[[UIActivityViewController alloc] initWithActivityItems:@[image] applicationActivities:nil];
    share.popoverPresentationController.sourceView=self.view;
    CGRect b=self.view.bounds;
    CGRect spot={{b.size.width*.5,b.size.height*.65},{1,1}};
    share.popoverPresentationController.sourceRect=spot;
    [self presentViewController:share animated:YES completion:nil];
}
@end

@interface OrbitScene : UIResponder <UIWindowSceneDelegate>
@property(nonatomic,strong) UIWindow *window;
@property(nonatomic,strong) Cabin *controller;
@end
@implementation OrbitScene
- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)opts {
    if (![scene isKindOfClass:[UIWindowScene class]]) return;
    self.window=[[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
    self.controller=[Cabin new];
    self.window.rootViewController=self.controller;
    [self.window makeKeyAndVisible];
}
- (void)sceneWillResignActive:(UIScene *)scene { [self.controller setActive:NO]; }
- (void)sceneDidEnterBackground:(UIScene *)scene { [self.controller setActive:NO]; }
- (void)sceneDidBecomeActive:(UIScene *)scene { [self.controller setActive:YES]; }
- (void)sceneDidDisconnect:(UIScene *)scene {
    [self.controller.flight.configuration.userContentController removeScriptMessageHandlerForName:@"photo"];
    self.controller=nil;
    self.window=nil;
}
@end

@interface NorthStarApp : UIResponder <UIApplicationDelegate>
@end
@implementation NorthStarApp
- (BOOL)application:(UIApplication *)app didFinishLaunchingWithOptions:(NSDictionary *)options {
    [app setIdleTimerDisabled:YES];return YES;
}
@end

int main(int argc, char *argv[]) {
   @autoreleasepool { return UIApplicationMain(argc,argv,nil,NSStringFromClass([NorthStarApp class])); }
}
