// Built-in plugins (vendored in builtin-plugins/, shipped inside the tweak) plus
// recommended plugins that are installed from their authors instead.

import { useState } from "react";
import { Alert, ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { errorToString } from "@/lib/utils";
import { NavigationNative } from "@/metro/common";
import { builtins, flavors, installPlugin, normalizeUrl, plugins } from "@/plugins/manager";
import type { PluginRecord } from "@/plugins/types";
import { Stack, TableRow, TableRowGroup, Text, TextInput } from "@/ui/components";
import { pluginText } from "@/ui/i18n/zh-Hans";
import { openPage } from "@/ui/settings";
import { showToast } from "@/ui/toasts";

import recommended from "../../../builtin-plugins/recommended.json";
import { authorsOf, descriptionOf, nameOf, PluginDetails, warningOf } from "./Plugins";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

type Filter = "all" | "enabled" | "vendetta" | "enmity";
const FILTERS: Record<Filter, string> = {
    all: "全部插件",
    enabled: "已启用",
    vendetta: "Vendetta / Bunny / Revenge",
    enmity: "Enmity（旧版）",
};

function chooseFilter(current: Filter, onChange: (filter: Filter) => void) {
    Alert.alert("显示", undefined, [
        ...(Object.keys(FILTERS) as Filter[]).map(filter => ({
            text: `${FILTERS[filter]}${filter === current ? " ✓" : ""}`,
            onPress: () => onChange(filter),
        })),
        { text: "取消", style: "cancel" as const },
    ]);
}

const recommendations = recommended.plugins.map(plugin => {
    const id = normalizeUrl(plugin.installUrl);
    const localized = pluginText[id] ?? plugin;
    return { plugin, id, localized };
});

const matches = (record: PluginRecord, query: string, filter: Filter) => {
    if (filter === "enabled" && !record.enabled) return false;
    if (filter === "vendetta" && record.flavor !== "vendetta") return false;
    if (filter === "enmity" && record.flavor !== "enmity") return false;
    if (!query) return true;
    const haystack = [nameOf(record), record.manifest.name, record.manifest.description, descriptionOf(record), authorsOf(record)].join(" ").toLowerCase();
    return query.toLowerCase().split(/\s+/).every(word => haystack.includes(word));
};

function statusLabel(record: PluginRecord) {
    if (record.error) return "启动失败";
    if (record.enabled) return "已启用";
    if (record.builtin?.status === "warning") return "存在已知问题";
    return null;
}

export default function PluginLibrary() {
    useProxy(builtins);
    useProxy(plugins);
    const navigation = NavigationNative.useNavigation();
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState<Filter>("all");

    const list = Object.values(builtins)
        .filter(record => matches(record, query, filter))
        .sort((a, b) => a.manifest.name.localeCompare(b.manifest.name));

    const installed = new Set(Object.keys(plugins));
    const extras = recommendations.filter(({ plugin, localized }) =>
        filter !== "enmity" && filter !== "enabled"
        && (!query || [localized.name, localized.description, plugin.name, plugin.description, ...plugin.authors]
            .join(" ").toLowerCase().includes(query.toLowerCase())));

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }} keyboardShouldPersistTaps="handled">
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <Stack spacing={12}>
                    <TextInput placeholder="搜索插件" size="md" isClearable defaultValue={query} onChange={(value: string) => setQuery(value)} />
                    <TableRowGroup>
                        <TableRow
                            label={`当前显示：${FILTERS[filter]}`}
                            subLabel={`显示 ${list.length} 个，共 ${Object.keys(builtins).length} 个`}
                            icon={<Icon name="ChannelListMagnifyingGlassIcon" />}
                            onPress={() => chooseFilter(filter, setFilter)}
                        />
                    </TableRowGroup>
                </Stack>

                <TableRowGroup title="Distra 内置">
                    {list.length === 0 ? (
                        <TableRow label="没有匹配的插件" icon={<Icon name="PuzzlePieceIcon" />} />
                    ) : list.map(record => (
                        <TableRow
                            key={record.id}
                            label={nameOf(record)}
                            subLabel={[
                                statusLabel(record),
                                descriptionOf(record),
                                [flavors[record.flavor].label, authorsOf(record)].filter(Boolean).join(" · "),
                            ].filter(Boolean).join("\n")}
                            icon={<Icon name={record.error ? "ic_warning_24px" : record.enabled ? "CheckmarkLargeIcon" : "PuzzlePieceIcon"} />}
                            arrow
                            onPress={() => openPage(nameOf(record), () => <PluginDetails id={record.id} />, navigation)}
                        />
                    ))}
                </TableRowGroup>

                {extras.length > 0 && (
                    <TableRowGroup title="更多插件（从作者处安装）">
                        {extras.map(({ plugin, id, localized }) => {
                            const isInstalled = installed.has(id);
                            return (
                                <TableRow
                                    key={plugin.installUrl}
                                    label={localized.name}
                                    subLabel={[localized.description, `作者：${plugin.authors.join(", ")}`, warningOf(plugin.warning)].filter(Boolean).join("\n")}
                                    icon={<Icon name={isInstalled ? "CheckmarkLargeIcon" : "DownloadIcon"} />}
                                    disabled={isInstalled}
                                    onPress={async () => {
                                        try {
                                            const record = await installPlugin(plugin.installUrl, "vendetta");
                                            showToast(`已安装 ${nameOf(record)}`, findAssetId("CheckmarkLargeIcon"));
                                        } catch (e) {
                                            Alert.alert("安装失败", errorToString(e));
                                        }
                                    }}
                                />
                            );
                        })}
                    </TableRowGroup>
                )}

                <Text variant="text-xs/medium" color="text-muted" style={{ textAlign: "center" }}>
                    内置插件由各自作者编写，并按照作者的许可证提供。请只启用你需要的插件，每个插件都可以完全访问你的账号。
                </Text>
            </Stack>
        </ScrollView>
    );
}
