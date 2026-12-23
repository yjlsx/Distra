import { Alert, ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";

import { COLLAPSED_COUNTS, settings } from "./settings";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

function chooseCount() {
    Alert.alert("收起时显示的徽章数", "Discord 默认显示 6 个。", [
        ...COLLAPSED_COUNTS.map(count => ({
            text: `${count}${settings.collapsedCount === count ? " ✓" : ""}`,
            onPress: () => void (settings.collapsedCount = count),
        })),
        { text: "取消", style: "cancel" as const },
    ]);
}

export default function SettingsPage() {
    useProxy(settings);

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="个人资料徽章">
                    <TableSwitchRow
                        label="始终显示全部徽章"
                        subLabel="自动换行显示所有徽章，隐藏展开按钮"
                        icon={<Icon name="RibbonIcon" />}
                        value={settings.alwaysExpand}
                        onValueChange={(value: boolean) => void (settings.alwaysExpand = value)}
                    />
                    <TableRow
                        label="收起时显示的徽章数"
                        subLabel="展开按钮前显示的徽章数量"
                        icon={<Icon name="ListBulletsIcon" />}
                        disabled={settings.alwaysExpand}
                        trailing={<TableRowTrailingText text={String(settings.collapsedCount)} />}
                        onPress={chooseCount}
                    />
                    <TableSwitchRow
                        label="记住展开状态"
                        subLabel="展开后，所有个人资料的徽章都将保持展开，直到再次收起"
                        icon={<Icon name="PinIcon" />}
                        disabled={settings.alwaysExpand}
                        value={settings.rememberExpanded}
                        onValueChange={(value: boolean) => void (settings.rememberExpanded = value)}
                    />
                </TableRowGroup>
                <Text variant="text-sm/medium" color="text-muted">
                    Discord 默认显示六个徽章，其余显示为“+N”。启用后，轻点“+N ›”可原地展开，轻点“‹”可收起。
                </Text>
            </Stack>
        </ScrollView>
    );
}
