import { Alert, ScrollView, View } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import {
    type BaseTheme,
    type InstalledTheme,
    installFromText,
    installFromUrl,
    removeTheme,
    selectTheme,
    setBase,
    setHideBackground,
    themeInfo,
    themeState,
    updateThemes,
} from "@/lib/themes";
import { errorToString, isHttpUrl } from "@/lib/utils";
import { clipboard, NavigationNative } from "@/metro/common";
import { confirm, prompt } from "@/ui/alerts";
import { themeText } from "@/ui/i18n/zh-Hans";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";
import { openPage } from "@/ui/settings";
import { showToast } from "@/ui/toasts";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;
const Check = () => <TableRow.Icon source={findAssetId("CheckmarkLargeIcon")} />;

export const BASE_LABELS: Record<"auto" | BaseTheme, string> = {
    auto: "跟随 Discord",
    dark: "灰烬",
    darker: "深色",
    midnight: "曜石",
    light: "浅色",
};

const FORMAT_LABELS = { vendetta: "Vendetta", bunny: "Bunny", enmity: "Enmity" };

export function Swatches({ colors }: { colors: string[] }) {
    return (
        <View style={{ flexDirection: "row", gap: 3 }}>
            {colors.slice(0, 4).map((color, i) => (
                <View key={i} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: color, borderWidth: 1, borderColor: "#80808060" }} />
            ))}
        </View>
    );
}

export function describe(info: ReturnType<typeof themeInfo>) {
    if (!info) return "无法读取主题";
    const authors = info.authors.map(author => author.name).join(", ");
    const modes = { both: "深色和浅色", dark: "深色", light: "浅色" }[info.modes];
    return [authors && `作者：${authors}`, `${FORMAT_LABELS[info.format]} · ${modes}`].filter(Boolean).join(" · ");
}

function run(action: () => unknown, success?: string) {
    try {
        action();
        if (success) showToast(success);
    } catch (e) {
        Alert.alert("主题错误", errorToString(e));
    }
}

function chooseBase() {
    Alert.alert("基础主题", "主题没有设置颜色的部分会使用基础主题。只有深色配色的主题在曜石模式下也会使用这些颜色。", [
        ...(Object.keys(BASE_LABELS) as (keyof typeof BASE_LABELS)[]).map(base => ({
            text: `${BASE_LABELS[base]}${themeState.base === base ? " ✓" : ""}`,
            onPress: () => run(() => setBase(base)),
        })),
        { text: "取消", style: "cancel" as const },
    ]);
}

async function installLink() {
    const url = await prompt({ title: "安装主题", message: "主题 .json 文件的链接", confirmText: "安装" });
    if (!url) return;
    if (!isHttpUrl(url.trim())) return Alert.alert("安装主题", "这看起来不是有效的链接。");
    try {
        const theme = await installFromUrl(url);
        if (await confirm({ title: `已安装 ${themeInfo(theme)?.name ?? "主题"}`, message: "现在应用吗？", confirmText: "应用" })) run(() => selectTheme(theme.id));
    } catch (e) {
        Alert.alert("主题安装失败", errorToString(e));
    }
}

async function installClipboard() {
    const text = await clipboard.getString();
    if (!text?.trim()) return Alert.alert("粘贴主题", "剪贴板为空。");
    if (isHttpUrl(text.trim())) {
        try {
            const theme = await installFromUrl(text);
            return run(() => selectTheme(theme.id), `已应用 ${themeInfo(theme)?.name ?? "主题"}`);
        } catch (e) {
            return Alert.alert("主题安装失败", errorToString(e));
        }
    }
    try {
        const theme = installFromText(text);
        run(() => selectTheme(theme.id), `已应用 ${themeInfo(theme)?.name ?? "主题"}`);
    } catch (e) {
        Alert.alert("主题安装失败", errorToString(e));
    }
}

function displayInfo(theme: InstalledTheme) {
    const info = themeInfo(theme);
    return info && { ...info, ...themeText[theme.id] };
}

