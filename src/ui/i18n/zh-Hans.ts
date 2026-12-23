/**
 * Distra 自有界面的简体中文文案。
 * 外部插件的名称、作者、描述和许可证等元数据不经过此表翻译。
 */
const translations = {
    "Plugins": "插件",
    "Plugin Library": "插件库",
    "Themes": "主题",
    "Theme Library": "主题库",
    "Icon Packs": "图标包",
    "App Icon": "应用图标",
    "Developer": "开发者",
};

export const t = (text: keyof typeof translations) => translations[text];

export const zh = {
    cancel: "取消",
    ok: "确定",
};

// Use stable IDs so plugin manifests and English search terms stay intact.
export const coreDescriptions: Record<string, string> = {
    "distra:better-code-blocks": "为代码块添加桌面版语法高亮和语言标题。可从消息菜单复制代码。",
    "distra:block-keywords": "自动折叠含指定关键词的消息。支持正则表达式和区分大小写。",
    "distra:clickable-roles": "轻点个人资料中的身份组或消息中的身份组提及，查看颜色、ID 和成员。轻点颜色或 ID 即可复制。",
    "distra:custom-folder-icons": "长按服务器文件夹并选择更改图标，即可用自定义图片替换服务器网格。",
    "distra:custom-timestamps": "自定义今天、昨天和更早消息的时间格式，支持相对时间、秒数和 24 小时制。",
    "distra:disable-call-idle": "当私信通话只剩你一人时，阻止 Discord 在 3 分钟后自动挂断。",
    "distra:distra-helper": "在 mmeta 的 Distra 帮助消息下显示插件卡片和快捷操作，并为 mmeta 提供发送这些消息的命令。",
    "distra:download-attachments": "长按消息可下载全部附件。图片和视频会存入“照片”，其他附件会存入“文件”。",
    "distra:expandable-badges": "显示所有个人资料徽章，或在原位展开 Discord 折叠的徽章列表。",
    "distra:fake-badges": "为自己添加模拟徽章。其他 Distra 用户在你的个人资料中会看到模拟标记。",
    "distra:fakenitro": "将 Freemoji、FreeStickers 和 Equicord 的 FakeNitro 发送的图片链接按表情或贴纸显示，轻点可查看详情。",
    "distra:font-loader": "使用 Google 字体或通过链接加载 .ttf 和 .otf 字体，分别调整正文、标题和代码的字号、字重与行距。",
    "distra:friendship-ranks": "在好友的个人资料上显示代表好友时长的徽章。",
    "distra:hide-chat-buttons": "隐藏聊天栏中的礼物、应用、语音消息和子区按钮，以及个人资料、私信和语音频道中的通话按钮。",
    "distra:hide-messages": "长按消息可在本机将其折叠为一行，轻点即可恢复显示。",
    "distra:last-active": "长按频道可跳转到你最近发送的消息。也可通过他人个人资料的更多菜单查找其最近发送的消息。",
    "distra:message-colors": "按实际颜色显示消息中的 #FF0042、rgb() 和 hsl() 等颜色代码，轻点即可复制。",
    "distra:message-logger": "用红色标记已删除的消息并将图片置灰，在已编辑的消息上方显示历史版本。记录保存在本机，重启后仍可查看。",
    "distra:pin-dms": "长按私信可将其置顶到私信列表上方，支持彩色分组和折叠。",
    "distra:platform-indicators": "在成员列表、私信和个人资料中显示在线设备类型，用颜色区分在线状态。",
    "distra:radial-status": "用头像周围的彩色圆环显示在线状态。",
    "distra:remote-commands": "通过自己的服务器添加斜杠命令，支持使用 Remote Commands 协议的后端。",
    "distra:role-color-everywhere": "在提及、成员列表分组、语音用户和回应列表中显示身份组颜色，也可按作者的身份组颜色显示消息。",
    "distra:show-badges-in-chat": "在消息作者的名字旁显示 Discord、Nitro 和 Global Badges 徽章。",
    "distra:timezones": "设置用户时区或从公开数据库获取时区，在个人资料和消息旁显示对方的当地时间。",
    "distra:voice-stats": "在通话中显示延迟，轻点可查看丢包率、编解码器、比特率、加密、服务器地区和各用户的统计信息。",
    "distra:volume-booster": "将用户和直播的音量上限从 200% 提高到 1000%。",
    "distra:who-reacted": "在每个表情回应中显示参与者的头像。",
    "distra:whos-typing": "在频道和私信列表中显示谁正在输入，并在输入框上方显示头像、身份组颜色和可点击的名字。",
};
