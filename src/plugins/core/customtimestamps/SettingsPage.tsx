import { useEffect, useReducer, useRef, useState } from "react";
import { Alert, ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { Stack, TableRow, TableRowGroup, TableSwitchRow, Text, TextInput } from "@/ui/components";

import { format, formatAs } from "./format";
import { CALENDAR_KEYS, FORMAT_KEYS, type FormatKey, FORMATS, formatOf, settings } from "./settings";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

const SAMPLES: Array<{ label: string; key: FormatKey }> = [
    { label: "今天", key: "sameDay" },
    { label: "昨天", key: "lastDay" },
    { label: "上周", key: "lastWeek" },
    { label: "一个月前", key: "sameElse" },
];

/** Re-renders every second, so previews with seconds or [relative] stay current. */
function useTicker() {
    const [, tick] = useReducer(n => n + 1, 0);
    useEffect(() => {
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
    }, []);
}

function setFormat(key: FormatKey, value: string) {
    const trimmed = value.trim();
    const next = { ...settings.formats };
    if (!trimmed || trimmed === FORMATS[key].default) delete next[key];
    else next[key] = value;
    settings.formats = next;
}

function FormatEditor({ id, sampleDate }: { id: FormatKey; sampleDate: Date }) {
    const info = FORMATS[id];
    const [revision, setRevision] = useState(0);
    const value = formatOf(id);
    // Calendar formats are previewed on their own kind of date; the others on today's.
    const preview = CALENDAR_KEYS.includes(id) ? format(sampleDate, value) : formatAs(sampleDate, id);
    const custom = settings.formats[id] != null;

    const choosePreset = () => Alert.alert(info.name, "选择格式", [
        ...info.presets.map(preset => ({
            text: `${format(sampleDate, preset)}   (${preset})`,
            onPress: () => {
                setFormat(id, preset);
                setRevision(n => n + 1);
            },
        })),
        { text: "取消", style: "cancel" as const },
    ]);

    return (
        <TableRowGroup title={info.name}>
            <TableRow label={preview || " "} subLabel={info.description} icon={<Icon name="ClockIcon" />} />
            <Stack style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                <TextInput
                    key={revision}
                    placeholder={info.default}
                    defaultValue={value}
                    onChange={(text: string) => setFormat(id, text)}
                    autoCapitalize="none"
                    autoCorrect={false}
                    isClearable
                />
            </Stack>
            <TableRow label="预设" icon={<Icon name="ListBulletsIcon" />} arrow onPress={choosePreset} />
            {custom ? (
                <TableRow
                    label="恢复默认"
                    subLabel={info.default}
                    icon={<Icon name="RetryIcon" />}
                    onPress={() => {
                        setFormat(id, info.default);
                        setRevision(n => n + 1);
                    }}
                />
            ) : null}
        </TableRowGroup>
    );
}

export default function SettingsPage() {
    useProxy(settings);
    useTicker();
    // Fixed sample dates (like Equicord's demo messages), so previews don't jump between categories.
    const samples = useRef<Record<FormatKey, Date> | null>(null);
    if (!samples.current) {
        const now = Date.now();
        samples.current = Object.fromEntries(FORMAT_KEYS.map(key => [key, new Date(now + (FORMATS[key].offset ?? 0))])) as Record<FormatKey, Date>;
    }
    const dates = samples.current;

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }} keyboardShouldPersistTaps="handled">
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="预览">
                    {SAMPLES.map(sample => (
                        <TableRow
                            key={sample.key}
                            label={formatAs(dates[sample.key], "header") || " "}
                            subLabel={`${sample.label} · ${formatAs(dates[sample.key], "tooltip")}`}
                            icon={<Icon name="ChatIcon" />}
                        />
                    ))}
                </TableRowGroup>

                {(["header", "tooltip", "accessibility"] as FormatKey[]).map(key => <FormatEditor key={key} id={key} sampleDate={new Date()} />)}

                <Text variant="text-sm/medium" color="text-muted">
                    日历格式会根据消息发送时间决定 [calendar] 的显示内容。
                </Text>
                {CALENDAR_KEYS.map(key => <FormatEditor key={key} id={key} sampleDate={dates[key]} />)}

                <TableRowGroup title="消息">
                    <TableSwitchRow
                        label="<t:…> 时间戳"
                        subLabel="轻点消息中的时间戳时使用完整日期格式"
                        icon={<Icon name="ClockIcon" />}
                        value={settings.markdownTimestamps}
                        onValueChange={(value: boolean) => void (settings.markdownTimestamps = value)}
                    />
                </TableRowGroup>

                <Text variant="text-sm/medium" color="text-muted">
                    格式遵循 moment.js 规则。HH:mm:ss 为 24 小时制，h:mm A 为 12 小时制，LT / LTS 为本地时间，L / LL / LLL / LLLL 为日期，ddd / dddd 为星期。也可使用 DD.MM.YYYY。[方括号] 内的文字原样显示。[calendar] 根据上方格式显示今天、昨天等日期，[relative] 显示“4 小时前”等相对时间。重新打开聊天即可刷新屏幕上的消息。
                </Text>
            </Stack>
        </ScrollView>
    );
}