function themeActions(theme: InstalledTheme) {
    const info = displayInfo(theme);
    Alert.alert(info?.name ?? theme.id, [describe(info), info?.description].filter(Boolean).join("\n\n"), [
        ...(theme.url ? [{ text: "复制链接", onPress: () => { clipboard.setString(theme.url!); showToast("已复制"); } }] : []),
        { text: "复制主题文件", onPress: () => { clipboard.setString(JSON.stringify(theme.manifest, null, 2)); showToast("已复制"); } },
        {
            text: "移除",
            style: "destructive" as const,
            onPress: async () => {
                if (await confirm({ title: `移除 ${info?.name ?? "主题"}？`, confirmText: "移除", destructive: true })) run(() => removeTheme(theme.id));
            },
        },
        { text: "取消", style: "cancel" as const },
    ]);
}

export default function Themes() {
    useProxy(themeState);
    const navigation = NavigationNative.useNavigation();
    const installed = Object.values(themeState.installed).sort((a, b) => (themeInfo(a)?.name ?? "").localeCompare(themeInfo(b)?.name ?? ""));

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="主题">
                    <TableRow
                        label="Discord 默认"
                        subLabel="不使用主题"
                        icon={<Icon name="PaintPaletteIcon" />}
                        trailing={themeState.selected === null ? <Check /> : undefined}
                        onPress={() => run(() => selectTheme(null))}
                    />
                    {installed.map(theme => {
                        const info = displayInfo(theme);
                        const selected = themeState.selected === theme.id;
                        return (
                            <TableRow
                                key={theme.id}
                                label={info?.name ?? theme.id}
                                subLabel={describe(info)}
                                icon={info ? <Swatches colors={info.swatches} /> : <Icon name="WarningIcon" />}
                                trailing={selected ? <Check /> : undefined}
                                onPress={() => info && run(() => selectTheme(selected ? null : theme.id))}
                                onLongPress={() => themeActions(theme)}
                            />
                        );
                    })}
                </TableRowGroup>

                <TableRowGroup title="添加主题">
                    <TableRow
                        label="主题库"
                        subLabel="Distra 内置的主题"
                        icon={<Icon name="GridSquareIcon" />}
                        arrow
                        onPress={() => import("./ThemeLibrary").then(({ default: Library }) => openPage("主题库", Library, navigation))}
                    />
                    <TableRow label="从链接安装" icon={<Icon name="LinkIcon" />} onPress={installLink} />
                    <TableRow label="从剪贴板粘贴" subLabel="主题链接或主题文件" icon={<Icon name="ClipboardListIcon" />} onPress={installClipboard} />
                </TableRowGroup>

                <TableRowGroup title="选项">
                    <TableRow
                        label="基础主题"
                        subLabel="主题的回退配色"
                        icon={<Icon name="SettingsIcon" />}
                        trailing={<TableRowTrailingText text={BASE_LABELS[themeState.base]} />}
                        onPress={chooseBase}
                    />
                    <TableSwitchRow
                        label="隐藏主题背景"
                        subLabel="即使主题包含图片，也保持聊天背景纯色"
                        icon={<Icon name="ImageIcon" />}
                        value={themeState.hideBackground}
                        onValueChange={(value: boolean) => run(() => setHideBackground(value))}
                    />
                    <TableRow
                        label="更新主题"
                        subLabel="重新下载从链接安装的主题"
                        icon={<Icon name="DownloadIcon" />}
                        onPress={async () => {
                            const failed = await updateThemes();
                            showToast(failed ? `${failed} 个主题更新失败` : "主题已更新");
                        }}
                    />
                </TableRowGroup>

                <Text variant="text-sm/medium" color="text-muted">
                    Distra 支持读取 Vendetta、Bunny 和 Enmity 主题文件。长按主题查看更多选项。主题只会改变本设备上的 Discord 外观，不会修改 Discord 的外观设置。
                </Text>
            </Stack>
        </ScrollView>
    );
}
