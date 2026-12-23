// The ranks, from Equicord's FriendshipRanks (GPL-3.0-or-later, by Samwich). The icons are its artwork
// redrawn as plain SVGs (icons/*.svg) and rendered to PNG for the badge images:
//   rsvg-convert -w 72 -h 72 icons/<rank>.svg | magick - -strip icons/<rank>.png

import besties from "./icons/besties.png";
import blooming from "./icons/blooming.png";
import burning from "./icons/burning.png";
import fighter from "./icons/fighter.png";
import royal from "./icons/royal.png";
import sprout from "./icons/sprout.png";
import star from "./icons/star.png";

export interface Rank {
    id: string;
    title: string;
    description: string;
    /** Days of friendship needed. */
    days: number;
    /** `days`, for people. */
    after: string;
    icon: string;
}

export const ranks: Rank[] = [
    { id: "sprout", title: "萌芽", description: "你们的友谊刚刚开始", days: 0, after: "刚成为好友", icon: sprout },
    { id: "blooming", title: "绽放", description: "你们越来越熟悉彼此了！", days: 30, after: "1 个月", icon: blooming },
    { id: "burning", title: "炽热", description: "你们的友谊正在迅速升温", days: 90, after: "3 个月", icon: burning },
    { id: "fighter", title: "战友", description: "你们的友谊很牢固", days: 182.5, after: "6 个月", icon: fighter },
    { id: "star", title: "星光", description: "你们已经相伴了一整年", days: 365, after: "1 年", icon: star },
    { id: "royal", title: "挚友", description: "你们一起经历了风风雨雨", days: 730, after: "2 年", icon: royal },
    { id: "besties", title: "知己", description: "五年了，你们依然亲密无间！", days: 1826.25, after: "5 年", icon: besties },
];

const DAY = 24 * 60 * 60 * 1000;

export const daysSince = (since: string | number | Date) => (Date.now() - new Date(since).getTime()) / DAY;

/** The highest rank reached after `days` of friendship. */
export function rankFor(days: number): Rank | undefined {
    if (!Number.isFinite(days) || days < 0) return undefined;
    let reached: Rank | undefined;
    for (const rank of ranks) if (days >= rank.days) reached = rank;
    return reached;
}

export function formatDuration(days: number): string {
    if (days < 1) return "不到一天";
    if (days < 30) return `${Math.floor(days)} 天`;
    const months = Math.max(1, Math.floor(days / 30.4375));
    if (months < 12) return `${months} 个月`;
    const years = Math.floor(months / 12);
    const rest = months % 12;
    return rest ? `${years} 年 ${rest} 个月` : `${years} 年`;
}
