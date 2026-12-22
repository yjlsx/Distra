# 简体中文界面分支

`feature/zh-Hans` 只修改 Distra 自有的 JavaScript/TypeScript 界面文案。第三方插件的名称、作者、描述、许可证和来源地址保持上游原值，便于核对来源和同步更新。

## 从上游同步

```sh
git fetch upstream
git rebase upstream/main
```

如果上游改动了 `src/ui` 页面，保留本分支的简体中文文案并解决冲突。

## 构建 JavaScript

```sh
pnpm install --ignore-scripts
pnpm run typecheck
pnpm run test
pnpm run build:js -- --release
```

构建会生成 `dist/distra.js`，同时更新 `tweak/Sources/Generated/EmbeddedBundle.c`。在 iOS 设备上调试时可以运行 `pnpm serve`，然后在 Distra 的开发者页面启用“从自定义 URL 加载”，填入电脑局域网地址下的 `/distra.js`。

## 构建动态库

`pnpm run tweak:rootless` 或 `pnpm run tweak` 需要 macOS、Theos 和对应的 iOS SDK。Windows 环境可以完成源码检查和 JavaScript bundle 构建，不能直接生成可安装的 Mach-O `.dylib`。
