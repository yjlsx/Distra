import { useEffect, useState } from "react";
import { ScrollView } from "react-native";

import { reloadApp } from "@/core/native";
import { settings } from "@/core/settings";
import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { getActiveIconPack, listIconPacks } from "@/lib/iconpacks";
import { DOWNLOADABLE_PACKS, downloadPack, packState, removePack, type DownloadablePack, type PackState } from "@/lib/iconpackDownloads";
import { errorToString } from "@/lib/utils";
import { confirm } from "@/ui/alerts";
import { Stack, TableRow, TableRowGroup, Text } from "@/ui/components";
import { useAsync } from "@/ui/hooks/useAsync";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;
const Check = () => <TableRow.Icon source={findAssetId("CheckmarkLargeIcon")} />;

async function select(id: string | null) {
    if (settings.iconPack === id) return;
    settings.iconPack = id;
    if (await confirm({ title: "重新加载 Discord？", message: "图标包会在 Discord 重新加载时应用。", confirmText: "重新加载" })) {
        setTimeout(reloadApp, 300);
    }
}

/** "Unknown method fs.download": the installed tweak predates in-app downloads. */
const describeError = (error: unknown) => /Unknown method/.test(errorToString(error))
    ? "请更新 Distra tweak（0.1.1 或更高版本）以下载图标包"
    : errorToString(error);

// Kept outside the page so a download carries on (and is shown) if you leave and come back.
const progress: Record<string, { done: number; total: number; error?: string } | undefined> = {};
const progressListeners = new Set<() => void>();
const notifyProgress = () => progressListeners.forEach(listener => listener());

function DownloadRow({ pack, installed, bundled, onChange }: { pack: DownloadablePack; installed: boolean; bundled: boolean; onChange: () => void }) {
    const [state, setState] = useState<PackState | null>(null);
    const [, rerender] = useState(0);
    useEffect(() => {
        const listener = () => rerender(x => x + 1);
        progressListeners.add(listener);
        return () => void progressListeners.delete(listener);
    }, []);
    useEffect(() => void packState(pack.id).then(setState), [installed]);

    const current = progress[pack.id];
    const running = current != null && current.error == null && current.done < current.total;

    const start = async () => {
        progress[pack.id] = { done: 0, total: 0 };
        notifyProgress();
        try {
            await downloadPack(pack.id, (done, total) => {
                progress[pack.id] = { done, total };
                notifyProgress();
            });
            progress[pack.id] = undefined;
            setState("installed");
            onChange();
        } catch (e) {
            progress[pack.id] = { ...(progress[pack.id] ?? { done: 0, total: 0 }), error: describeError(e) };
            setState(await packState(pack.id));
        }
        notifyProgress();
    };

    const remove = async () => {
        if (!await confirm({ title: `移除 ${pack.name}？`, message: "其文件会从 Documents/Distra/IconPacks 中删除。", confirmText: "移除", destructive: true })) return;
        if (settings.iconPack === pack.id) await select(null);
        await removePack(pack.id);
        setState("missing");
        onChange();
    };

    if (bundled && state !== "installed" && !running) {
        return <TableRow label={pack.name} subLabel={`此构建已内置 · ${pack.credit}`} icon={<Icon name="CheckmarkLargeIcon" />} />;
    }

    const subLabel = running
        ? `正在下载…… ${current!.done}/${current!.total || "?"} 个文件`
        : current?.error ? `失败：${current.error}`
            : state === "installed" ? `已下载 · 点击移除 · ${pack.credit}`
                : state === "outdated" ? `有可用更新 · 点击更新 · ${pack.credit}`
                    : state === "partial" ? `已部分下载 · 点击完成 · ${pack.credit}`
                        : `${pack.description} · ${pack.credit}`;

    return (
        <TableRow
            label={pack.name}
            subLabel={subLabel}
            icon={<Icon name={state === "installed" ? "CheckmarkLargeIcon" : "DownloadIcon"} />}
            disabled={running}
            onPress={state === "installed" ? remove : start}
        />
    );
}

export default function IconPacks() {
    useProxy(settings);
    const { value: packs, error, loading, reload } = useAsync(listIconPacks);
    const applied = getActiveIconPack();

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="Icon pack">
                    <TableRow
                        label="Discord default"
                        icon={<Icon name="ImageIcon" />}
                        trailing={settings.iconPack === null ? <Check /> : undefined}
                        onPress={() => select(null)}
                    />
                    {(packs ?? []).map(pack => (
                        <TableRow
                            key={pack.id}
                            label={pack.name}
                            subLabel={[
                                pack.source === "bundled" ? "此构建已内置" : "Documents/Distra/IconPacks",
                                applied === pack.id ? "已应用" : settings.iconPack === pack.id ? "重新加载后应用" : null,
                            ].filter(Boolean).join(" · ")}
                            icon={<Icon name="PaintPaletteIcon" />}
                            trailing={settings.iconPack === pack.id ? <Check /> : undefined}
                            onPress={() => select(pack.id)}
                        />
                    ))}
                    {error ? <TableRow label="无法列出图标包" subLabel={errorToString(error)} icon={<Icon name="ic_warning_24px" />} /> : null}
                    <TableRow label={loading ? "正在加载……" : "刷新"} icon={<Icon name="RefreshIcon" />} onPress={reload} />
                </TableRowGroup>

                <TableRowGroup title="下载">
                    {DOWNLOADABLE_PACKS.map(pack => (
                        <DownloadRow
                            key={pack.id}
                            pack={pack}
                            installed={(packs ?? []).some(installed => installed.id === pack.id && installed.source === "documents")}
                            bundled={(packs ?? []).some(installed => installed.id === pack.id && installed.source === "bundled")}
                            onChange={reload}
                        />
                    ))}
                </TableRowGroup>

                <Text variant="text-sm/medium" color="text-muted">
                    图标包会替换 Discord 的内置图片，并遵循应用的资源目录结构。你可以使用“文件”应用将其他图标包文件夹复制到 Distra/IconPacks。为旧版 Discord 制作的图标包只会替换当前仍存在的图标。
                </Text>
            </Stack>
        </ScrollView>
    );
}
