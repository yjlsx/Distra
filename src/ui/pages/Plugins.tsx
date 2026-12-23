import { useState } from "react";
import { Alert, ScrollView } from "react-native";

import { isSafeMode } from "@/core/loader";
import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { errorToString, isHttpUrl } from "@/lib/utils";
import { clipboard, NavigationNative, url } from "@/metro/common";
import {
    builtins, disablePlugin, enablePlugin, setEnabledAndRestart, flavors, getInstance, getRecord, installPlugin, isRunning, plugins, uninstallPlugin, updatePlugin,
} from "@/plugins/manager";
import type { PluginFlavor, PluginRecord } from "@/plugins/types";
import { confirm, prompt } from "@/ui/alerts";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";
import { ErrorBoundary } from "@/ui/ErrorBoundary";
import { pluginText, pluginWarnings } from "@/ui/i18n/zh-Hans";
import { openPage } from "@/ui/settings";
import { showToast } from "@/ui/toasts";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

export const authorsOf = (record: PluginRecord) =>
    record.manifest.authors?.map(author => typeof author === "string" ? author : author.name).join(", ");

export const nameOf = (record: PluginRecord) => pluginText[record.id]?.name ?? record.manifest.name;
export const descriptionOf = (record: PluginRecord) => pluginText[record.id]?.description ?? record.manifest.description;
export const warningOf = (warning?: string | null) => warning && (pluginWarnings[warning] ?? warning);

function chooseFlavor(): Promise<PluginFlavor | "auto" | null> {
    return new Promise(resolve => {
        Alert.alert("插件类型", "自动检测适用于大多数插件。如果检测错误，请手动选择类型。", [
            { text: "自动检测", onPress: () => resolve("auto") },
            ...Object.values(flavors).map(flavor => ({ text: flavor.label, onPress: () => resolve(flavor.flavor) })),
            { text: "取消", style: "cancel" as const, onPress: () => resolve(null) },
        ]);
    });
}

async function promptInstall(advanced: boolean) {
    const url = await prompt({ title: "安装插件", message: "插件 URL（包含 manifest.json 的文件夹，或 .js 文件）", confirmText: "安装" });
    if (!url) return;
    if (!isHttpUrl(url.trim())) return void showToast("这看起来不是有效的 URL", findAssetId("ic_warning_24px"));

    const flavor = advanced ? await chooseFlavor() : "auto";
    if (!flavor) return;

    try {
        const record = await installPlugin(url, flavor === "auto" ? undefined : flavor);
        showToast(`已安装 ${nameOf(record)}`, findAssetId("CheckmarkLargeIcon"));
    } catch (e) {
        Alert.alert("安装失败", errorToString(e));
    }
}

