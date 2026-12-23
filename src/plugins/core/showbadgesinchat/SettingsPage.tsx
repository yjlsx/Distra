import { Image, ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { Stack, TableRadioGroup, TableRadioRow, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";

import { type BadgeGroup, type Placement, settings, state } from "./settings";

const GROUP_INFO: Record<BadgeGroup, { label: string; subLabel: string; icon: string }> = {
    global: {
        label: "Global Badges",
        subLabel: "来自其他客户端模组的徽章（Vencord、Equicord、Bunny 等），需启用 Global Badges 插件。",
        icon: "https://cdn.discordapp.com/emojis/1026533070955872337.png",
    },
    fake: {
        label: "模拟徽章",
        subLabel: "用户通过 Distra 的“模拟徽章”自行添加的徽章。需启用该插件并打开过对方的个人资料。",
        icon: "https://cdn.discordapp.com/badge-icons/5e74e9b61934fc1f67c65515d1f7e60d.png",
    },
    discord: {
        label: "Discord 徽章",
        subLabel: "HypeSquad、早期支持者、漏洞猎人等。打开对方的个人资料后可显示全部徽章。",
        icon: "https://cdn.discordapp.com/badge-icons/bf01d1073931f921909045f3a39fd264.png",
    },
    nitro: {
        label: "Nitro",
        subLabel: "仅在打开过对方的个人资料后可用",
        icon: "https://cdn.discordapp.com/badge-icons/2ba85e8026a8614b640c2837bcdfe21b.png",
    },
};

const LIMITS = [3, 5, 10, 0];

function moveUp(group: BadgeGroup) {
    const order = [...settings.order];
    const index = order.indexOf(group);
    if (index <= 0) return;
    [order[index - 1], order[index]] = [order[index], order[index - 1]];
    settings.order = order;
}

export default function SettingsPage() {
    useProxy(settings);

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="徽章">
                    {settings.order.map(group => (
                        <TableSwitchRow
                            key={group}
                            label={GROUP_INFO[group].label}
                            subLabel={GROUP_INFO[group].subLabel}
                            icon={<Image source={{ uri: GROUP_INFO[group].icon }} style={{ width: 20, height: 20 }} />}
                            value={settings.show[group]}
                            onValueChange={(value: boolean) => void (settings.show = { ...settings.show, [group]: value })}
                        />
                    ))}
                </TableRowGroup>
                <TableRowGroup title="顺序（轻点上移）">
                    {settings.order.map((group, index) => (
                        <TableRow
                            key={group}
                            label={`${index + 1}. ${GROUP_INFO[group].label}`}
                            icon={<TableRow.Icon source={findAssetId("ArrowsUpDownIcon")} />}
                            disabled={index === 0}
                            onPress={() => moveUp(group)}
                        />
                    ))}
                </TableRowGroup>
                <TableRowGroup title="数量">
                    <TableRow
                        label="每条消息的徽章上限"
                        subLabel="轻点更改。有些用户拥有十几个 Global Badges 徽章。"
                        icon={<TableRow.Icon source={findAssetId("ic_badge_staff")} />}
                        trailing={<TableRowTrailingText text={settings.limit > 0 ? String(settings.limit) : "全部"} />}
                        onPress={() => void (settings.limit = LIMITS[(LIMITS.indexOf(settings.limit) + 1) % LIMITS.length])}
                    />
                </TableRowGroup>
                <TableRadioGroup title="显示位置" value={settings.placement} onChange={(value: Placement) => void (settings.placement = value)}>
                    <TableRadioRow
                        label="名字和时间旁"
                        subLabel={state.nativeHeader
                            ? "放在时间戳后，放不下时换到第二行"
                            : "需要更新 Distra 加载器，当前在消息上方单独显示一行"}
                        value="header"
                    />
                    <TableRadioRow label="消息上方" subLabel="在消息正文上方单独显示一行" value="text" />
                    <TableRadioRow label="身份组图标位置" subLabel="作者没有身份组图标时，在该位置显示第一个徽章，其余放在名字和时间旁" value="name" />
                </TableRadioGroup>
                <Text variant="text-xs/medium" color="text-muted" style={{ textAlign: "center" }}>
                    轻点聊天中的徽章可查看名称。启用后请重新打开聊天，更改在消息刷新时生效。
                </Text>
            </Stack>
        </ScrollView>
    );
}
