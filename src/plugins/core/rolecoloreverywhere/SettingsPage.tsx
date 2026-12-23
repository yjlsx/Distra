import { ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { prompt } from "@/ui/alerts";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";
import { showToast } from "@/ui/toasts";

import { type RoleColorSettings, settings } from "./settings";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

type Toggle = { [K in keyof RoleColorSettings]: RoleColorSettings[K] extends boolean ? K : never }[keyof RoleColorSettings];

async function editSaturation() {
    const value = await prompt({ title: "消息着色", message: "作者身份组颜色在消息文字中的占比，范围为 0–100。", defaultValue: String(settings.messageSaturation), confirmText: "保存" });
    if (value === null) return;
    const number = Number(value.trim());
    if (Number.isFinite(number) && number >= 0 && number <= 100) settings.messageSaturation = Math.round(number);
    else showToast("请输入 0 到 100 之间的数字", findAssetId("ic_warning_24px"));
}

export default function SettingsPage() {
    useProxy(settings);
    const Switch = ({ label, subLabel, field, icon }: { label: string; subLabel?: string; field: Toggle; icon: string }) => (
        <TableSwitchRow label={label} subLabel={subLabel} icon={<Icon name={icon} />} value={settings[field]} onValueChange={(value: boolean) => void (settings[field] = value)} />
    );

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="显示身份组颜色的位置">
                    <Switch label="聊天中的提及" subLabel="@mentions of people take the color of their top role" field="chatMentions" icon="AtIcon" />
                    <Switch label="成员列表的身份组标题" field="memberList" icon="FriendsIcon" />
                    <Switch label="语音频道用户" subLabel="频道列表中语音频道下的用户名" field="voiceUsers" icon="VoiceNormalIcon" />
                    <Switch label="回应列表" subLabel="显示回应者名单时的用户名" field="reactorsList" icon="ReactionIcon" />
                </TableRowGroup>
                <TableRowGroup title="消息">
                    <Switch label="为消息着色" subLabel="将作者的身份组颜色融入消息文字" field="colorChatMessages" icon="PaintPaletteIcon" />
                    <TableRow
                        label="着色强度"
                        icon={<Icon name="SettingsIcon" />}
                        disabled={!settings.colorChatMessages}
                        trailing={<TableRowTrailingText text={`${settings.messageSaturation}%`} />}
                        onPress={editSaturation}
                    />
                </TableRowGroup>
                <Text variant="text-xs/medium" color="text-muted" style={{ textAlign: "center" }}>
                    Discord 已为消息作者、回复作者和成员列表中的名字着色。更改在消息和列表刷新时生效。
                </Text>
            </Stack>
        </ScrollView>
    );
}
