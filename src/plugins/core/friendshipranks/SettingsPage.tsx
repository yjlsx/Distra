import { Image, ScrollView } from "react-native";

import { Stack, TableRow, TableRowGroup, TableRowTrailingText, Text } from "@/ui/components";

import { ranks } from "./ranks";

export default function SettingsPage() {
    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="好友等级">
                    {ranks.map(rank => (
                        <TableRow
                            key={rank.id}
                            label={rank.title}
                            subLabel={rank.description}
                            icon={<Image source={{ uri: rank.icon }} style={{ width: 24, height: 24 }} accessibilityIgnoresInvertColors />}
                            trailing={<TableRowTrailingText text={rank.after} />}
                        />
                    ))}
                </TableRowGroup>
                <Text variant="text-sm/medium" color="text-muted">
                    好友个人资料的徽章旁会显示你们的好友等级，轻点即可查看成为好友的时长。
                </Text>
            </Stack>
        </ScrollView>
    );
}
