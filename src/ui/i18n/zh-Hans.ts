/**
 * Distra 自有界面的简体中文文案。
 * 外部插件的名称、作者、描述和许可证等元数据不经过此表翻译。
 */
const translations: Record<string, string> = {
    "Plugins": "插件",
    "Plugin Library": "插件库",
    "Themes": "主题",
    "Theme Library": "主题库",
    "Icon Packs": "图标包",
    "App Icon": "应用图标",
    "Developer": "开发者",
    "Safe mode": "安全模式",
    "Cancel": "取消",
    "OK": "确定",
    "Reload": "重新加载",
    "Install": "安装",
    "Apply": "应用",
    "Remove": "移除",
    "Copied": "已复制",
    "Enabled": "已启用",
    "Disabled": "已停用",
    "Yes": "是",
    "No": "否",
};

export const t = (text: string) => translations[text] ?? text;

export const zh = {
    cancel: "取消",
    ok: "确定",
    reload: "重新加载",
    install: "安装",
    apply: "应用",
    remove: "移除",
    copied: "已复制",
};
