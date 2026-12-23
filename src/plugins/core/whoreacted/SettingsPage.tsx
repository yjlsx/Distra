import { ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { prompt } from "@/ui/alerts";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";

import { nativeStatus, settings } from "./settings";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

async function editNumber(title: string, current: number, min: number, max: number, apply: (value: number) => void) {
    const value = await prompt({ title, message: `${min} 到 ${max}`, defaultValue: String(current), confirmText: "保存" });
    const number = Math.floor(Number(value));
    if (value !== null && Number.isFinite(number)) apply(Math.min(max, Math.max(min, number)));
}

export default function SettingsPage() {
    useProxy(settings);
    const avatars = nativeStatus.installed;
    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                {nativeStatus.checked && !avatars && (
                    <Text variant="text-sm/medium" color="text-feedback-warning">
                        当前 Distra 加载器无法在回应按钮内绘制头像。请更新加载器，或开启下方的用户名显示。
                    </Text>
                )}

                <TableRowGroup title="头像">
                    <TableRow
                        label="每种回应的头像数"
                        subLabel="在回应按钮内显示，位于数量后方"
                        icon={<Icon name="FriendsIcon" />}
                        trailing={<TableRowTrailingText text={String(settings.maxAvatars)} />}
                        disabled={!avatars}
                        onPress={() => editNumber("每种回应的头像数", settings.maxAvatars, 1, 8, v => settings.maxAvatars = v)}
                    />
                    <TableRow
                        label="跳过回应种类过多的消息"
                        subLabel="超过上限的消息保持原样"
                        icon={<Icon name="ReactionIcon" />}
                        trailing={<TableRowTrailingText text={`${settings.maxReactions} 种回应`} />}
                        onPress={() => editNumber("回应种类上限", settings.maxReactions, 1, 20, v => settings.maxReactions = v)}
                    />
                    <TableSwitchRow
                        label="获取回应者"
                        subLabel="若 Discord 尚未加载回应者，则逐一请求，每种回应请求一次。关闭后仅显示已加载的人，例如你自己和曾在回应列表中查看过的用户。"
                        icon={<Icon name="DownloadIcon" />}
                        value={settings.fetchReactors}
                        onValueChange={(value: boolean) => void (settings.fetchReactors = value)}
                    />
                </TableRowGroup>

                <TableRowGroup title="用户名">
                    <TableSwitchRow
                        label="在消息下方显示名字"
                        subLabel={"在消息末尾添加一行，例如“🗿 Alice、Bob +3”。轻点名字可查看完整列表。"}
                        icon={<Icon name="TextIcon" />}
                        value={settings.namesLine}
                        onValueChange={(value: boolean) => void (settings.namesLine = value)}
                    />
                    {settings.namesLine && (
                        <TableRow
                            label="每种回应的名字数"
                            subLabel="其余用户以 +N 显示"
                            icon={<Icon name="UserIcon" />}
                            trailing={<TableRowTrailingText text={String(settings.maxNames)} />}
                            onPress={() => editNumber("每种回应的名字数", settings.maxNames, 1, 10, v => settings.maxNames = v)}
                        />
                    )}
                </TableRowGroup>

                <Text variant="text-sm/medium" color="text-muted">
                    更改会在消息刷新时生效。
                </Text>
            </Stack>
        </ScrollView>
    );
}
