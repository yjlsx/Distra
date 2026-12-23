import { useEffect, useState } from "react";
import { ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { NavigationNative } from "@/metro/common";
import { confirm, prompt } from "@/ui/alerts";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";
import { openPage } from "@/ui/settings";
import { showToast } from "@/ui/toasts";

import * as db from "./db";
import LogViewer from "./LogViewer";
import { settings } from "./settings";
import { reset } from "./state";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

function formatBytes(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value);

async function editNumber(title: string, current: number, apply: (value: number) => void) {
    const value = await prompt({ title, defaultValue: String(current), confirmText: "保存" });
    const number = Number(value);
    if (value !== null && Number.isFinite(number) && number > 0) apply(Math.floor(number));
}

async function editColor(title: string, current: string, apply: (value: string) => void) {
    const value = await prompt({ title, message: "十六进制颜色，例如 #F23F43", defaultValue: current, confirmText: "保存" });
    if (value === null) return;
    if (isHex(value.trim())) apply(value.trim().toUpperCase());
    else showToast("请输入 #RRGGBB 格式的颜色", findAssetId("ic_warning_24px"));
}

async function editIdList(title: string, list: string[]) {
    const value = await prompt({ title, message: "多个 ID 用英文逗号或空格分隔", defaultValue: list.join(", "), confirmText: "保存" });
    if (value === null) return;
    list.splice(0, list.length, ...value.split(/[\s,]+/).filter(id => /^\d{15,25}$/.test(id)));
}

export default function LoggerSettingsPage() {
    useProxy(settings);
    const navigation = NavigationNative.useNavigation();
    const [stats, setStats] = useState<Awaited<ReturnType<typeof db.stats>> | null>(null);
    const loadStats = () => void db.stats().then(setStats).catch(() => setStats(null));
    useEffect(loadStats, []);

    const Switch = ({ label, subLabel, field, icon }: { label: string; subLabel?: string; field: keyof typeof settings; icon: string }) => (
        <TableSwitchRow
            label={label}
            subLabel={subLabel}
            icon={<Icon name={icon} />}
            value={settings[field] as boolean}
            onValueChange={(value: boolean) => void ((settings as any)[field] = value)}
        />
    );

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="日志">
                    <TableRow label="查看日志" subLabel="搜索已删除和已编辑的消息" icon={<Icon name="FileIcon" />} arrow onPress={() => openPage("消息日志", LogViewer, navigation)} />
                    <TableRow
                        label="存储空间"
                        icon={<Icon name="DownloadIcon" />}
                        trailing={<TableRowTrailingText text={stats ? `已删除 ${stats.deleted} 条 · 已编辑 ${stats.edited} 条 · ${formatBytes(stats.bytes)}` : "…"} />}
                    />
                    <TableRow
                        label="清空所有日志"
                        icon={<Icon name="TrashIcon" />}
                        variant="danger"
                        onPress={async () => {
                            if (!await confirm({ title: "清空所有日志？", message: "将移除保存在本机的已删除消息和编辑历史。", confirmText: "清空", destructive: true })) return;
                            await db.clearAll();
                            reset();
                            loadStats();
                            showToast("日志已清空", findAssetId("CheckmarkLargeIcon"));
                        }}
                    />
                </TableRowGroup>

                <TableRowGroup title="记录内容">
                    <Switch label="已删除的消息" field="logDeletes" icon="TrashIcon" />
                    <Switch label="编辑历史" field="logEdits" icon="PencilIcon" />
                    <Switch label="保存已删除消息中的图片" subLabel="在本机保留灰度缩略图" field="saveImages" icon="ImageIcon" />
                </TableRowGroup>

                <TableRowGroup title="忽略">
                    <Switch label="机器人" field="ignoreBots" icon="ic_badge_staff" />
                    <Switch label="我自己的消息" field="ignoreSelf" icon="UserIcon" />
                    <Switch label="PluralKit 代理删除" subLabel="忽略 PluralKit 用代理消息替换的原始消息" field="ignorePluralKit" icon="ShieldIcon" />
                    <TableRow label="用户" subLabel={`已忽略 ${settings.ignoredUsers.length} 位`} icon={<Icon name="FriendsIcon" />} arrow onPress={() => editIdList("忽略的用户", settings.ignoredUsers)} />
                    <TableRow label="频道" subLabel={`已忽略 ${settings.ignoredChannels.length} 个`} icon={<Icon name="TextIcon" />} arrow onPress={() => editIdList("忽略的频道", settings.ignoredChannels)} />
                    <TableRow label="服务器" subLabel={`已忽略 ${settings.ignoredGuilds.length} 个`} icon={<Icon name="ServerIcon" />} arrow onPress={() => editIdList("忽略的服务器", settings.ignoredGuilds)} />
                </TableRowGroup>

                <TableRowGroup title="外观">
                    <Switch label="显示删除时间" field="showDeleteTime" icon="ClockIcon" />
                    <Switch label="高亮已删除的消息" field="highlightDeleted" icon="PaintPaletteIcon" />
                    <TableRow label="已删除文本颜色" icon={<Icon name="PaintPaletteIcon" />} trailing={<TableRowTrailingText text={settings.deletedTextColor} />} onPress={() => editColor("已删除文本颜色", settings.deletedTextColor, v => settings.deletedTextColor = v)} />
                    <TableRow label="高亮颜色" icon={<Icon name="PaintPaletteIcon" />} trailing={<TableRowTrailingText text={settings.highlightColor} />} onPress={() => editColor("高亮颜色", settings.highlightColor, v => settings.highlightColor = v)} />
                    <TableRow label="编辑历史颜色" icon={<Icon name="PaintPaletteIcon" />} trailing={<TableRowTrailingText text={settings.editedTextColor} />} onPress={() => editColor("编辑历史颜色", settings.editedTextColor, v => settings.editedTextColor = v)} />
                </TableRowGroup>

                <TableRowGroup title="保留规则">
                    <TableRow label="日志保留时长" icon={<Icon name="ClockIcon" />} trailing={<TableRowTrailingText text={`${settings.retentionDays} 天`} />} onPress={() => editNumber("日志保留天数", settings.retentionDays, v => settings.retentionDays = v)} />
                    <TableRow label="最多记录的消息数" icon={<Icon name="FileIcon" />} trailing={<TableRowTrailingText text={String(settings.maxMessages)} />} onPress={() => editNumber("最多记录的消息数", settings.maxMessages, v => settings.maxMessages = v)} />
                </TableRowGroup>

                <Text variant="text-xs/medium" color="text-muted" style={{ textAlign: "center" }}>
                    日志仅保存在本机。颜色设置在消息重绘时生效，保留规则在下次启动时生效。
                </Text>
            </Stack>
        </ScrollView>
    );
}
