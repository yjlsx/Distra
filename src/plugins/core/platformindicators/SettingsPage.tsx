import { ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { prompt } from "@/ui/alerts";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";
import { showToast } from "@/ui/toasts";

import { settings } from "./settings";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

const STATUS_LABELS = { online: "在线", idle: "空闲", dnd: "请勿打扰", streaming: "直播中", offline: "离线" } as const;

async function editColor(status: keyof typeof STATUS_LABELS) {
    const value = await prompt({ title: `${STATUS_LABELS[status]}颜色`, message: "十六进制颜色，例如 #23A55A", defaultValue: settings.colors[status], confirmText: "保存" });
    if (value === null) return;
    if (/^#[0-9a-f]{6}$/i.test(value.trim())) settings.colors = { ...settings.colors, [status]: value.trim().toUpperCase() };
    else showToast("请输入 #RRGGBB 格式的颜色", findAssetId("ic_warning_24px"));
}

export default function SettingsPage() {
    useProxy(settings);
    const Switch = ({ label, field, icon }: { label: string; field: "memberList" | "dmList" | "dmHeader" | "profile" | "showSinglePlatform"; icon: string }) => (
        <TableSwitchRow label={label} icon={<Icon name={icon} />} value={settings[field]} onValueChange={(value: boolean) => void (settings[field] = value)} />
    );

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="显示位置">
                    <Switch label="成员和好友列表" field="memberList" icon="FriendsIcon" />
                    <Switch label="私信列表" field="dmList" icon="ChatIcon" />
                    <Switch label="私信标题栏" field="dmHeader" icon="ChatIcon" />
                    <Switch label="个人资料" field="profile" icon="UserIcon" />
                    <Switch label="仅一台设备在线时也显示" field="showSinglePlatform" icon="MobilePhoneIcon" />
                </TableRowGroup>
                <TableRowGroup title="颜色">
                    {(Object.keys(STATUS_LABELS) as Array<keyof typeof STATUS_LABELS>).map(status => (
                        <TableRow
                            key={status}
                            label={STATUS_LABELS[status]}
                            icon={<Icon name="PaintPaletteIcon" />}
                            trailing={<TableRowTrailingText text={settings.colors[status]} />}
                            onPress={() => editColor(status)}
                        />
                    ))}
                </TableRowGroup>
                <Text variant="text-xs/medium" color="text-muted" style={{ textAlign: "center" }}>
                    更改会在列表和个人资料刷新时生效。
                </Text>
            </Stack>
        </ScrollView>
    );
}
