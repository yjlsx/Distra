import { useEffect, useRef, useState } from "react";
import { ScrollView, View } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { confirm, prompt } from "@/ui/alerts";
import { findProp } from "@/metro/common";
import { Card, Stack, TableRadioGroup, TableRadioRow, TableRow, TableRowGroup, TableSwitchRow, Text, TextInput } from "@/ui/components";
import { showToast } from "@/ui/toasts";

import {
    adjustment, applyFonts, autoMatch, checkNativeSupport, describeFaces, faceFor, googleFontId, groupFont, installFontFromUrl,
    installGoogleFont, nativeSupport, refreshAutoMatch, removeFont, searchGoogleFonts, SUGGESTED, supports, weightsOf,
} from "./fonts";
import { type FontAdjust, type FontGroup, type InstalledFont, settings } from "./settings";

const Slider = findProp("Slider") as React.ComponentType<any>;

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;
const SAMPLE = "敏捷的棕色狐狸跃过懒狗。The quick brown fox jumps over the lazy dog. 0123456789";
const CODE_SAMPLE = "const fox = jump(over, lazyDog);\nreturn fox.speed * 2;";

const errorText = (e: unknown) => String((e as Error)?.message ?? e).replace(/^\w+Error: /, "");

async function apply() {
    try {
        const problems = await applyFonts();
        if (problems.length) showToast(problems[0], findAssetId("ic_warning_24px"));
    } catch (e) {
        showToast(`无法应用字体：${errorText(e)}`, findAssetId("ic_warning_24px"));
    }
}

/** Sample text in a group's font, with its size, weight and line spacing (as React Native text gets them). */
function Preview({ group, adjust }: { group: FontGroup; adjust: FontAdjust }) {
    const font = groupFont(group);
    const code = group === "code";
    let style: Record<string, unknown> | undefined;
    if (font) {
        // The preview names the face itself, which the tweak doesn't resize: sizes are applied here.
        const { scale, lineHeight } = adjustment(group, adjust);
        const [fontSize, height] = code ? [14, 18] : [16, 20];
        style = { fontFamily: faceFor(font, 500, adjust).postScriptName, fontSize: fontSize * scale, lineHeight: height * lineHeight };
    }
    return (
        <Text variant={code ? "text-sm/medium" : "text-md/medium"} color="text-default" style={style}>
            {code ? CODE_SAMPLE : SAMPLE}
        </Text>
    );
}

function SliderField(props: { label: string; value: number; display: string; min: number; max: number; step: number; onChange(value: number): void }) {
    return (
        <Stack spacing={4}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text variant="text-md/medium" color="text-default">{props.label}</Text>
                <Text variant="text-md/medium" color="text-muted">{props.display}</Text>
            </View>
            <Slider
                value={props.value}
                minimumValue={props.min}
                maximumValue={props.max}
                step={props.step}
                onValueChange={(value: number) => props.onChange(Math.round(value / props.step) * props.step)}
            />
        </Stack>
    );
}

const percent = (value: number) => `${Math.round(value)}%`;
const signed = (value: number) => (value > 0 ? `+${value}` : String(value));

/** Size, weight and line spacing of the text or code font, with a live preview. */
function Adjustments({ group, adjust, onChange }: { group: FontGroup; adjust: FontAdjust; onChange(change: Partial<FontAdjust>): void }) {
    const font = groupFont(group);
    if (!font) return null;
    const weights = weightsOf(font);
    const matched = autoMatch[group];
    const canScale = supports("scale");
    const what = group === "text" ? "正文" : "代码";
    return (
        <Stack spacing={12}>
            {canScale && supports("metrics") ? (
                <TableRowGroup title={`${what}字体：${font.name}`}>
                    <TableSwitchRow
                        label="匹配 gg sans 的字号"
                        subLabel={matched
                            ? `将 ${font.name} 缩放至 ${percent(matched.scale * 100)}，使字形宽高和聊天行距接近 Discord 的默认字体`
                            : "缩放字体，使字形宽高接近 Discord 的默认字体"}
                        icon={<Icon name="TextIcon" />}
                        value={adjust.match}
                        onValueChange={(value: boolean) => onChange({ match: value })}
                    />
                </TableRowGroup>
            ) : null}
            <Card>
                <Stack spacing={16}>
                    {canScale || supports("metrics") ? null : <Text variant="text-md/semibold" color="text-default">{`${what}字体：${font.name}`}</Text>}
                    <Preview group={group} adjust={adjust} />
                    {canScale ? (
                        <SliderField
                            label={adjust.match ? "字号（匹配后）" : "字号"}
                            value={adjust.size}
                            display={percent(adjust.size)}
                            min={70}
                            max={130}
                            step={1}
                            onChange={size => onChange({ size })}
                        />
                    ) : null}
                    <SliderField
                        label="行距"
                        value={adjust.spacing}
                        display={percent(adjust.spacing)}
                        min={80}
                        max={200}
                        step={5}
                        onChange={spacing => onChange({ spacing })}
                    />
                    {weights.length > 1 ? (
                        // Positions 0-4 for -200 to +200: Discord's Slider drops a value of 0.
                        <SliderField
                            label="字重"
                            value={adjust.weight / 100 + 2}
                            display={`${signed(adjust.weight)} · 常规 ${faceFor(font, 400, adjust).weight}，粗体 ${faceFor(font, 700, adjust).weight}`}
                            min={0}
                            max={4}
                            step={1}
                            onChange={position => onChange({ weight: (position - 2) * 100 })}
                        />
                    ) : null}
                    {canScale ? null : (
                        <Text variant="text-sm/medium" color="text-muted">
                            调整字号和聊天行距需要更新 Distra 加载器。其他界面的行距设置已经生效。
                        </Text>
                    )}
                </Stack>
            </Card>
        </Stack>
    );
}

