// Minimal declarations for the public Objective-C APIs called by Cabin.m.
// Xcode builds use Apple's headers directly; this file is only for the cross build.
typedef _Bool BOOL;
#define nil ((id)0)
#define YES ((BOOL)1)
#define NO ((BOOL)0)
typedef unsigned long NSUInteger;
typedef long NSInteger;
typedef double CGFloat;
typedef struct CGPoint {CGFloat x,y;} CGPoint;
typedef struct CGSize {CGFloat width,height;} CGSize;
typedef struct CGRect {CGPoint origin;CGSize size;} CGRect;
typedef NSUInteger UIInterfaceOrientationMask;
typedef NSInteger WKNavigationActionPolicy;
enum { UIViewAutoresizingFlexibleWidth=2,UIViewAutoresizingFlexibleHeight=16,UIInterfaceOrientationMaskLandscape=24,
 UIScrollViewContentInsetAdjustmentNever=2,WKAudiovisualMediaTypeNone=0,WKNavigationActionPolicyAllow=1,WKNavigationActionPolicyCancel=0 };
@class NSString,NSDictionary,NSError,UIViewController,UIWindowScene,WKWebView,WKWebViewConfiguration,WKScriptMessage;
@protocol UIApplicationDelegate @end
@protocol UIWindowSceneDelegate @end
@protocol WKNavigationDelegate @end
@protocol WKScriptMessageHandler @end
__attribute__((objc_root_class))
@interface NSObject
+ (Class)class; + (instancetype)new; + (instancetype)alloc; -(BOOL)isKindOfClass:(Class)cls;
@end
@interface NSString:NSObject
@property(readonly) NSUInteger length;
- (BOOL)hasPrefix:(NSString *)s;
- (NSString *)substringFromIndex:(NSUInteger)n;
- (BOOL)isEqualToString:(NSString *)s;
@end
@interface NSArray:NSObject
+ (instancetype)arrayWithObjects:(const id [])objects count:(NSUInteger)count;
@end
@interface NSData:NSObject
- (instancetype)initWithBase64EncodedString:(NSString *)s options:(NSUInteger)opts;
@end
@interface NSURL:NSObject
@property(readonly,getter=isFileURL) BOOL fileURL;
@end
@interface NSURLRequest:NSObject
@property(readonly) NSURL *URL;
@end
@interface NSBundle:NSObject
+ (NSBundle *)mainBundle;
- (NSURL *)URLForResource:(NSString *)name withExtension:(NSString *)ext;
@end
@interface UIResponder:NSObject @end
@interface UIApplication:UIResponder
-(void)setIdleTimerDisabled:(BOOL)disable;
@end
@interface UIScene:UIResponder @end
@interface UIWindowScene:UIScene @end
@class UISceneSession,UISceneConnectionOptions;
@interface UIColor:NSObject
+ (UIColor *)colorWithRed:(CGFloat)r green:(CGFloat)g blue:(CGFloat)b alpha:(CGFloat)a;
@end
@interface UIView:UIResponder
@property(nonatomic,strong) UIColor *backgroundColor;
@property(nonatomic) BOOL opaque;
@property(nonatomic) CGRect bounds;
@property(nonatomic) NSUInteger autoresizingMask;
- (void)addSubview:(UIView *)view;
@end
@interface UIScrollView:UIView
@property(nonatomic) BOOL scrollEnabled,bounces;
@property(nonatomic) NSInteger contentInsetAdjustmentBehavior;
@end
@interface UIWindow:UIView
- (instancetype)initWithWindowScene:(UIWindowScene *)scene;
@property(nonatomic,strong) UIViewController *rootViewController;
- (void)makeKeyAndVisible;
@end
@interface UIPopoverPresentationController:NSObject
@property(nonatomic,strong) UIView *sourceView;
@property(nonatomic) CGRect sourceRect;
@end
@interface UIViewController:UIResponder
@property(nonatomic,strong) UIView *view;
@property(readonly) UIPopoverPresentationController *popoverPresentationController;
@property(readonly) UIViewController *presentedViewController;
- (void)viewDidLoad;
- (void)presentViewController:(UIViewController *)v animated:(BOOL)b completion:(void (^)(void))cb;
@end
@interface UIActivityViewController:UIViewController
- (instancetype)initWithActivityItems:(NSArray *)a applicationActivities:(NSArray *)b;
@end
@interface UIImage:NSObject
+ (UIImage *)imageWithData:(NSData *)data;
@end
@interface WKUserContentController:NSObject
- (void)addScriptMessageHandler:(id<WKScriptMessageHandler>)obj name:(NSString *)name;
- (void)removeScriptMessageHandlerForName:(NSString *)name;
@end
@interface WKWebViewConfiguration:NSObject
@property(nonatomic) BOOL allowsInlineMediaPlayback;
@property(nonatomic) NSUInteger mediaTypesRequiringUserActionForPlayback;
@property(nonatomic,copy) NSString *applicationNameForUserAgent;
@property(nonatomic,strong) WKUserContentController *userContentController;
@end
@interface WKWebView:UIView
@property(readonly) WKWebViewConfiguration *configuration;
@property(readonly) UIScrollView *scrollView;
@property(nonatomic,weak) id<WKNavigationDelegate> navigationDelegate;
- (instancetype)initWithFrame:(CGRect)rect configuration:(WKWebViewConfiguration *)settings;
- (id)loadFileURL:(NSURL *)target allowingReadAccessToURL:(NSURL *)readOnly;
- (void)evaluateJavaScript:(NSString *)script completionHandler:(void (^)(id result,NSError *err))cb;
@end
@interface WKNavigationAction:NSObject
@property(readonly) NSURLRequest *request;
@end
@interface WKFrameInfo:NSObject
@property(readonly,getter=isMainFrame) BOOL mainFrame;
@end
@interface WKScriptMessage:NSObject
@property(readonly) WKFrameInfo *frameInfo;
@property(readonly) NSString *name;
@property(readonly) id body;
@end
extern NSString *NSStringFromClass(Class cls);
extern int UIApplicationMain(int argc,char **argv,NSString *principal,NSString *delegate);
