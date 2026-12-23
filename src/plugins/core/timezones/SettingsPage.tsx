import { useEffect, useReducer } from "react";
import { ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { url } from "@/metro/common";
import { prompt } from "@/ui/alerts";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";
import { showToast } from "@/ui/toasts";

import { databaseInfo, databaseSite, loadDatabase, onDatabaseChanged, refreshDatabase } from "./database";
import { DEFAULT_DATABASE, settings, type TimezoneSettings } from "./settings";
import { openZonePicker } from "./sheets";
import { systemZone, timeIn } from "./time";
import { displayName } from "./zonesStore";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

const HOUR_CYCLES: Array<{ value: TimezoneSettings["hourCycle"]; label: string }> = [
    { value: "auto", label: "自动" },
    { value: "12", label: "12 小时制" },
    { value: "24", label: "24 小时制" },
];

type Toggle = "showInProfile" | "showInMessages" | "showOwn" | "showZoneName" | "useDatabase" | "preferDatabase";

const when = (time?: number) => time ? new Date(time).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "never";

async function addById() {
    const id = await prompt({ title: "添加用户", message: "输入用户 ID（启用开发者模式后，在个人资料的“…”菜单中选择“复制用户 ID”）", confirmText: "下一步" });
    const trimmed = id?.trim();
    if (!trimmed) return;
    if (!/^\d{15,21}$/.test(trimmed)) return showToast("用户 ID 无效");
    openZonePicker(trimmed);
}

async function editDatabaseUrl() {
    const value = await prompt({ title: "数据库服务器", message: `默认：${DEFAULT_DATABASE}`, defaultValue: settings.databaseUrl, confirmText: "保存" });
    if (value === null) return;
    const trimmed = value.trim() || DEFAULT_DATABASE;
    if (!/^https?:\/\//.test(trimmed)) return showToast("URL 无效");
    settings.databaseUrl = trimmed;
    void refreshDatabase();
}

export default function SettingsPage() {
    useProxy(settings);
    const [, rerender] = useReducer(n => n + 1, 0);
    useEffect(() => onDatabaseChanged(rerender), []);

    const Switch = ({ label, subLabel, field, icon }: { label: string; subLabel?: string; field: Toggle; icon: string }) => (
        <TableSwitchRow label={label} subLabel={subLabel} icon={<Icon name={icon} />} value={settings[field]} onValueChange={(value: boolean) => {
            settings[field] = value;
            if (field === "useDatabase" && value) void loadDatabase();
        }} />
    );

    const device = systemZone();
    const people = Object.entries(settings.zones)
        .map(([userId, zone]) => ({ userId, zone, name: displayName(userId) }))
        .sort((a, b) => a.name.localeCompare(b.name));
    const database = databaseInfo();
    const cycle = HOUR_CYCLES.find(entry => entry.value === settings.hourCycle) ?? HOUR_CYCLES[0];

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="显示">
                    <Switch label="个人资料" subLabel="在名字下方显示当地时间" field="showInProfile" icon="UserIcon" />
                    <Switch label="消息时间戳旁" subLabel="发送消息时对方的当地时间" field="showInMessages" icon="ChatIcon" />
                    <Switch label="自己的时间" field="showOwn" icon="UserCircleIcon" />
                    <Switch label="时区名称" subLabel="EDT, GMT+1, ..." field="showZoneName" icon="GlobeEarthIcon" />
                    <TableRow
                        label="时间格式"
                        icon={<Icon name="ClockIcon" />}
                        trailing={<TableRowTrailingText text={cycle.label} />}
                        onPress={() => void (settings.hourCycle = HOUR_CYCLES[(HOUR_CYCLES.indexOf(cycle) + 1) % HOUR_CYCLES.length].value)}
                    />
                </TableRowGroup>

                <TableRowGroup title={`用户（${people.length}）`}>
                    {people.map(person => (
                        <TableRow
                            key={person.userId}
                            label={person.name}
                            subLabel={`${person.zone} · ${timeIn(person.zone)}`}
                            icon={<Icon name="UserIcon" />}
                            arrow
                            onPress={() => openZonePicker(person.userId)}
                        />
                    ))}
                    <TableRow label="通过用户 ID 添加" icon={<Icon name="PlusSmallIcon" />} onPress={addById} />
                </TableRowGroup>

                <TableRowGroup title="时区数据库">
                    <Switch label="使用时区数据库" subLabel="获取用户通过 Equicord 或 Vencord 的 Timezones 插件保存的时区" field="useDatabase" icon="GlobeEarthIcon" />
                    {settings.useDatabase ? (
                        <>
                            <Switch label="优先使用数据库" subLabel="数据库时区优先于手动设置" field="preferDatabase" icon="ArrowsUpDownIcon" />
                            <TableRow
                                label={database.loading ? "正在刷新……" : "刷新"}
                                subLabel={`${database.count.toLocaleString()} 位用户 · 更新于 ${when(database.fetchedAt)}`}
                                icon={<Icon name="RetryIcon" />}
                                disabled={database.loading}
                                onPress={async () => {
                                    if (!await refreshDatabase()) showToast("无法连接时区数据库");
                                }}
                            />
                            <TableRow label="服务器" subLabel={settings.databaseUrl} icon={<Icon name="LinkIcon" />} onPress={editDatabaseUrl} />
                            <TableRow
                                label="在网站上保存你的时区"
                                subLabel="打开网站并使用 Discord 登录"
                                icon={<Icon name="LinkExternalSmallIcon" />}
                                arrow
                                onPress={() => url.openURL(databaseSite())}
                            />
                        </>
                    ) : null}
                </TableRowGroup>

                <Text variant="text-sm/medium" color="text-muted">
                    你的时区：{device}（{timeIn(device)}）。在对方个人资料的“…”菜单中设置时区，或轻点资料中的时间进行修改。重新打开聊天即可刷新消息时间戳。
                </Text>
            </Stack>
        </ScrollView>
    );
}
