import { isSafeMode } from "@/core/loader";
import { settings } from "@/core/settings";
import { useProxy } from "@/core/storage";
import { t } from "@/ui/i18n/zh-Hans";

import { registerSection } from ".";

export function registerDistraSection() {
    registerSection("Distra", [
        {
            key: "DISTRA",
            title: () => "Distra",
            icon: "ic_badge_staff",
            render: () => import("@/ui/pages/General"),
            useTrailing: () => isSafeMode() ? "安全模式" : DISTRA_VERSION,
        },
        {
            key: "DISTRA_PLUGINS",
            title: () => t("Plugins"),
            icon: "PuzzlePieceIcon",
            render: () => import("@/ui/pages/Plugins"),
        },
        {
            key: "DISTRA_PLUGIN_LIBRARY",
            title: () => t("Plugin Library"),
            icon: "AppsIcon",
            render: () => import("@/ui/pages/PluginLibrary"),
        },
        {
            key: "DISTRA_THEMES",
            title: () => t("Themes"),
            icon: "PaintbrushThinIcon",
            render: () => import("@/ui/pages/Themes"),
        },
        {
            key: "DISTRA_THEME_LIBRARY",
            title: () => t("Theme Library"),
            icon: "GridSquareIcon",
            render: () => import("@/ui/pages/ThemeLibrary"),
        },
        {
            key: "DISTRA_ICON_PACKS",
            title: () => t("Icon Packs"),
            icon: "PaintPaletteIcon",
            render: () => import("@/ui/pages/IconPacks"),
        },
        {
            key: "DISTRA_APP_ICON",
            title: () => t("App Icon"),
            icon: "ImageIcon",
            render: () => import("@/ui/pages/AppIcon"),
        },
        {
            key: "DISTRA_DEVELOPER",
            title: () => t("Developer"),
            icon: "WrenchIcon",
            render: () => import("@/ui/pages/Developer"),
            usePredicate: () => useProxy(settings).developerSettings,
        },
    ]);
}
