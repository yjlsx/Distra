import { ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { Stack, TableRow, TableRowGroup, TableSwitchRow, Text } from "@/ui/components";

import { settings } from "./settings";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

export default function SettingsPage() {
    useProxy(settings);
    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="打开身份组详情的方式">
                    <TableSwitchRow
                        label="个人资料中的身份组"
                        subLabel="轻点成员个人资料中的身份组"
                        icon={<Icon name="UserIcon" />}
                        value={settings.profileRoles}
                        onValueChange={(value: boolean) => void (settings.profileRoles = value)}
                    />
                    <TableSwitchRow
                        label="身份组提及"
                        subLabel="轻点聊天中的 @身份组。关闭后将打开 Discord 的成员列表。"
                        icon={<Icon name="AtIcon" />}
                        value={settings.roleMentions}
                        onValueChange={(value: boolean) => void (settings.roleMentions = value)}
                    />
                </TableRowGroup>
                <Text variant="text-sm/medium" color="text-muted">
                    详情页显示身份组颜色、ID 和已加载的成员，在线成员排在前面。轻点颜色或 ID 即可复制。选择“查看全部成员”可向 Discord 请求完整列表。
                </Text>
            </Stack>
        </ScrollView>
    );
}
