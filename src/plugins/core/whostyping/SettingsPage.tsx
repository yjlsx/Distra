import { ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";

import { type IndicatorMode, settings, type WhosTypingSettings } from "./settings";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

type Flag = { [K in keyof WhosTypingSettings]: WhosTypingSettings[K] extends boolean ? K : never }[keyof WhosTypingSettings];

const MODES: Array<{ value: IndicatorMode; label: string }> = [
    { value: "both", label: "头像和圆点" },
    { value: "dots", label: "动态圆点" },
    { value: "avatars", label: "头像" },
];

export default function SettingsPage() {
    useProxy(settings);
    const Switch = ({ label, subLabel, field, icon }: { label: string; subLabel?: string; field: Flag; icon: string }) => (
        <TableSwitchRow label={label} subLabel={subLabel} icon={<Icon name={icon} />} value={settings[field]} onValueChange={(value: boolean) => void (settings[field] = value)} />
    );
    const mode = MODES.find(m => m.value === settings.indicatorMode) ?? MODES[0];

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="输入提示">
                    <Switch label="服务器频道" subLabel="在服务器的频道列表中显示标记" field="serverChannels" icon="ChannelListIcon" />
                    <Switch label="私信" subLabel="在最后一条消息的位置显示谁正在输入" field="dmList" icon="ChatIcon" />
                    <TableRow
                        label="提示样式"
                        icon={<Icon name="ChatDotsIcon" />}
                        trailing={<TableRowTrailingText text={mode.label} />}
                        onPress={() => void (settings.indicatorMode = MODES[(MODES.indexOf(mode) + 1) % MODES.length].value)}
                    />
                    <Switch label="包含当前频道" field="includeCurrentChannel" icon="EyeIcon" />
                    <Switch label="包含已静音的频道" field="includeMutedChannels" icon="BellSlashIcon" />
                    <Switch label="包含已忽略的用户" field="includeIgnoredUsers" icon="EyeSlashIcon" />
                    <Switch label="包含已屏蔽的用户" field="includeBlockedUsers" icon="DenyIcon" />
                </TableRowGroup>

                <TableRowGroup title="输入框上方的提示行">
                    <Switch label="显示头像" field="showAvatars" icon="UserIcon" />
                    <Switch label="身份组颜色" subLabel="用身份组颜色显示名字" field="showRoleColors" icon="PaintPaletteIcon" />
                    <Switch label="轻点名字打开个人资料" field="tappableNames" icon="FriendsIcon" />
                    <Switch label="显示多人输入详情" subLabel={'多人输入时显示“A、B 和其他 3 人正在输入……”'} field="alternativeFormatting" icon="TextIcon" />
                </TableRowGroup>

                <Text variant="text-xs/medium" color="text-muted" style={{ textAlign: "center" }}>
                    更改会在列表刷新或下次有人开始输入时生效。
                </Text>
            </Stack>
        </ScrollView>
    );
}
