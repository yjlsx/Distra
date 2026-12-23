// Themes bundled with Distra. Tapping one adds it to your themes and applies it.

import { useState } from "react";
import { Alert, Linking, ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { addFromLibrary, LIBRARY, type LibraryTheme, selectTheme, themeState } from "@/lib/themes";
import { describeTheme } from "@/lib/themes/parser";
import { errorToString } from "@/lib/utils";
import { Stack, TableRow, TableRowGroup, Text, TextInput } from "@/ui/components";
import { themeText } from "@/ui/i18n/zh-Hans";
import { findAssetId } from "@/lib/assets";
import { showToast } from "@/ui/toasts";

import { describe, Swatches } from "./Themes";

const Check = () => <TableRow.Icon source={findAssetId("CheckmarkLargeIcon")} />;
const libraryId = (entry: LibraryTheme) => `library:${entry.id}`;

const entries = LIBRARY.map(entry => {
    try {
        const original = describeTheme(entry.manifest);
        const info = { ...original, ...themeText[libraryId(entry)] };
        return { entry, info, original };
    } catch {
        return null;
    }
}).filter(item => item !== null);

function apply(entry: LibraryTheme, name: string) {
    try {
        const theme = addFromLibrary(entry);
        if (themeState.selected === theme.id) return selectTheme(null);
        selectTheme(theme.id);
        showToast(`已应用 ${name}`);
    } catch (e) {
        Alert.alert("主题应用失败", errorToString(e));
    }
}

function details(entry: LibraryTheme, info: ReturnType<typeof describeTheme>) {
    Alert.alert(info.name, [info.description, `${describe(info)}\n许可证：${entry.license}`].filter(Boolean).join("\n\n"), [
        { text: "应用", onPress: () => apply(entry, info.name) },
        { text: "打开源代码", onPress: () => Linking.openURL(entry.source) },
        { text: "关闭", style: "cancel" },
    ]);
}

export default function ThemeLibrary() {
    useProxy(themeState);
    const [query, setQuery] = useState("");
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const visible = entries.filter(({ entry, info, original }) => {
        const haystack = [info.name, info.description, original.name, original.description, entry.author, info.format].join(" ").toLowerCase();
        return words.every(word => haystack.includes(word));
    });

    const row = ({ entry, info }: (typeof entries)[number]) => (
        <TableRow
            key={entry.id}
            label={info.name}
            subLabel={describe({ ...info, authors: info.authors.length ? info.authors : [{ name: entry.author }] })}
            icon={<Swatches colors={info.swatches} />}
            trailing={themeState.selected === libraryId(entry) ? <Check /> : undefined}
            onPress={() => apply(entry, info.name)}
            onLongPress={() => details(entry, info)}
        />
    );

    const official = visible.filter(({ entry }) => entry.official);
    const community = visible.filter(({ entry }) => !entry.official);

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }} keyboardShouldPersistTaps="handled">
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TextInput placeholder="搜索主题" size="md" isClearable defaultValue={query} onChange={(value: string) => setQuery(value)} />
                {official.length ? <TableRowGroup title="为 Distra 制作">{official.map(row)}</TableRowGroup> : null}
                {community.length ? <TableRowGroup title="社区">{community.map(row)}</TableRowGroup> : null}
                <Text variant="text-sm/medium" color="text-muted">
                    点击主题应用，再次点击可恢复 Discord 配色，长按可查看详情。社区主题遵循作者的许可证（MIT 或 BSD），其中许多为旧版 Discord 制作，Distra 会将其配色映射到当前设计。
                </Text>
            </Stack>
        </ScrollView>
    );
}
