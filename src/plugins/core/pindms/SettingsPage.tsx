import { useEffect, useReducer } from "react";
import { ScrollView, View } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";

import { categories, onPinsChanged } from "./data";
import { hex, settings } from "./settings";
import { openCategoryActions, openCategoryEditor } from "./sheets";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

export default function SettingsPage() {
    useProxy(settings);
    const [, rerender] = useReducer(n => n + 1, 0);
    useEffect(() => onPinsChanged(rerender), []);
    const list = categories();

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="置顶私信">
                    <TableRow
                        label="排序方式"
                        subLabel={settings.pinOrder === "recent" ? "最新消息优先" : "自定义顺序（置顶时选择上移或下移）"}
                        icon={<Icon name="ArrowsUpDownIcon" />}
                        trailing={<TableRowTrailingText text={settings.pinOrder === "recent" ? "最近消息" : "自定义"} />}
                        onPress={() => void (settings.pinOrder = settings.pinOrder === "recent" ? "custom" : "recent")}
                    />
                    <TableSwitchRow
                        label="允许折叠私信列表"
                        subLabel="轻点“私信”标题也可收起未置顶的私信"
                        icon={<Icon name="ChatIcon" />}
                        value={settings.canCollapseDmSection}
                        onValueChange={(value: boolean) => void (settings.canCollapseDmSection = value)}
                    />
                </TableRowGroup>

                <TableRowGroup title="分组">
                    {list.map(category => (
                        <TableRow
                            key={category.id}
                            label={category.name}
                            subLabel={`已置顶 ${category.channels.length} 个私信会话${category.collapsed ? " · 已折叠" : ""}`}
                            icon={<View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: hex(category.color) }} />}
                            arrow
                            onPress={() => openCategoryActions(category.id)}
                        />
                    ))}
                    <TableRow label="新建分组" icon={<Icon name="PlusSmallIcon" />} onPress={() => openCategoryEditor({})} />
                </TableRowGroup>

                <Text variant="text-sm/medium" color="text-muted">
                    长按消息列表中的私信，选择“置顶私信”将其加入分组。轻点分组标题可折叠分组，未读私信仍会显示。长按标题可编辑、排序或删除分组。分组按账号保存。
                </Text>
            </Stack>
        </ScrollView>
    );
}
