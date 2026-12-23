# 简体中文界面分支

`feature/zh-Hans` 提供中文设置界面、Distra 自有插件的中文简介、启动提示和原生日志界面。第三方插件的名称、作者、描述、许可证和来源地址沿用上游资料。

## 在 GitHub 构建和使用

1. 在复刻仓库打开 [Actions → Build](https://github.com/yjlsx/Distra/actions/workflows/build.yml)，点击 **Run workflow**，选择 `feature/zh-Hans` 分支，IPA 地址留空。
2. 构建成功后，在运行页面的 **Artifacts** 下载 `distra-tweak`。解压后的 `dist/Distra.dylib` 用于 LiveContainer 或 IPA 注入。越狱安装包位于 `tweak/packages/`。
3. 用新的动态库替换旧版，完全退出后再打开 Discord。在设置中找到 **Distra → 插件库**，并在 **Distra → 信息** 核对中文版提交号。

中文版默认加载内嵌脚本，加载器将修改后的偏好写入 `Documents/Distra/loader.zh-Hans.json`。首次启动沿用原配置中的安全模式等偏好，单独关闭自定义脚本和上游 OTA。手动开启这两项后，外部脚本可能切回英文。更新中文界面时请重新构建并替换动态库。

## 从上游同步

```sh
git switch feature/zh-Hans
git fetch upstream main
git merge upstream/main
git push origin feature/zh-Hans
```

如果上游改动了 `src/ui` 页面，保留本分支的简体中文文案并解决冲突。

## 构建 JavaScript

```sh
pnpm install --frozen-lockfile
pnpm --dir builtin-plugins install --frozen-lockfile
pnpm run typecheck
pnpm run build:release
pnpm run test
```

构建会生成 `dist/distra.js`，同时更新 `tweak/Sources/Generated/EmbeddedBundle.c`。在 iOS 设备上调试时可以运行 `pnpm serve`，然后在 Distra 的开发者页面启用“从自定义 URL 加载”，填入电脑局域网地址下的 `/distra.js`。

## 构建动态库

如需本地编译，可在装有 Theos 和 iOS SDK 的 macOS 上运行 `pnpm run tweak` 或 `pnpm run tweak:rootless`。