function Unsupported() {
    return (
        <TableRowGroup title="字体加载器">
            <TableRow
                label="需要更新 Distra 加载器"
                subLabel="当前加载器尚不支持注册自定义字体。请安装新版 Distra 加载器或 IPA，再返回此页。"
                icon={<Icon name="ic_warning_24px" />}
            />
        </TableRowGroup>
    );
}

export default function SettingsPage() {
    useProxy(settings);
    const [support, setSupport] = useState(nativeSupport);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<{ family: string; authors: string[] }[] | null>(null);
    const [busy, setBusy] = useState<string | null>(null);
    const [draft, setDraft] = useState<Partial<Record<FontGroup, FontAdjust>>>({});
    const [, setMeasured] = useState(0);
    const searchId = useRef(0);
    const commitTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        void (support === "unknown" ? checkNativeSupport() : Promise.resolve(support)).then(result => {
            setSupport(result);
            if (result === "ok") void refreshAutoMatch().then(() => setMeasured(n => n + 1));
        });
        return () => clearTimeout(commitTimer.current);
    }, []);

    useEffect(() => {
        const text = query.trim();
        const id = ++searchId.current;
        if (!text) return void setResults(null);
        const timer = setTimeout(() => {
            searchGoogleFonts(text)
                .then(found => id === searchId.current && setResults(found))
                .catch(e => id === searchId.current && (setResults([]), showToast(errorText(e), findAssetId("ic_warning_24px"))));
        }, 350);
        return () => clearTimeout(timer);
    }, [query]);

    if (support === "missing") {
        return (
            <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
                <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}><Unsupported /></Stack>
            </ScrollView>
        );
    }

    const fonts = Object.values(settings.fonts).sort((a, b) => a.name.localeCompare(b.name));
    const adjustOf = (group: FontGroup) => draft[group] ?? settings.adjust[group];

    // Sliders update the preview at once and save (and apply) when they settle.
    const changeAdjust = (group: FontGroup, change: Partial<FontAdjust>) => {
        setDraft(current => {
            const next = { ...current, [group]: { ...(current[group] ?? settings.adjust[group]), ...change } };
            clearTimeout(commitTimer.current);
            commitTimer.current = setTimeout(() => {
                for (const key of Object.keys(next) as FontGroup[]) settings.adjust[key] = next[key]!;
                setDraft({});
                void apply().then(() => setMeasured(n => n + 1));
            }, 400);
            return next;
        });
    };

    const install = async (label: string, run: () => Promise<InstalledFont>, select: boolean) => {
        if (busy) return;
        setBusy(label);
        try {
            const font = await run();
            if (select) {
                if (font.monospace) settings.code = font.id;
                else settings.text = font.id;
            }
            await apply();
            showToast(`已安装 ${font.name}`, findAssetId("CheckmarkLargeIcon"));
        } catch (e) {
            showToast(errorText(e), findAssetId("ic_warning_24px"));
        } finally {
            setBusy(null);
        }
    };

    const installFromLink = async () => {
        const url = await prompt({ title: "安装字体", message: ".ttf 或 .otf 文件链接", confirmText: "安装" });
        if (url) void install(url, () => installFontFromUrl(url), true);
    };

    const choose = (field: "text" | "code", value: string) => {
        settings[field] = value || null;
        void apply();
    };

    const familyRow = (family: string, subLabel?: string) => {
        const installed = settings.fonts[googleFontId(family)];
        return (
            <TableRow
                key={family}
                label={family}
                subLabel={busy === family ? "正在安装……" : installed ? "已安装" : subLabel}
                icon={<Icon name={installed ? "CheckmarkLargeIcon" : "DownloadIcon"} />}
                disabled={!!busy || !!installed}
                onPress={() => void install(family, () => installGoogleFont(family), true)}
            />
        );
    };

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRadioGroup title="正文字体" value={settings.text ?? ""} onChange={(value: string) => choose("text", value)}>
                    <TableRadioRow label="Discord 默认（gg sans）" value="" />
                    {fonts.map(font => <TableRadioRow key={font.id} label={font.name} subLabel={describeFaces(font)} value={font.id} />)}
                </TableRadioGroup>

                <TableRadioGroup title="代码字体" value={settings.code ?? ""} onChange={(value: string) => choose("code", value)}>
                    <TableRadioRow label="Discord 默认（gg mono）" value="" />
                    <TableRadioRow label="与正文字体相同" value="text" />
                    {fonts.filter(font => font.monospace).map(font => <TableRadioRow key={font.id} label={font.name} subLabel={describeFaces(font)} value={font.id} />)}
                </TableRadioGroup>

                {groupFont("text") || groupFont("code") ? null : (
                    <Card>
                        <Stack spacing={8}>
                            <Preview group="text" adjust={adjustOf("text")} />
                            <Preview group="code" adjust={adjustOf("code")} />
                        </Stack>
                    </Card>
                )}
                <Adjustments group="text" adjust={adjustOf("text")} onChange={change => changeAdjust("text", change)} />
                <Adjustments group="code" adjust={adjustOf("code")} onChange={change => changeAdjust("code", change)} />

                <TableRowGroup title="选项">
                    <TableSwitchRow
                        label="同时替换标题字体"
                        subLabel="同时替换 Discord 用于大标题的粗体字体"
                        icon={<Icon name="TextIcon" />}
                        value={settings.headings}
                        onValueChange={(value: boolean) => {
                            settings.headings = value;
                            void apply();
                        }}
                    />
                </TableRowGroup>

                <TableRadioGroup
                    title="应用范围"
                    value={settings.scope}
                    onChange={(value: "app" | "messages") => {
                        settings.scope = value;
                        void apply();
                    }}
                >
                    <TableRadioRow label="全部界面" subLabel="消息及应用的其他界面" value="app" />
                    <TableRadioRow label="仅消息" subLabel="仅替换聊天中的原生文本，菜单和设置仍用默认字体" value="messages" />
                </TableRadioGroup>

                <TableRowGroup title="添加字体">
                    <TableRow label="从链接安装" subLabel=".ttf 或 .otf 文件" icon={<Icon name="LinkIcon" />} disabled={!!busy} onPress={installFromLink} />
                </TableRowGroup>

                <Stack spacing={8}>
                    <TextInput placeholder="搜索 Google Fonts" size="md" isClearable defaultValue={query} onChange={(value: string) => setQuery(value)} />
                    {results ? (
                        <TableRowGroup title="Google Fonts">
                            {results.length
                                ? results.map(font => familyRow(font.family, font.authors.length ? `作者：${font.authors.join(", ")}` : undefined))
                                : <TableRow label="未找到字体" icon={<Icon name="MagnifyingGlassIcon" />} />}
                        </TableRowGroup>
                    ) : (
                        <TableRowGroup title="Google Fonts 热门字体">
                            {SUGGESTED.map(family => familyRow(family))}
                        </TableRowGroup>
                    )}
                </Stack>

                {fonts.length ? (
                    <TableRowGroup title="已安装">
                        {fonts.map(font => (
                            <TableRow
                                key={font.id}
                                label={font.name}
                                subLabel={`${font.source === "google" ? "Google Fonts" : "来自链接"} · ${describeFaces(font)}`}
                                icon={<Icon name="TrashIcon" />}
                                onPress={async () => {
                                    if (await confirm({ title: `移除 ${font.name}？`, confirmText: "移除", destructive: true })) await removeFont(font.id);
                                }}
                            />
                        ))}
                    </TableRowGroup>
                ) : null}

                <Text variant="text-sm/medium" color="text-muted">
                    新字体、字号、字重和行距会在文本重绘时生效。从多任务界面关闭并重新打开 Discord，即可刷新所有文字。Distra 会在启动时加载字体，停用此插件可恢复默认字体。
                </Text>
            </Stack>
        </ScrollView>
    );
}
