import { useEffect, useReducer } from "react";
import { Alert, ScrollView } from "react-native";

import { callNative } from "@/core/bridge";
import { getRemoteDebuggerStatus, onRemoteDebuggerStatus } from "@/core/devtools";
import { loader } from "@/core/loader";
import { reloadApp } from "@/core/native";
import { loaderConfig } from "@/core/settings";
import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { getLogEntries, subscribeLogs } from "@/lib/logger";
import { clearMetroCache } from "@/metro/cache";
import { clipboard, NavigationNative } from "@/metro/common";
import { Stack, TableRow, TableRowGroup, TableSwitchRow, Text, TextInput } from "@/ui/components";
import { openPage } from "@/ui/settings";
import { showToast } from "@/ui/toasts";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

const LEVEL_COLORS: Record<string, string> = { error: "text-danger", warn: "text-warning", debug: "text-muted" };
const debuggerStates = { off: "未启动（请重新加载 Discord）", connecting: "正在连接", connected: "已连接", error: "连接出错" };

function Logs() {
    const [, rerender] = useReducer((n: number) => n + 1, 0);
    useEffect(() => subscribeLogs(rerender), []);
    const entries = getLogEntries().slice().reverse();

    return (
        <ScrollView contentContainerStyle={{ padding: 12, paddingBottom: 38 }}>
            <Stack spacing={8}>
                {entries.length === 0 && <Text variant="text-md/medium" color="text-muted">暂无日志。</Text>}
                {entries.map((entry, i) => (
                    <Text key={i} variant="text-xs/medium" color={LEVEL_COLORS[entry.level] ?? "text-normal"} style={{ fontFamily: "Menlo" }}>
                        {new Date(entry.time).toLocaleTimeString()} [{entry.tag}] {entry.message}
                    </Text>
                ))}
            </Stack>
        </ScrollView>
    );
}

function useRemoteDebuggerStatus() {
    const [, rerender] = useReducer((n: number) => n + 1, 0);
    useEffect(() => onRemoteDebuggerStatus(rerender), []);
    return getRemoteDebuggerStatus();
}

export default function Developer() {
    useProxy(loaderConfig);
    const debuggerStatus = useRemoteDebuggerStatus();
    const bundleSource = { embedded: "内置", ota: "OTA 更新", "custom-url": "自定义网址" }[loader.bundle.source];
    const navigation = NavigationNative.useNavigation();

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="脚本包">
                    <TableSwitchRow
                        label="从自定义 URL 加载"
                        subLabel={`当前脚本来源：${bundleSource}（${loader.bundle.version}）。开启后将优先加载指定网址的脚本。`}
                        icon={<Icon name="LinkIcon" />}
                        value={loaderConfig.customLoadUrl.enabled}
                        onValueChange={(enabled: boolean) => void (loaderConfig.customLoadUrl = { ...loaderConfig.customLoadUrl, enabled })}
                    />
                    {loaderConfig.customLoadUrl.enabled && (
                        <TableRow label={
                            <TextInput
                                defaultValue={loaderConfig.customLoadUrl.url}
                                size="md"
                                placeholder="http://192.168.1.2:4040/distra.js"
                                label="脚本包 URL"
                                onChange={(url: string) => void (loaderConfig.customLoadUrl = { ...loaderConfig.customLoadUrl, url })}
                            />
                        } />
                    )}
                    <TableRow label="重新加载 Discord" icon={<Icon name="RetryIcon" />} onPress={() => setTimeout(reloadApp, 300)} />
                </TableRowGroup>

                <TableRowGroup title="远程调试器">
                    <TableSwitchRow
                        label="连接远程调试器"
                        subLabel="允许运行 `pnpm devtools` 的电脑在 Discord 中执行代码并读取日志。仅在可信网络中使用你自己的电脑地址。重新加载后生效。"
                        icon={<Icon name="BugIcon" />}
                        value={loaderConfig.remoteDebugger?.enabled ?? false}
                        onValueChange={(enabled: boolean) => void (loaderConfig.remoteDebugger = { url: "", ...loaderConfig.remoteDebugger, enabled })}
                    />
                    {loaderConfig.remoteDebugger?.enabled && (
                        <TableRow
                            label={`状态：${debuggerStates[debuggerStatus.state]}`}
                            subLabel={debuggerStatus.detail}
                            icon={<Icon name={debuggerStatus.state === "connected" ? "CheckmarkLargeIcon" : "CircleInformationIcon"} />}
                        />
                    )}
                    {loaderConfig.remoteDebugger?.enabled && (
                        <TableRow label={
                            <TextInput
                                defaultValue={loaderConfig.remoteDebugger?.url}
                                size="md"
                                placeholder="http://192.168.1.2:4041/?token=…"
                                label="调试器 URL"
                                onChange={(url: string) => void (loaderConfig.remoteDebugger = { enabled: true, ...loaderConfig.remoteDebugger, url: url.trim() })}
                            />
                        } />
                    )}
                </TableRowGroup>

                <TableRowGroup title="调试">
                    <TableRow label="日志" icon={<Icon name="FileIcon" />} arrow onPress={() => openPage("日志", Logs, navigation)} />
                    <TableRow
                        label="加载器日志"
                        subLabel="本次和上次启动的原生及 JavaScript 日志。也可以用三指长按打开。"
                        icon={<Icon name="FileIcon" />}
                        onPress={() => callNative("diag.showLogs").catch(e => Alert.alert("不可用", String(e)))}
                    />
                    <TableSwitchRow
                        label="启动横幅"
                        subLabel="即使 Distra 正常启动也显示横幅。出现问题时始终显示。"
                        icon={<Icon name="CircleInformationIcon" />}
                        value={loaderConfig.showSuccessBanner ?? false}
                        onValueChange={(value: boolean) => void (loaderConfig.showSuccessBanner = value)}
                    />
                    <TableRow
                        label="复制加载器信息"
                        subLabel="本次启动时原生加载器传入的数据。"
                        icon={<Icon name="CopyIcon" />}
                        onPress={() => {
                            clipboard.setString(JSON.stringify(loader, null, 2));
                            showToast("已复制", findAssetId("CopyIcon"));
                        }}
                    />
                    <TableRow
                        label="清除模块缓存"
                        subLabel="下次启动时强制完整扫描模块。"
                        icon={<Icon name="TrashIcon" />}
                        onPress={async () => {
                            await clearMetroCache();
                            showToast("模块缓存已清除", findAssetId("CheckmarkLargeIcon"));
                        }}
                    />
                    <TableRow
                        label="测试错误边界"
                        icon={<Icon name="BugIcon" />}
                        onPress={() => openPage("崩溃测试", () => {
                            throw new Error("这是开发者页面触发的测试错误");
                        }, navigation)}
                    />
                    <TableRow
                        label="执行 JavaScript"
                        icon={<Icon name="PencilIcon" />}
                        onPress={() => Alert.prompt("执行", "在 Discord 的全局作用域中运行。", async (code?: string) => {
                            if (!code) return;
                            try {
                                // eslint-disable-next-line no-eval
                                const result = await (0, eval)(code);
                                Alert.alert("结果", String(result));
                            } catch (e) {
                                Alert.alert("错误", String(e));
                            }
                        })}
                    />
                </TableRowGroup>
            </Stack>
        </ScrollView>
    );
}
