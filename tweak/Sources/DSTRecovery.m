// Native alert shown when the boot guard changed how Distra started, so
// people know why their plugins are missing and how to get them back. Native
// because in the worst case Distra's JS isn't running at all.

#import "Distra.h"

static UIViewController *DSTTopViewController(void) {
    UIWindow *window;
    for (UIScene *scene in UIApplication.sharedApplication.connectedScenes) {
        if (![scene isKindOfClass:UIWindowScene.class] || scene.activationState != UISceneActivationStateForegroundActive) continue;
        for (UIWindow *candidate in ((UIWindowScene *)scene).windows) {
            if (candidate.isKeyWindow) window = candidate;
        }
    }
    UIViewController *controller = window.rootViewController;
    while (controller.presentedViewController) controller = controller.presentedViewController;
    return controller;
}

static void DSTPresentWhenReady(UIAlertController *alert, NSInteger attemptsLeft) {
    UIViewController *top = DSTTopViewController();
    if (top) {
        [top presentViewController:alert animated:YES completion:nil];
    } else if (attemptsLeft > 0) {
        dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(1 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
            DSTPresentWhenReady(alert, attemptsLeft - 1);
        });
    }
}

void DSTShowRecoveryAlertIfNeeded(void) {
    DSTBootGuard *guard = DSTBootGuard.shared;
    if (![guard.safeModeReason isEqualToString:@"crash-loop"]) return;

    BOOL disabled = guard.mode == DSTBootModeDisabled;
    NSString *title = disabled ? @"未加载 Distra" : @"Distra 已进入安全模式";
    NSString *message = disabled
        ? [NSString stringWithFormat:@"Discord 已连续 %ld 次启动失败，本次已跳过 Distra。下次启动时将重新加载 Distra。", (long)guard.failedBoots]
        : [NSString stringWithFormat:@"Discord 已连续 %ld 次启动失败，本次已跳过插件和图标包。请在“设置 > 插件”中尝试停用近期安装或更新的插件。", (long)guard.failedBoots];

    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(3 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
        UIAlertController *alert = [UIAlertController alertControllerWithTitle:title message:message preferredStyle:UIAlertControllerStyleAlert];
        [alert addAction:[UIAlertAction actionWithTitle:@"确定" style:UIAlertActionStyleDefault handler:nil]];
        DSTPresentWhenReady(alert, 10);
    });
}
