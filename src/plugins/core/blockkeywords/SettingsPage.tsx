import { ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { confirm, prompt } from "@/ui/alerts";
import { Stack, TableRow, TableRowGroup, TableSwitchRow, Text } from "@/ui/components";
import { showToast } from "@/ui/toasts";

import { compile, isInvalid } from "./matcher";
import { type BlockKeywordsSettings, settings } from "./settings";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

function validRegex(value: string) {
    try {
        new RegExp(value);
        return true;
    } catch {
        return false;
    }
}

async function addKeywords() {
    const value = await prompt({
        title: "屏蔽关键词",
        message: settings.useRegex ? "输入一个正则表达式" : "多个关键词请用英文逗号分隔",
        confirmText: "添加",
    });
    if (!value?.trim()) return;
    const entries = settings.useRegex ? [value.trim()] : value.split(",").map(part => part.trim()).filter(Boolean);
    if (settings.useRegex && !validRegex(entries[0])) return showToast("正则表达式无效", findAssetId("CircleXIcon"));
    const fresh = entries.filter(entry => !settings.keywords.includes(entry));
    if (fresh.length) settings.keywords.push(...fresh);
}

async function editKeyword(index: number) {
    const current = settings.keywords[index];
    const value = await prompt({ title: "编辑关键词", defaultValue: current, confirmText: "保存" });
    if (value === null) return;
    if (!value.trim()) return void settings.keywords.splice(index, 1);
    if (settings.useRegex && !validRegex(value.trim())) return showToast("正则表达式无效", findAssetId("CircleXIcon"));
    settings.keywords[index] = value.trim();
}

export default function SettingsPage() {
    useProxy(settings);
    compile();

    const Switch = ({ label, subLabel, field, icon }: { label: string; subLabel?: string; field: keyof BlockKeywordsSettings; icon: string }) => (
        <TableSwitchRow
            label={label}
            subLabel={subLabel}
            icon={<Icon name={icon} />}
            value={settings[field] as boolean}
            onValueChange={(value: boolean) => void ((settings as any)[field] = value)}
        />
    );

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title={`关键词（${settings.keywords.length}）`}>
                    {settings.keywords.map((keyword, index) => (
                        <TableRow
                            key={`${index}:${keyword}`}
                            label={keyword}
                            subLabel={isInvalid(keyword) ? "正则表达式无效，已忽略" : undefined}
                            icon={<Icon name={isInvalid(keyword) ? "WarningIcon" : "ChatXIcon"} />}
                            arrow
                            onPress={() => editKeyword(index)}
                        />
                    ))}
                    <TableRow label="添加关键词" icon={<Icon name="PlusSmallIcon" />} onPress={addKeywords} />
                    {settings.keywords.length ? (
                        <TableRow
                            label="全部移除"
                            icon={<Icon name="TrashIcon" />}
                            variant="danger"
                            onPress={async () => {
                                if (await confirm({ title: "移除全部关键词？", confirmText: "移除", destructive: true })) settings.keywords.splice(0);
                            }}
                        />
                    ) : null}
                </TableRowGroup>

                <TableRowGroup title="匹配规则">
                    <Switch label="正则表达式" subLabel="将每个关键词视为正则表达式（高级）" field="useRegex" icon="SlashBoxIcon" />
                    <Switch label="区分大小写" field="caseSensitive" icon="TextIcon" />
                    <Switch label="仅匹配完整单词" subLabel="普通关键词只匹配完整单词" field="wholeWords" icon="ChatIcon" />
                    <Switch label="检查嵌入内容" subLabel="包括链接预览和机器人嵌入的标题、描述及字段" field="checkEmbeds" icon="ImageIcon" />
                </TableRowGroup>

                <TableRowGroup title="选项">
                    <Switch label="忽略我自己的消息" field="ignoreOwnMessages" icon="UserIcon" />
                    <Switch
                        label="忽略匹配的新消息"
                        subLabel="匹配的消息不会即时显示或将频道标为未读。重新加载频道后，它们会以折叠状态显示。"
                        field="ignoreNewMessages"
                        icon="BellSlashIcon"
                    />
                </TableRowGroup>

                <Text variant="text-sm/medium" color="text-muted">
                    匹配的消息会折叠到 Discord 的“已屏蔽消息”中，轻点即可查看。此设置仅在本机生效。轻点关键词可编辑，清空文字即可移除。
                </Text>
            </Stack>
        </ScrollView>
    );
}
