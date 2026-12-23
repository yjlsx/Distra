import { ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { Stack, TableRadioGroup, TableRadioRow, TableRow, TableRowGroup, TableSwitchRow, Text } from "@/ui/components";

import type { PaletteId } from "./palettes";
import { hasNativeHook } from "./render";
import { type CodeBlockSettings, settings } from "./settings";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

function Switch({ label, subLabel, field, icon, disabled }: { label: string; subLabel?: string; field: keyof CodeBlockSettings; icon: string; disabled?: boolean }) {
    return (
        <TableSwitchRow
            label={label}
            subLabel={subLabel}
            icon={<Icon name={icon} />}
            value={settings[field]}
            disabled={disabled}
            onValueChange={(value: boolean) => void ((settings as any)[field] = value)}
        />
    );
}

export default function SettingsPage() {
    useProxy(settings);
    const native = hasNativeHook();
    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="高亮">
                    <Switch label="语法高亮" subLabel="按三个反引号后的语言标识（如 js、py、sh、json、ansi）为代码着色" field="highlight" icon="PaintPaletteIcon" />
                    {!native && (
                        <Switch
                            label="代码字体"
                            subLabel="使用等宽字体显示高亮代码。旧版加载器缺少代码块支持时，iOS 会为每个着色的词单独绘制行内代码，产生小间隙和背景。"
                            field="monospace"
                            icon="TextIcon"
                            disabled={!settings.highlight}
                        />
                    )}
                </TableRowGroup>
                <TableRadioGroup title="配色" value={settings.palette} onChange={(value: PaletteId) => void (settings.palette = value)}>
                    <TableRadioRow label="Discord" subLabel="使用当前主题对应的 Discord 桌面版代码配色（深色、更深、午夜或浅色）" value="discord" />
                    <TableRadioRow label="VS Code" subLabel="采用 ShikiCodeblocks 风格的 Dark+ / Light+ 配色" value="vscode" />
                    <TableRadioRow label="GitHub" subLabel="使用 GitHub 的语法高亮配色" value="github" />
                    <TableRadioRow label="主题" subLabel="根据当前主题的强调色生成，支持自定义主题" value="theme" />
                </TableRadioGroup>
                <TableRowGroup title="语言标签">
                    <Switch
                        label="语言标题栏"
                        subLabel={native ? "在代码框顶部显示语言栏" : "在指定了语言的代码块上方显示小标签"}
                        field="header"
                        icon="TagIcon"
                    />
                    <Switch label="显示语言全名" subLabel={'例如将“js”显示为“JavaScript”'} field="fullName" icon="InfoIcon" disabled={!settings.header} />
                </TableRowGroup>
                <TableRowGroup title="复制">
                    {!native && <Switch label="轻点复制" subLabel="轻点标签或高亮代码即可复制整个代码块" field="tapToCopy" icon="CopyIcon" />}
                    <Switch label="在消息菜单中显示“复制代码”" subLabel="长按包含代码的消息即可复制代码块" field="copyMenu" icon="CopyIcon" />
                </TableRowGroup>
                <Text variant="text-xs/medium" color="text-muted" style={{ textAlign: "center" }}>
                    {native
                        ? "在 Discord 原生代码框内为代码着色。长行自动换行，超长代码块按原样显示。"
                        : "当前加载器无法在原生代码框内着色，高亮代码会按彩色消息文本显示并自动换行。超长代码块仍使用原生代码框。"}
                </Text>
            </Stack>
        </ScrollView>
    );
}
