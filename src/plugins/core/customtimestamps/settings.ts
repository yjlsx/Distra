import { createFileStorage } from "@/core/storage";

export type FormatKey = "header" | "tooltip" | "accessibility" | "sameDay" | "lastDay" | "lastWeek" | "sameElse";

export interface FormatInfo {
    name: string;
    description: string;
    default: string;
    presets: string[];
    /** How far back the preview date for this format is (calendar formats). */
    offset?: number;
}

const DAY = 24 * 60 * 60 * 1000;

/** Equicord's formats, minus compact mode (Discord mobile has no compact message layout). */
export const FORMATS: Record<FormatKey, FormatInfo> = {
    header: {
        name: "消息标题",
        description: "显示在作者名字旁",
        default: "[calendar]",
        presets: ["[calendar]", "LT", "HH:mm", "HH:mm:ss", "h:mm:ss A", "L LT", "[relative]"],
    },
    tooltip: {
        name: "完整日期",
        description: "轻点时间戳或“已编辑”标签时显示，也用于消息中的 <t:…> 时间戳",
        default: "LLLL • [relative]",
        presets: ["LLLL • [relative]", "LLLL", "dddd, D MMMM YYYY HH:mm:ss", "YYYY-MM-DD HH:mm:ss", "[calendar] • [relative]"],
    },
    accessibility: {
        name: "屏幕阅读器",
        description: "VoiceOver 朗读时间戳时使用的格式",
        default: "[calendar]",
        presets: ["[calendar]", "LLLL", "LLL"],
    },
    sameDay: {
        name: "今天",
        description: "今天的消息使用的 [calendar] 格式",
        default: "[今天] HH:mm:ss",
        presets: ["[今天] HH:mm:ss", "[今天] LT", "LT", "HH:mm", "[relative]"],
        offset: 0,
    },
    lastDay: {
        name: "昨天",
        description: "昨天的消息使用的 [calendar] 格式",
        default: "[昨天] HH:mm:ss",
        presets: ["[昨天] HH:mm:ss", "[昨天] LT", "[昨天] HH:mm"],
        offset: -DAY,
    },
    lastWeek: {
        name: "上周",
        description: "过去六天的消息使用的 [calendar] 格式",
        default: "ddd DD.MM.YYYY HH:mm:ss",
        presets: ["ddd DD.MM.YYYY HH:mm:ss", "dddd LT", "ddd HH:mm", "L LT"],
        // A full week back would already be an "older" date a second later.
        offset: -6 * DAY,
    },
    sameElse: {
        name: "更早",
        description: "更早的消息使用的 [calendar] 格式",
        default: "ddd DD.MM.YYYY HH:mm:ss",
        presets: ["ddd DD.MM.YYYY HH:mm:ss", "L LT", "YYYY-MM-DD HH:mm", "D MMM YYYY", "[relative]"],
        offset: -31 * DAY,
    },
};

export const FORMAT_KEYS = Object.keys(FORMATS) as FormatKey[];
export const CALENDAR_KEYS: FormatKey[] = ["sameDay", "lastDay", "lastWeek", "sameElse"];

export interface TimestampSettings {
    formats: Partial<Record<FormatKey, string>>;
    /** Also rewrite <t:…> timestamps' tap text in message content. */
    markdownTimestamps: boolean;
}

export const defaults: TimestampSettings = { formats: {}, markdownTimestamps: true };

export let settings: TimestampSettings = { ...defaults, formats: {} };

export async function loadSettings() {
    settings = await createFileStorage<TimestampSettings>("plugins/data/core-customtimestamps.json", defaults);
    settings.formats ??= {};
}

export const formatOf = (key: FormatKey) => settings.formats?.[key] || FORMATS[key].default;
