import { useEffect, useReducer } from "react";
import { ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { confirm, prompt } from "@/ui/alerts";
import { Stack, TableRow, TableRowGroup, TableSwitchRow, Text } from "@/ui/components";
import { showToast } from "@/ui/toasts";

import { getState, loadBackend, onStateChange, removeBackend } from "./backends";
import { type Backend, settings } from "./settings";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

function normalizeUrl(value: string) {
    const trimmed = value.trim().replace(/\/+$/, "");
    if (!trimmed) return null;
    return /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
}

async function addBackend() {
    const url = normalizeUrl((await prompt({ title: "后端地址", message: "例如 http://mesbot.lan", confirmText: "下一步" })) ?? "");
    if (!url) return;
    const token = (await prompt({ title: "令牌", message: `输入 ${url} 所需的令牌`, confirmText: "添加" }))?.trim();
    if (!token) return;
    const backend: Backend = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, url, token, enabled: true };
    settings.backends.push(backend);
    await loadBackend(settings.backends[settings.backends.length - 1]);
    const state = getState(backend.id);
    if (state?.status === "ready") showToast(`已从 ${state.manifest!.name} 添加 ${state.commands.length} 条命令`, findAssetId("CheckmarkLargeIcon"));
}

function statusLine(backend: Backend) {
    if (!backend.enabled) return "已关闭";
    const state = getState(backend.id);
    if (!state || state.status === "loading") return "正在加载……";
    if (state.status === "error") return state.error ?? "加载失败";
    const count = `${state.commands.length} 条命令`;
    return state.skipped.length ? `${count} · 已跳过重名命令：${state.skipped.map(name => `/${name}`).join(", ")}` : count;
}

/** The backend's commands under the headers they get in the slash picker. */
function sectionsOf(backend: Backend) {
    const sections = new Map<string, string[]>();
    for (const command of getState(backend.id)?.commands ?? []) {
        const list = sections.get(command.section) ?? [];
        list.push(`/${command.name}`);
        sections.set(command.section, list);
    }
    return [...sections];
}

function BackendGroup({ backend }: { backend: Backend }) {
    const state = getState(backend.id);
    const title = state?.manifest?.name ?? backend.url;
    return (
        <TableRowGroup title={title}>
            <TableSwitchRow
                label={backend.url}
                subLabel={statusLine(backend)}
                icon={<Icon name={state?.status === "error" ? "WarningIcon" : "SlashBoxIcon"} />}
                value={backend.enabled}
                onValueChange={(value: boolean) => {
                    backend.enabled = value;
                    void loadBackend(backend);
                }}
            />
            {backend.enabled
                ? sectionsOf(backend).map(([section, names]) => (
                    <TableRow key={section} label={section} subLabel={names.join("  ")} icon={<Icon name="ListBulletsIcon" />} />
                ))
                : null}
            <TableRow label="重新加载命令" icon={<Icon name="RefreshIcon" />} disabled={!backend.enabled} onPress={() => void loadBackend(backend)} />
            <TableRow
                label="更改令牌"
                icon={<Icon name="KeyIcon" />}
                onPress={async () => {
                    const token = (await prompt({ title: "令牌", defaultValue: backend.token, confirmText: "保存" }))?.trim();
                    if (!token) return;
                    backend.token = token;
                    void loadBackend(backend);
                }}
            />
            <TableRow
                label="移除"
                icon={<Icon name="TrashIcon" />}
                variant="danger"
                onPress={async () => {
                    if (await confirm({ title: `移除 ${title}？`, message: "该后端的命令会从斜杠命令列表中消失。", confirmText: "移除", destructive: true })) removeBackend(backend.id);
                }}
            />
        </TableRowGroup>
    );
}

export default function SettingsPage() {
    useProxy(settings);
    const [, rerender] = useReducer((n: number) => n + 1, 0);
    useEffect(() => onStateChange(rerender), []);

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                {settings.backends.map(backend => <BackendGroup key={backend.id} backend={backend} />)}

                <TableRowGroup>
                    <TableRow label="添加后端" icon={<Icon name="PlusSmallIcon" />} onPress={addBackend} />
                </TableRowGroup>

                <Text variant="text-sm/medium" color="text-muted">
                    后端是你运行的服务器，负责定义和执行斜杠命令。此插件会显示命令并转发输入。后端能看到你输入的选项及使用命令的频道，请只添加你信任的后端。
                </Text>
            </Stack>
        </ScrollView>
    );
}