export function PluginDetails({ id }: { id: string }) {
    useProxy(plugins);
    useProxy(builtins);
    const navigation = NavigationNative.useNavigation();
    const [busy, setBusy] = useState(false);
    const record = getRecord(id);
    if (!record) return null;
    const builtin = record.builtin;
    const description = descriptionOf(record);

    const Settings = getInstance(id)?.SettingsComponent;
    const run = async (action: () => Promise<unknown>, success?: string) => {
        setBusy(true);
        try {
            await action();
            if (success) showToast(success, findAssetId("CheckmarkLargeIcon"));
        } catch (e) {
            Alert.alert("发生错误", errorToString(e));
        } finally {
            setBusy(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <Stack spacing={4}>
                    <Text variant="heading-lg/bold">{nameOf(record)}</Text>
                    {description ? <Text variant="text-md/medium" color="text-muted">{description}</Text> : null}
                    {authorsOf(record) ? <Text variant="text-sm/medium" color="text-muted">作者：{authorsOf(record)}</Text> : null}
                </Stack>

                {builtin?.warning ? (
                    <TableRowGroup title="已知问题">
                        <TableRow label="社区插件列表中的提示" subLabel={warningOf(builtin.warning)} icon={<Icon name="ic_warning_24px" />} />
                    </TableRowGroup>
                ) : null}
                {builtin?.status === "legacy" ? (
                    <TableRowGroup title="旧版插件">
                        <TableRow
                            label="为 Enmity 编写"
                            subLabel="Enmity 已于 2024 年停止维护，此插件面向旧版 Discord，可能无法正常工作。"
                            icon={<Icon name="ic_warning_24px" />}
                        />
                    </TableRowGroup>
                ) : null}

                {record.error && (
                    <TableRowGroup title="上次错误">
                        <TableRow label="启动失败" subLabel={record.error.split("\n").slice(0, 4).join("\n")} icon={<Icon name="ic_warning_24px" />} />
                    </TableRowGroup>
                )}

                <TableRowGroup title="插件">
                    <TableSwitchRow
                        label="启用插件"
                        subLabel={isSafeMode() ? "安全模式已启用，退出安全模式后应用更改。" : undefined}
                        icon={<Icon name="PuzzlePieceIcon" />}
                        value={record.enabled}
                        disabled={busy}
                        onValueChange={(value: boolean) => run(async () => {
                            if (!record.builtin?.requiresRestart) return value ? enablePlugin(id) : disablePlugin(id);
                            const restart = await confirm({
                                title: `重新加载以${value ? "启用" : "停用"} ${nameOf(record)}？`,
                                message: "此插件会修改当前已显示的 Discord 内容，只能通过重新加载来启用或停用。",
                                confirmText: "重新加载",
                            });
                            if (restart) await setEnabledAndRestart(id, value);
                        })}
                    />
                    {!builtin && (
                        <TableSwitchRow
                            label="自动更新"
                            icon={<Icon name="DownloadIcon" />}
                            value={record.autoUpdate}
                            onValueChange={(value: boolean) => void (record.autoUpdate = value)}
                        />
                    )}
                    {Settings && (
                        <TableRow
                            label="设置"
                            icon={<Icon name="SettingsIcon" />}
                            arrow
                            onPress={() => openPage(nameOf(record), () => <ErrorBoundary><Settings /></ErrorBoundary>, navigation)}
                        />
                    )}
                </TableRowGroup>

                <TableRowGroup title="详情">
                    {nameOf(record) !== record.manifest.name && <TableRow label="原名" subLabel={record.manifest.name} />}
                    <TableRow label="类型" icon={<Icon name="AppsIcon" />} trailing={<TableRowTrailingText text={flavors[record.flavor].label} />} />
                    {record.manifest.version ? (
                        <TableRow label="版本" icon={<Icon name="CircleInformationIcon" />} trailing={<TableRowTrailingText text={String(record.manifest.version)} />} />
                    ) : null}
                    <TableRow label="运行中" icon={<Icon name="RefreshIcon" />} trailing={<TableRowTrailingText text={isRunning(id) ? "是" : "否"} />} />
                    {builtin ? (
                        <>
                            <TableRow label="许可证" icon={<Icon name="FileIcon" />} trailing={<TableRowTrailingText text={builtin.source.license} />} />
                            <TableRow
                                label="源代码"
                                subLabel={`${builtin.source.repository.replace("https://github.com/", "")} @ ${builtin.source.commit.slice(0, 7)}${builtin.source.build === "upstream-prebuilt" ? "（作者编译）" : ""}`}
                                icon={<Icon name="LinkIcon" />}
                                arrow
                                onPress={() => url.openURL(`${builtin.source.repository}/tree/${builtin.source.commit}/${builtin.source.path === "." ? "" : builtin.source.path}`)}
                            />
                        </>
                    ) : (
                        <TableRow
                            label="复制安装 URL"
                            subLabel={record.id}
                            icon={<Icon name="LinkIcon" />}
                            onPress={() => {
                                clipboard.setString(record.id);
                                showToast("已复制", findAssetId("CopyIcon"));
                            }}
                        />
                    )}
                </TableRowGroup>

                {!builtin && <TableRowGroup title="管理">
                    <TableRow
                        label="检查更新"
                        icon={<Icon name="RefreshIcon" />}
                        disabled={busy}
                        onPress={() => run(async () => {
                            await updatePlugin(id);
                            if (isRunning(id)) {
                                await disablePlugin(id);
                                await enablePlugin(id);
                            }
                        }, "插件已是最新版本")}
                    />
                    <TableRow
                        label="卸载"
                        icon={<Icon name="TrashIcon" />}
                        variant="danger"
                        disabled={busy}
                        onPress={async () => {
                            if (!await confirm({ title: `卸载 ${nameOf(record)}？`, message: "插件设置也会被删除。", confirmText: "卸载", destructive: true })) return;
                            await run(() => uninstallPlugin(id));
                            navigation.goBack();
                        }}
                    />
                </TableRowGroup>}
            </Stack>
        </ScrollView>
    );
}

export default function Plugins() {
    useProxy(plugins);
    useProxy(builtins);
    const navigation = NavigationNative.useNavigation();
    const records = Object.values(plugins).sort((a, b) => a.manifest.name.localeCompare(b.manifest.name));

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                {isSafeMode() && (
                    <Text variant="text-sm/medium" color="text-warning">安全模式已启用。插件已安装但不会运行。</Text>
                )}

                <TableRowGroup title="内置">
                    <TableRow
                        label="插件库"
                        subLabel={`Distra 内置 ${Object.keys(builtins).length} 个插件，已启用 ${Object.values(builtins).filter(p => p.enabled).length} 个`}
                        icon={<Icon name="AppsIcon" />}
                        arrow
                        onPress={() => import("./PluginLibrary").then(({ default: Library }) => openPage("插件库", Library, navigation))}
                    />
                </TableRowGroup>

                <TableRowGroup title="安装">
                    <TableRow label="从 URL 安装" icon={<Icon name="PlusMediumIcon" />} onPress={() => promptInstall(false)} />
                    <TableRow label="按指定类型安装……" icon={<Icon name="WrenchIcon" />} onPress={() => promptInstall(true)} />
                </TableRowGroup>

                <TableRowGroup title={`已安装（${records.length}）`}>
                    {records.length === 0 ? (
                        <TableRow label="还没有插件" subLabel="支持 Vendetta、Bunny、Enmity 和 Aliucord 插件。" icon={<Icon name="PuzzlePieceIcon" />} />
                    ) : records.map(record => (
                        <TableRow
                            key={record.id}
                            label={nameOf(record)}
                            subLabel={[
                                record.error ? "启动失败" : record.enabled ? "已启用" : "已停用",
                                flavors[record.flavor].label,
                                authorsOf(record),
                            ].filter(Boolean).join(" · ")}
                            icon={<Icon name={record.error ? "ic_warning_24px" : "PuzzlePieceIcon"} />}
                            arrow
                            onPress={() => openPage(nameOf(record), () => <PluginDetails id={record.id} />, navigation)}
                        />
                    ))}
                </TableRowGroup>
            </Stack>
        </ScrollView>
    );
}
