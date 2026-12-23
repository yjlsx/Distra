import { useEffect, useReducer } from "react";
import { Alert, Image, ScrollView, View } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { Stack, TableRow, TableRowGroup, TableSwitchRow, Text } from "@/ui/components";

import { folderColor, folders, getIcon, onIconsChanged, resetAll, setSolidBackground } from "./data";
import { openEditor } from "./EditorSheet";
import { CustomIcon } from "./FolderIconView";
import { settings } from "./settings";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;
const PREVIEW = 32;

function DefaultFolder({ color }: { color?: number | null }) {
    return (
        <View style={{ width: PREVIEW, height: PREVIEW, borderRadius: PREVIEW / 3, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: folderColor(color), opacity: 0.4 }} />
            <Image source={findAssetId("FolderIcon")} style={{ width: 18, height: 18, tintColor: folderColor(color) }} />
        </View>
    );
}

export default function SettingsPage() {
    useProxy(settings);
    const [, rerender] = useReducer(n => n + 1, 0);
    useEffect(() => onIconsChanged(rerender), []);
    const list = folders();
    const custom = list.filter(folder => getIcon(folder.id)).length;

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="文件夹">
                    {list.length ? list.map(folder => {
                        const icon = getIcon(folder.id);
                        return (
                            <TableRow
                                key={folder.id}
                                label={folder.name || "未命名文件夹"}
                                subLabel={`${folder.guildIds.length} 个服务器${icon ? " · 自定义图标" : ""}`}
                                icon={icon ? <CustomIcon icon={icon} color={folder.color} size={PREVIEW} /> : <DefaultFolder color={folder.color} />}
                                arrow
                                onPress={() => openEditor(folder.id)}
                            />
                        );
                    }) : <TableRow label="暂无服务器文件夹" subLabel="在服务器列表中将一个服务器拖到另一个上方即可创建" icon={<Icon name="FolderIcon" />} />}
                </TableRowGroup>

                <TableRowGroup title="外观">
                    <TableSwitchRow
                        label="纯色背景"
                        subLabel="在图片后方以完全不透明的方式显示文件夹颜色"
                        icon={<Icon name="PaintPaletteIcon" />}
                        value={settings.solidBackground}
                        onValueChange={(value: boolean) => setSolidBackground(value)}
                    />
                    <TableRow
                        label="重置所有图标"
                        subLabel={custom ? `${custom} 个文件夹使用了自定义图标` : "暂无自定义图标"}
                        icon={<Icon name="TrashIcon" />}
                        disabled={!custom}
                        onPress={() => Alert.alert("重置所有图标？", "所有文件夹都将恢复显示其中的服务器。", [
                            { text: "取消", style: "cancel" },
                            { text: "重置", style: "destructive", onPress: resetAll },
                        ])}
                    />
                </TableRowGroup>

                <Text variant="text-sm/medium" color="text-muted">
                    长按服务器列表中的文件夹，选择“更改图标”，或在上方选择文件夹。收起文件夹时将显示所选图片。
                </Text>
            </Stack>
        </ScrollView>
    );
}
