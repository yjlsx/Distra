import { useEffect, useReducer, useState } from "react";
import { ScrollView } from "react-native";

import { loader } from "@/core/loader";
import { reloadApp } from "@/core/native";
import { checkForOtaUpdate, clearOtaUpdate, getCachedOtaStatus, onOtaChange, otaChannel, refreshOtaStatus } from "@/core/ota";
import { loaderConfig, settings } from "@/core/settings";
import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { confirm } from "@/ui/alerts";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";
import { showToast } from "@/ui/toasts";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

function InfoRow({ label, value, icon }: { label: string; value: string; icon: string }) {
    return <TableRow label={label} icon={<Icon name={icon} />} trailing={<TableRowTrailingText text={value} />} />;
}

async function reloadWithConfirm(reason: string) {
    if (await confirm({ title: "重新加载 Discord？", message: reason, confirmText: "重新加载" })) reloadApp();
}

const rollbackReasons: Record<string, string> = {
    "crash-on-boot": "启动时崩溃",
    "crash-loop": "连续启动失败",
};

function installTypeLabel(): string {
    if (loader.installType === "livecontainer") return "LiveContainer";
    if (loader.installType === "jailbreak" || loader.jailbroken) return "越狱插件";
    return "注入式 IPA";
}

export default function General() {
    useProxy(settings);
    useProxy(loaderConfig);
    const [, rerender] = useReducer((n: number) => n + 1, 0);
    const [checking, setChecking] = useState(false);

    useEffect(() => {
        void refreshOtaStatus();
        return onOtaChange(rerender);
    }, []);

    const otaStatus = getCachedOtaStatus();
    const otaEnabled = loaderConfig.ota?.enabled ?? false;
    const channel = otaChannel();

    const safeModeReason = loader.safeMode.reason === "crash-loop"
        ? `Discord 连续 ${loader.safeMode.failedBoots} 次启动失败，因此未加载插件和图标包。`
        : "未加载插件和图标包。";

    const bundleTag = loader.bundle.source === "ota"
        ? `${DISTRA_VERSION} (${DISTRA_COMMIT}, OTA)`
        : `${DISTRA_VERSION} 中文版 (${DISTRA_COMMIT})`;

    async function handleCheckUpdates() {
        if (checking) return;
        setChecking(true);
        try {
            const result = await checkForOtaUpdate({ manual: true });
            if (result.state === "staged") {
                reloadWithConfirm(`Distra ${result.version} 已验证并准备就绪。现在重新加载以应用更新。`);
            } else if (result.state === "up-to-date") {
                showToast(`已是最新版本（${result.version}）`, findAssetId("CheckmarkLargeIcon"));
            } else if (result.state === "unavailable") {
                showToast(result.reason, findAssetId("CircleInformationIcon"));
            } else if (result.state === "error") {
                showToast(result.message, findAssetId("ic_warning_24px"));
            }
        } finally {
            setChecking(false);
        }
    }

    async function handleRevertOta() {
        const ok = await confirm({
            title: "恢复内置脚本？",
            message: "删除已下载的 OTA JavaScript 更新，并使用 Distra.dylib 中内置的脚本重新加载。",
            confirmText: "恢复并重新加载",
            destructive: true,
        });
        if (!ok) return;
        await clearOtaUpdate();
        setTimeout(reloadApp, 300);
    }

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                {loader.safeMode.enabled && (
                    <TableRowGroup title="安全模式">
                        <TableRow label="安全模式已启用" subLabel={safeModeReason} icon={<Icon name="ic_warning_24px" />} />
                        <TableRow
                            label="退出安全模式并重新加载"
                            icon={<Icon name="RetryIcon" />}
                            onPress={() => {
                                loaderConfig.safeMode = false;
                                // Give the debounced write a moment to land before reloading.
                                setTimeout(reloadApp, 500);
                            }}
                        />
                    </TableRowGroup>
                )}

                <TableRowGroup title="信息">
                    <InfoRow label="Distra" value={bundleTag} icon="ic_badge_staff" />
                    <InfoRow label="加载器" value={`${loader.name} ${loader.version}`} icon="SettingsIcon" />
                    <InfoRow label="Discord" value={`${loader.discord.version} (${loader.discord.build})`} icon="CircleInformationIcon" />
                    <InfoRow label="安装方式" value={installTypeLabel()} icon="MobilePhoneIcon" />
                </TableRowGroup>

                {otaStatus && (
                    <TableRowGroup title="更新">
                        <TableSwitchRow
                            label="使用上游 OTA 更新"
                            subLabel="开启后会加载已缓存的更新并自动获取官方脚本，界面可能切回英文。中文版请从 GitHub Actions 下载新版。"
                            icon={<Icon name="DownloadIcon" />}
                            value={otaEnabled}
                            onValueChange={(enabled: boolean) => void (loaderConfig.ota = { channel, ...loaderConfig.ota, enabled })}
                        />
                        <TableRow
                            label="更新频道"
                            subLabel="点击在稳定版和测试版（主分支构建）之间切换。"
                            icon={<Icon name="BeakerIcon" />}
                            trailing={<TableRowTrailingText text={channel === "beta" ? "测试版" : "稳定版"} />}
                            onPress={() => {
                                const next = channel === "beta" ? "stable" : "beta";
                                loaderConfig.ota = { enabled: otaEnabled, ...loaderConfig.ota, channel: next };
                            }}
                        />
                        <TableRow
                            label={checking ? "正在检查更新……" : "检查更新"}
                            subLabel={`内置版本：${otaStatus.embeddedVersion}${otaStatus.active ? ` | 已缓存 OTA：${otaStatus.active.version}` : ""}`}
                            disabled={!otaEnabled}
                            icon={<Icon name="RetryIcon" />}
                            onPress={handleCheckUpdates}
                        />
                        {otaEnabled && otaStatus.pending && !(loader.bundle.source === "ota" && loader.bundle.pending && loader.bundle.version === otaStatus.pending.version) && (
                            <TableRow
                                label={`重新加载以应用 ${otaStatus.pending.version}`}
                                subLabel="签名更新已准备就绪。"
                                icon={<Icon name="CheckmarkLargeIcon" />}
                                onPress={() => reloadWithConfirm(`应用已准备的更新 ${otaStatus.pending!.version}？`)}
                            />
                        )}
                        {otaStatus.lastRollback && (
                            <TableRow
                                label={`已回滚 ${otaStatus.lastRollback.version}`}
                                subLabel={`原因：${rollbackReasons[otaStatus.lastRollback.reason] ?? otaStatus.lastRollback.reason}。正在使用上一个可用脚本包。`}
                                icon={<Icon name="WarningIcon" />}
                            />
                        )}
                        {(otaStatus.active || otaStatus.pending || loader.bundle.source === "ota") && (
                            <TableRow
                                label="恢复内置脚本"
                                subLabel="清除已下载的 OTA 更新，并使用 Distra.dylib 中的脚本包。"
                                icon={<Icon name="TrashIcon" />}
                                onPress={handleRevertOta}
                            />
                        )}
                    </TableRowGroup>
                )}

                <TableRowGroup title="操作">
                    <TableRow
                        label="重新加载 Discord"
                        icon={<Icon name="RetryIcon" />}
                        onPress={() => reloadWithConfirm("重新启动 Discord 的 JavaScript，不会关闭应用。")}
                    />
                </TableRowGroup>

                <TableRowGroup title="选项">
                    <TableSwitchRow
                        label="安全模式"
                        subLabel="启动时跳过插件和图标包。重新加载后生效。"
                        icon={<Icon name="ShieldIcon" />}
                        value={loaderConfig.safeMode}
                        onValueChange={(value: boolean) => {
                            loaderConfig.safeMode = value;
                            reloadWithConfirm(value ? "重新加载后将启用安全模式。" : "重新加载后将停用安全模式。");
                        }}
                    />
                    <TableSwitchRow
                        label="开发者设置"
                        subLabel="显示开发者页面。"
                        icon={<Icon name="WrenchIcon" />}
                        value={settings.developerSettings}
                        onValueChange={(value: boolean) => void (settings.developerSettings = value)}
                    />
                </TableRowGroup>

                <Text variant="text-xs/medium" color="text-muted" style={{ textAlign: "center" }}>
                    插件可以完全访问你的 Discord 账号。请只安装你信任的插件。
                </Text>
            </Stack>
        </ScrollView>
    );
}
