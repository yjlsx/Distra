import { useEffect, useReducer } from "react";
import { ScrollView } from "react-native";

import { useProxy } from "@/core/storage";
import { findAssetId } from "@/lib/assets";
import { redrawMessageList } from "@/lib/rowRedraw";
import { findByStoreName } from "@/metro";
import { confirm } from "@/ui/alerts";
import { Stack, TableRow, TableRowGroup, TableRowTrailingText, TableSwitchRow, Text } from "@/ui/components";
import { showToast } from "@/ui/toasts";

import { showMessage } from "./actions";
import { clearHidden, hiddenMessages, onHiddenChanged, setRemember, settings } from "./store";

const Icon = ({ name }: { name: string }) => <TableRow.Icon source={findAssetId(name)} />;

const ChannelStore = findByStoreName("ChannelStore");
const UserStore = findByStoreName("UserStore");
const MessageStore = findByStoreName("MessageStore");

const DISCORD_EPOCH = 1420070400000;
const sentAt = (id: string) => new Date(Math.floor(Number(id) / 4194304) + DISCORD_EPOCH);
const newerFirst = (a: string, b: string) => b.length - a.length || (b > a ? 1 : b < a ? -1 : 0);

function channelName(channelId: string) {
    const channel = ChannelStore?.getChannel?.(channelId);
    if (!channel) return "未知频道";
    if (channel.name) return `#${channel.name}`;
    const users = (channel.recipients ?? []).map((id: string) => UserStore?.getUser?.(id)).filter(Boolean);
    return users.length ? users.map((user: any) => user.globalName ?? user.username).join(", ") : "私信";
}

function authorOf(channelId: string, id: string) {
    const message = MessageStore?.getMessage?.(channelId, id) ?? MessageStore?.getMessages?.(channelId)?.get?.(id);
    return message?.author ? message.author.globalName ?? message.author.username : undefined;
}

const LIST_LIMIT = 50;

export default function SettingsPage() {
    useProxy(settings);
    const [, rerender] = useReducer(n => n + 1, 0);
    useEffect(() => onHiddenChanged(rerender), []);
    const list = hiddenMessages();
    const newest = [...list].sort((a, b) => newerFirst(a.id, b.id)).slice(0, LIST_LIMIT);

    return (
        <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <TableRowGroup title="隐藏的消息">
                    <TableSwitchRow
                        label="记住隐藏的消息"
                        subLabel={settings.remember ? "在本机按账号保存，重启后仍有效" : "仅隐藏到应用重启前"}
                        icon={<Icon name="DownloadIcon" />}
                        value={settings.remember}
                        onValueChange={(value: boolean) => setRemember(value)}
                    />
                    <TableRow
                        label={settings.remember ? "已保存" : "本次启动后隐藏的消息"}
                        icon={<Icon name="EyeSlashIcon" />}
                        trailing={<TableRowTrailingText text={`${list.length} 条消息`} />}
                    />
                    <TableRow
                        label="清空隐藏列表"
                        icon={<Icon name="TrashIcon" />}
                        variant="danger"
                        disabled={!list.length}
                        onPress={async () => {
                            if (!list.length) return;
                            if (!await confirm({ title: "清空隐藏列表？", message: "该账号隐藏的所有消息都将重新显示。", confirmText: "清空", destructive: true })) return;
                            redrawMessageList(clearHidden());
                            showToast("已清空隐藏列表", findAssetId("CheckmarkLargeIcon"));
                        }}
                    />
                </TableRowGroup>

                {newest.length ? (
                    <TableRowGroup title={list.length > LIST_LIMIT ? `最近 ${LIST_LIMIT} 条` : "轻点以重新显示"}>
                        {newest.map(({ id, channelId }) => {
                            const author = authorOf(channelId, id);
                            return (
                                <TableRow
                                    key={id}
                                    label={author ? `${author} · ${channelName(channelId)}` : channelName(channelId)}
                                    subLabel={sentAt(id).toLocaleString()}
                                    icon={<Icon name="EyeIcon" />}
                                    onPress={() => showMessage(id, channelId)}
                                />
                            );
                        })}
                    </TableRowGroup>
                ) : null}

                <Text variant="text-sm/medium" color="text-muted">
                    长按消息并选择“隐藏消息”。仅在本机隐藏，其他人仍能看到。轻点隐藏的消息，或长按选择“显示消息”即可恢复。
                </Text>
            </Stack>
        </ScrollView>
    );
}
