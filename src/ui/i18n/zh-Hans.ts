/**
 * Distra 自有界面的简体中文文案。
 * 仅用于显示，清单数据和插件标识符仍使用上游原文。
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

export const themeText: Record<string, { name: string; description?: string }> = {
    "library:distra-night": { name: "Distra 夜幕", description: "以深海军蓝为底色，点缀亮青色。" },
    "library:distra-daylight": { name: "Distra 日光", description: "温暖的纸张色调，搭配蓝绿色点缀。" },
    "library:ember": { name: "余烬", description: "暖炭灰配橙色光晕，支持浅色模式。" },
    "library:moss": { name: "青苔", description: "采用 Enmity 格式的森林绿配色。" },
    "library:catppuccin-mocha": { name: "Catppuccin 摩卡", description: "柔和明快的粉彩主题。" },
    "library:catppuccin-macchiato": { name: "Catppuccin 玛奇朵", description: "柔和明快的粉彩主题。" },
    "library:catppuccin-frappe": { name: "Catppuccin 冰沙", description: "柔和明快的粉彩主题。" },
    "library:catppuccin-latte": { name: "Catppuccin 拿铁", description: "柔和明快的粉彩主题。" },
    "library:pixel-city": { name: "像素城市", description: "像素城市动态背景。需要开启深色模式。" },
    "library:purple-mountains": { name: "紫色群山", description: "以紫色群山为背景的简约 Vendetta 主题。需要开启深色模式。" },
    "library:vulcan": { name: "火神", description: "小心烫！" },
    "library:glorious-sunset": { name: "绚丽日落", description: "基于 Gruvbox 的 Revenge 主题。" },
    "library:dreamy": { name: "梦境", description: "试着做点好看的东西 :3" },
    "library:gruv-yellow": { name: "Gruv 金黄", description: "Gruv 风格的黄色主题。" },
    "library:nord": { name: "Nord 北欧", description: "采用 Nord 调色板。" },
    "library:dracula": { name: "德古拉" },
    "library:tokyo-night": { name: "东京之夜" },
    "library:gruvbox-dark": { name: "Gruvbox 深色" },
    "library:lotus": { name: "莲花" },
    "library:mars": { name: "火星" },
    "library:mist": { name: "薄雾" },
};

// Display text only. IDs, manifests and English search terms stay intact.
export const pluginText: Record<string, { name: string; description: string }> = {
    "distra:better-code-blocks": {
        name: "代码块增强",
        description: "为代码块添加桌面版语法高亮和语言标题。可从消息菜单复制代码。",
    },
    "distra:block-keywords": {
        name: "屏蔽关键词",
        description: "自动折叠含指定关键词的消息。支持正则表达式和区分大小写。",
    },
    "distra:clickable-roles": {
        name: "可点击的身份组",
        description: "轻点个人资料中的身份组或消息中的身份组提及，查看颜色、ID 和成员。轻点颜色或 ID 即可复制。",
    },
    "distra:custom-folder-icons": {
        name: "自定义文件夹图标",
        description: "长按服务器文件夹并选择更改图标，即可用自定义图片替换服务器网格。",
    },
    "distra:custom-timestamps": {
        name: "自定义时间戳",
        description: "自定义今天、昨天和更早消息的时间格式，支持相对时间、秒数和 24 小时制。",
    },
    "distra:disable-call-idle": {
        name: "防止空闲挂断",
        description: "当私信通话只剩你一人时，阻止 Discord 在 3 分钟后自动挂断。",
    },
    "distra:distra-helper": {
        name: "Distra 助手",
        description: "在 mmeta 的 Distra 帮助消息下显示插件卡片和快捷操作，并为 mmeta 提供发送这些消息的命令。",
    },
    "distra:download-attachments": {
        name: "下载全部附件",
        description: "长按消息可下载全部附件。图片和视频会存入“照片”，其他附件会存入“文件”。",
    },
    "distra:expandable-badges": {
        name: "展开徽章",
        description: "显示所有个人资料徽章，或在原位展开 Discord 折叠的徽章列表。",
    },
    "distra:fake-badges": {
        name: "模拟徽章",
        description: "为自己添加模拟徽章。其他 Distra 用户在你的个人资料中会看到模拟标记。",
    },
    "distra:fakenitro": {
        name: "模拟 Nitro 表情与贴纸",
        description: "将 Freemoji、FreeStickers 和 Equicord 的 FakeNitro 发送的图片链接按表情或贴纸显示，轻点可查看详情。",
    },
    "distra:font-loader": {
        name: "字体加载器",
        description: "使用 Google 字体或通过链接加载 .ttf 和 .otf 字体，分别调整正文、标题和代码的字号、字重与行距。",
    },
    "distra:friendship-ranks": {
        name: "好友等级",
        description: "在好友的个人资料上显示代表好友时长的徽章。",
    },
    "distra:hide-chat-buttons": {
        name: "隐藏聊天按钮",
        description: "隐藏聊天栏中的礼物、应用、语音消息和子区按钮，以及个人资料、私信和语音频道中的通话按钮。",
    },
    "distra:hide-messages": {
        name: "隐藏消息",
        description: "长按消息可在本机将其折叠为一行，轻点即可恢复显示。",
    },
    "distra:last-active": {
        name: "查找最后一条消息",
        description: "长按频道可跳转到你最近发送的消息。也可通过他人个人资料的更多菜单查找其最近发送的消息。",
    },
    "distra:message-colors": {
        name: "消息颜色",
        description: "按实际颜色显示消息中的 #FF0042、rgb() 和 hsl() 等颜色代码，轻点即可复制。",
    },
    "distra:message-logger": {
        name: "消息日志",
        description: "用红色标记已删除的消息并将图片置灰，在已编辑的消息上方显示历史版本。记录保存在本机，重启后仍可查看。",
    },
    "distra:pin-dms": {
        name: "置顶私信",
        description: "长按私信可将其置顶到私信列表上方，支持彩色分组和折叠。",
    },
    "distra:platform-indicators": {
        name: "在线设备",
        description: "在成员列表、私信和个人资料中显示在线设备类型，用颜色区分在线状态。",
    },
    "distra:radial-status": {
        name: "环形状态",
        description: "用头像周围的彩色圆环显示在线状态。",
    },
    "distra:remote-commands": {
        name: "远程命令",
        description: "通过自己的服务器添加斜杠命令，支持使用 Remote Commands 协议的后端。",
    },
    "distra:role-color-everywhere": {
        name: "身份组颜色",
        description: "在提及、成员列表分组、语音用户和回应列表中显示身份组颜色，也可按作者的身份组颜色显示消息。",
    },
    "distra:show-badges-in-chat": {
        name: "聊天徽章",
        description: "在消息作者的名字旁显示 Discord、Nitro 和 Global Badges 徽章。",
    },
    "distra:timezones": {
        name: "用户时区",
        description: "设置用户时区或从公开数据库获取时区，在个人资料和消息旁显示对方的当地时间。",
    },
    "distra:voice-stats": {
        name: "语音统计",
        description: "在通话中显示延迟，轻点可查看丢包率、编解码器、比特率、加密、服务器地区和各用户的统计信息。",
    },
    "distra:volume-booster": {
        name: "音量增强",
        description: "将用户和直播的音量上限从 200% 提高到 1000%。",
    },
    "distra:who-reacted": {
        name: "回应者头像",
        description: "在每个表情回应中显示参与者的头像。",
    },
    "distra:whos-typing": {
        name: "谁正在输入",
        description: "在频道和私信列表中显示谁正在输入，并在输入框上方显示头像、身份组颜色和可点击的名字。",
    },
    "vendetta:vaiskiainen/christmascounter": {
        name: "🎄 圣诞节倒计时",
        description: "圣诞节倒计时，每天显示距离圣诞节的天数。",
    },
    "vendetta:kmmiio99o/moyai": {
        name: "🗿 摩艾石像",
        description: "🗿",
    },
    "vendetta:rico040/action-sheet-finder": {
        name: "操作面板查找器",
        description: "查看当前操作面板的标识符，移植自 Enmity。",
    },
    "vendetta:keitalith/addonlist": {
        name: "插件与主题列表",
        description: "添加用于展示插件和主题列表的命令。",
    },
    "vendetta:fres621/altmediapicker": {
        name: "媒体选择器",
        description: "发送附件时使用另一种媒体选择器。",
    },
    "vendetta:fres621/alwaystrust": {
        name: "信任所有链接",
        description: "关闭打开未受信任链接时的确认提示。",
    },
    "vendetta:vaiskiainen/animalcommands": {
        name: "动物图片命令",
        description: "添加多种动物图片命令。",
    },
    "vendetta:shipwr3ckd/anonymousfilenames": {
        name: "匿名文件名",
        description: "上传前随机生成文件名。",
    },
    "vendetta:tralwdwd/bettereval": {
        name: "脚本求值增强",
        description: "提供独立的 JavaScript 求值页面，便于使用 /eval。",
    },
    "vendetta:aliernfrog/bettercommandpopout": {
        name: "命令弹窗增强",
        description: "在命令弹窗中添加复制命令提及和 ID 的选项。",
    },
    "vendetta:apexteampl/nsfwbypass": {
        name: "成人频道提示设置",
        description: "调整成人频道的年龄提示。",
    },
    "vendetta:rico040/bf-eval": {
        name: "Brainfuck 求值",
        description: "添加 /bfeval 命令。",
    },
    "vendetta:otkusteyler/bypasspinprompt": {
        name: "跳过置顶确认",
        description: "使用置顶功能时省略确认提示，移植自 Equicord。",
    },
    "vendetta:shipwr3ckd/catbox.moe": {
        name: "上传到 catbox.moe",
        description: "将大于 10 MB 的文件上传到 catbox.moe。",
    },
    "enmity:byeoon/catgirlspluginv2": {
        name: "猫娘图片",
        description: "发送来自 nekos.life 的图片。ฅ•ω•ฅ",
    },
    "vendetta:nexpid/char-counter": {
        name: "字符计数器",
        description: "在聊天输入框上方显示字符数。",
    },
    "enmity:debianprogrammer/chataliases": {
        name: "聊天快捷短语",
        description: "为聊天内容设置快捷别名。",
    },
    "vendetta:kmmiio99o/chatboxavatar": {
        name: "聊天栏头像",
        description: "从聊天输入框快速查看自己的个人资料。",
    },
    "vendetta:nexpid/clean-urls": {
        name: "清理链接",
        description: "清理收发链接中的跟踪参数。",
    },
    "vendetta:aeongdesu/clientthemes": {
        name: "客户端主题",
        description: "应用启动后加载主题。",
    },
    "vendetta:cristiandis/clipboardgifsend": {
        name: "复制 GIF",
        description: "将选中的 GIF 复制到剪贴板。",
    },
    "vendetta:nexpid/cloud-sync": {
        name: "云同步",
        description: "将插件、主题和字体同步到云端。",
    },
    "vendetta:kmmiio99o/commands": {
        name: "实用命令",
        description: "提供修复过的命令，包括 facts、petpet 等。",
    },
    "vendetta:shipwr3ckd/copybios": {
        name: "复制个人简介",
        description: "复制个人简介文字。",
    },
    "vendetta:shipwr3ckd/customvoicemessages": {
        name: "自定义语音消息",
        description: "将任意音频作为语音消息发送。",
    },
    "vendetta:awesomegamergame/dashless": {
        name: "隐藏频道名连字符",
        description: "将文字频道名称中的连字符显示为空格。",
    },
    "vendetta:redstonekasi/devkitplus": {
        name: "开发工具增强",
        description: "提供多种开发工具。",
    },
    "vendetta:rico040/dislate": {
        name: "消息翻译",
        description: "将文本翻译为指定语言。",
    },
    "enmity:byeoon/emotesplus": {
        name: "表情管理增强",
        description: "增强移动端的表情管理功能。",
    },
    "vendetta:shipwr3ckd/fakeprofilethemesandeffects": {
        name: "模拟资料主题与特效",
        description: "通过“关于我”中的隐藏字符保存个人资料主题配色和特效 ID。",
    },
    "vendetta:theunrealzaka/favouriteanything": {
        name: "收藏任意图片和视频",
        description: "在媒体查看器中添加收藏按钮，可收藏任意图片或视频。",
    },
    "vendetta:fres621/filecontentpreview": {
        name: "文件内容预览",
        description: "在应用内预览文本文件内容。",
    },
    "vendetta:martinz64/filesizeonpicker": {
        name: "选择文件时显示大小",
        description: "在媒体选择器中显示文件大小。",
    },
    "vendetta:dziurwa14/freecons": {
        name: "更多应用图标",
        description: "提供更多免费应用图标。",
    },
    "vendetta:rico040/freemoji": {
        name: "自由发送表情",
        description: "支持发送 Nitro 表情。",
    },
    "vendetta:aliernfrog/freestickers": {
        name: "自由发送贴纸",
        description: "支持发送贴纸。",
    },
    "vendetta:kmmiio99o/geasturesplus": {
        name: "手势增强",
        description: "双击消息进行回复或编辑，三击删除消息。",
    },
    "enmity:icrazeios/getpfp": {
        name: "获取用户头像",
        description: "通过斜杠命令获取用户头像。",
    },
    "enmity:hauntii/getthatrory": {
        name: "获取 Rory 图片",
        description: "获取可爱的 Rory 图片。",
    },
    "vendetta:bwlok/gifcategories": {
        name: "GIF 分类",
        description: "创建和管理自定义 GIF 分类。",
    },
    "vendetta:otkusteyler/gifroulette": {
        name: "随机 GIF",
        description: "随机发送一张 GIF。",
    },
    "vendetta:wolfplugs/globalbadges": {
        name: "全局徽章",
        description: "在自己或其他用户的个人资料中显示其他客户端的徽章。",
    },
    "vendetta:fshinz/guildlurk": {
        name: "服务器潜水",
        description: "调整加入服务器时在成员列表中的显示方式。",
    },
    "vendetta:lioncat6/hidden-channels": {
        name: "隐藏频道",
        description: "基于 cloudburst 的原版隐藏频道脚本改写。",
    },
    "vendetta:shipwr3ckd/hideblockedandignoredmessages": {
        name: "隐藏屏蔽与忽略提示",
        description: "隐藏聊天中关于已屏蔽或忽略消息的提示，以及对这些消息的回复。",
    },
    "vendetta:il1ll/hypesquadswitcher": {
        name: "切换 HypeSquad 徽章",
        description: "添加、更改或移除 HypeSquad 徽章。",
    },
    "vendetta:fshinz/infocommands": {
        name: "信息查询命令",
        description: "通过命令查询用户、服务器和邀请信息。",
    },
    "vendetta:tralwdwd/jumptotop": {
        name: "跳到首条消息",
        description: "添加跳转到聊天中第一条消息的按钮。",
    },
    "vendetta:nexpid/kiryu-facecam": {
        name: "桐生一马陪伴输入",
        description: "输入时显示陪伴你的桐生一马。",
    },
    "vendetta:il1ll/keywordtracker": {
        name: "关键词提醒",
        description: "追踪关键词，在消息中出现时收到提醒。",
    },
    "vendetta:otkusteyler/konochan-randomizer-": {
        name: "KonoChan 随机图片",
        description: "从 KonoChan 随机选取图片。",
    },
    "vendetta:bwlok/letitsnow": {
        name: "飘雪效果",
        description: "在屏幕上显示飘雪效果。",
    },
    "vendetta:rico040/login-sound": {
        name: "登录音效",
        description: "登录时播放 Discord 提示音。",
    },
    "vendetta:nexpid/message-preview": {
        name: "发送前预览",
        description: "添加发送前预览消息的按钮。",
    },
    "vendetta:nexpid/monet-theme": {
        name: "莫奈主题",
        description: "生成 Material You 风格的主题。",
    },
    "vendetta:apexteampl/morealts": {
        name: "多账号管理",
        description: "管理多个 Discord 账号并使用内置账号切换器。",
    },
    "vendetta:amsryq/moreconfirm": {
        name: "操作二次确认",
        description: "执行不可撤销的操作前请求确认。",
    },
    "vendetta:kmmiio99o/multi-scrobbler": {
        name: "音乐播放记录",
        description: "在个人资料中展示 Last.fm、Libre.fm 或 ListenBrainz 的音乐状态，并提供详细控制台日志。",
    },
    "vendetta:carince/mutenewguilds": {
        name: "新服务器自动静音",
        description: "自动静音新加入的服务器，移植自 Vencord。",
    },
    "vendetta:nexpid/nexxutils": {
        name: "Nexx 工具集",
        description: "Nexx 的实用工具集。",
    },
    "vendetta:redstonekasi/no-embed-copy": {
        name: "禁止复制嵌入内容",
        description: "关闭点击嵌入内容时的自动复制功能。",
    },
    "vendetta:redstonekasi/no-typing": {
        name: "隐藏输入状态",
        description: "向其他人隐藏你的输入状态。",
    },
    "vendetta:amsryq/noautoreplymention": {
        name: "回复时取消自动提及",
        description: "回复时默认关闭自动提及。",
    },
    "vendetta:meqativ/nobandwidthkick": {
        name: "防止单人通话挂断",
        description: "防止独自在私信语音通话中时被自动断开，移植自 Enmity。",
    },
    "vendetta:martinz64/nocompression": {
        name: "原文件上传",
        description: "上传文件时关闭 Discord 的压缩功能。",
    },
    "vendetta:amsryq/noidle": {
        name: "保持在线",
        description: "Discord 在后台运行时保持在线状态。",
    },
    "vendetta:fshinz/nomentioncount": {
        name: "隐藏提及计数",
        description: "隐藏指定频道和服务器的提及计数。",
    },
    "vendetta:shipwr3ckd/nsfw-blur": {
        name: "模糊成人内容",
        description: "在成人频道中模糊图片预览并停用嵌入媒体。",
    },
    "vendetta:furretar/override-user-avatars": {
        name: "自定义用户头像",
        description: "为任意用户设置本地显示的自定义头像。",
    },
    "vendetta:mineogo/piratifier": {
        name: "海盗口吻",
        description: "将消息改写为海盗口吻，默认使用 monkeyness.com 服务，支持本地处理和 /piratify 命令。",
    },
    "vendetta:nexpid/plugin-embeds": {
        name: "插件链接卡片",
        description: "在聊天中发送插件链接时显示插件信息卡片。",
    },
    "vendetta:apexteampl/readall": {
        name: "全部标为已读",
        description: "在服务器栏中一键将全部服务器和私信通知标为已读。",
    },
    "vendetta:otkusteyler/revokeuserbanner": {
        name: "隐藏用户横幅",
        description: "隐藏用户横幅。",
    },
    "vendetta:janisslsm/reviewdb": {
        name: "用户评价",
        description: "在用户个人资料中查看和发布评价。",
    },
    "vendetta:shipwr3ckd/richpresence": {
        name: "丰富状态",
        description: "为个人资料设置 Discord 丰富状态。",
    },
    "vendetta:tralwdwd/searchactionsheet": {
        name: "搜索结果操作菜单",
        description: "长按搜索结果可打开操作面板。",
    },
    "enmity:m4fn3/secretmessage": {
        name: "私密消息",
        description: "发送只有好友能读懂的私密消息。",
    },
    "vendetta:kmmiio99o/serverdrawer": {
        name: "服务器抽屉",
        description: "在底栏上方显示服务器抽屉，隐藏任务栏和原服务器栏，提供私信入口、可选的服务器名称和设置页。",
    },
    "vendetta:shipwr3ckd/silentmessages": {
        name: "静默消息",
        description: "静默发送消息，接收方不会收到通知。",
    },
    "vendetta:snipermaster226/silentdeletee": {
        name: "静默删除",
        description: "提供静默删除消息的选项。",
    },
    "vendetta:il1ll/silentleave": {
        name: "静默退出群聊",
        description: "在退出确认框中添加静默退出群聊的按钮，并提供 /leave silent 命令。",
    },
    "vendetta:aeongdesu/slowmodeextended": {
        name: "扩展慢速模式",
        description: "扩展慢速模式的可选时长。",
    },
    "vendetta:nexpid/song-spotlight": {
        name: "歌曲展示",
        description: "在个人资料上展示歌曲。",
    },
    "vendetta:nrwh1/spotifyfix": {
        name: "Spotify 播放修复",
        description: "阻止 Discord 在通话时暂停 Spotify 播放。",
    },
    "vendetta:fres621/spotifypreview": {
        name: "Spotify 试听",
        description: "轻点 Spotify 链接可试听 30 秒歌曲片段。",
    },
    "vendetta:nexpid/tenor-gif-fix": {
        name: "Tenor GIF 修复",
        description: "将 Tenor 链接下载或分享为 GIF 格式。",
    },
    "vendetta:meqativ/gettoken": {
        name: "令牌工具",
        description: "添加 /token 命令。",
    },
    "enmity:hauntii/unfurl": {
        name: "缩短与展开链接",
        description: "缩短或展开网址。",
    },
    "vendetta:nexpid/use-system-emoji": {
        name: "使用系统表情",
        description: "使用系统表情显示消息中的 Twemoji。",
    },
    "vendetta:rico040/userbg": {
        name: "自定义资料背景",
        description: "查看 UserBG 自定义个人资料背景的申请说明。",
    },
    "vendetta:nexpid/userpfp": {
        name: "自定义头像服务",
        description: "查看 UserPFP 自定义头像的使用说明。",
    },
    "vendetta:meqativ/uwuify": {
        name: "UwU 语气转换",
        description: "以过滤器或 /uwuify 命令将文字转换为 UwU 风格。",
    },
    "vendetta:fshinz/validuser": {
        name: "修复用户提及",
        description: "修复无法解析的用户提及，使 @unknown-user 等提及恢复为可点击形式。",
    },
    "vendetta:bwlok/viewraw": {
        name: "查看原始数据",
        description: "查看消息的原始数据。",
    },
    "https://raw.githubusercontent.com/PalmDevs/revenge-plugins-builds/main/better-calls/": {
        name: "通话增强",
        description: "添加静默通话、拨打前确认等选项。",
    },
    "https://raw.githubusercontent.com/PalmDevs/revenge-plugins-builds/main/better-chat-buttons/": {
        name: "聊天按钮增强",
        description: "自定义聊天按钮，可选择隐藏或始终展开。",
    },
    "https://lvwmwm.github.io/vendettian-plugins/BringBackTenor/": {
        name: "恢复 Tenor 搜索",
        description: "恢复 Tenor 的 GIF 搜索功能。",
    },
    "https://raw.githubusercontent.com/PalmDevs/revenge-plugins-builds/main/force-timestamp-locale/": {
        name: "指定时间戳语言",
        description: "指定时间戳的显示语言。",
    },
    "https://maisymoe.github.io/strife/NoTrack/": {
        name: "关闭跟踪",
        description: "关闭 Discord 的跟踪功能。",
    },
    "https://vd-plugins.github.io/proxy/cynosphere.github.io/VendettaPlugins/Pastelize/": {
        name: "柔和用户名配色",
        description: "根据用户 ID 为未着色的名字分配柔和的颜色。",
    },
    "https://lvwmwm.github.io/vendettian-plugins/permissionviewer/": {
        name: "权限查看器",
        description: "查看用户或频道权限，以及服务器身份组。",
    },
    "https://purple-eyez.github.io/RevengePlugins/QuickDelete/": {
        name: "快速删除",
        description: "删除消息或嵌入内容时省略确认提示。",
    },
    "https://purple-eyez.github.io/RevengePlugins/Realmoji/": {
        name: "原生表情显示",
        description: "在本机将 Freemoji 链接显示为原生表情。",
    },
    "https://rksv.kmmiio99o.dev/ServerDrawer/": {
        name: "服务器抽屉",
        description: "在底栏上方显示服务器抽屉，方便管理服务器。",
    },
    "https://vd-plugins.github.io/proxy/cynosphere.github.io/VendettaPlugins/ShowImageLinks/": {
        name: "显示图片链接",
        description: "当消息中只有一张外链图片时，显示图片链接。",
    },
    "https://vd-plugins.github.io/proxy/cynosphere.github.io/VendettaPlugins/ShowTag/": {
        name: "显示用户标签",
        description: "在消息标题中显示用户编号，有昵称时显示完整 Discord 标签。",
    },
    "https://vd-plugins.github.io/proxy/kbd0t.github.io/vendetta-plugins/shutupClyde/": {
        name: "隐藏 Clyde 消息",
        description: "隐藏所有来自 Clyde 的消息。",
    },
    "https://lvwmwm.github.io/vendettian-plugins/streamquality/": {
        name: "直播画质",
        description: "调整直播画质选项。",
    },
    "https://purple-eyez.github.io/RevengePlugins/TextReplace/": {
        name: "文本替换",
        description: "按规则替换文本。",
    },
    "https://purple-eyez.github.io/RevengePlugins/GTAVICountdown/": {
        name: "🇺🇸 GTA VI 倒计时",
        description: "显示距离《GTA VI》发售的倒计时。",
    },
};

// Match the exact warning so new upstream advisories always reach the user.
export const pluginWarnings: Record<string, string> = {
    "- The plugin WON'T work if you use DND mode on your phone.\n- The plugin might stop working if you use any type of message loggers.": "手机处于勿扰模式时此插件无法工作。与消息记录类插件同时使用时也可能失效。",
    "Basically all plugins that send messages using slash commands are broken in 294+ (ephemeral messages still work)\n\nUse the Commands plugin instead.": "Discord 294 及以上版本中，大多数通过斜杠命令发消息的插件已失效，仅自己可见的临时消息仍然可用。可改用 Commands 插件。",
    "Prevents sending files in slash commands.": "会导致斜杠命令无法发送文件。",
    "The UK bypass (age verification) doesn’t work anymore (NSFW channel content doesn’t load)\n\nUse a vpn to a country with some freedom": "英国地区的年龄验证限制仍然生效，成人频道内容无法加载。",
    "Direct sending doesn’t work, you’ll need to enable either 'Copy link to clipboard' or 'Insert into the message'.": "直接发送功能已失效，需启用“复制链接到剪贴板”或“插入消息”。",
    "Uses nexpid's hosted service (dc.cloudsync.nexpid.xyz): you sign in with Discord, and your plugin and theme lists are stored there. The server is open source (nexpid/CloudSync); a custom host can be set in the plugin's settings.": "默认使用 nexpid 托管的 dc.cloudsync.nexpid.xyz 服务。使用 Discord 登录后，插件和主题列表会保存在该服务器。服务端开源（nexpid/CloudSync），可在插件设置中指定自己的服务器。",
    "Only works on mobile, it'll be shown as a file on PC.": "仅在移动端有效，在电脑上会显示为文件。",
    "Causes a crash when editing profile.": "编辑个人资料时会导致应用崩溃。",
    "Opening a preview in a thread may not work if you previously opened one in a channel. You'll need to restart the app.": "在频道中打开过预览后，可能无法在子区中预览文件。请重启应用。",
    "If it doesn’t work after restarting the app, force stop & clear cache (might not work on first try)": "如果重启后仍未生效，请强制关闭应用并清除缓存，可能需要重试。",
    "May cause crashes when sending a message.": "发送消息时可能导致应用崩溃。",
    "Will not work if the server is in a folder.": "服务器位于文件夹中时无效。",
    "Server reviews crash.": "查看服务器评价会导致应用崩溃。",
    "- RPC buttons don't show up to client side on discord mobile.\n\n- Activity type=4(custom) doesn't work as discord handles it differently and not like other activity types. So don't use it.": "移动端无法看到自己的 RPC 按钮。Discord 对自定义活动（类型 4）采用不同的处理方式，当前不支持此类型。",
    "can't scroll inside scrollviews": "滚动视图内无法滚动。",
    "Spotify activity no longer shows up on your profile.": "个人资料将不再显示 Spotify 活动。",
    "⚠️ Causes a crash when opening bot DMs": "⚠️ 打开与机器人的私信时会导致应用崩溃。",
};
