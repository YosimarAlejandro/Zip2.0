import { useState } from "react";
import type { CompressionLevel } from "../types/compressionLevel";

export interface UserSettings {
    defaultCompressionLevel: CompressionLevel;
    defaultConvertToWebP: boolean;
    optimizeBeforeZip: boolean;
    showCompletionToast: boolean;
}

const SETTINGS_KEY = "zipflow-user-settings-v1";

export const DEFAULT_USER_SETTINGS: UserSettings = {
    defaultCompressionLevel: "medium",
    defaultConvertToWebP: false,
    optimizeBeforeZip: true,
    showCompletionToast: true,
};

export function readUserSettings(): UserSettings {
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return DEFAULT_USER_SETTINGS;
        const parsed = JSON.parse(raw) as Partial<UserSettings>;
        const lvl = parsed.defaultCompressionLevel;
        return {
            defaultCompressionLevel:
                lvl === "low" || lvl === "medium" || lvl === "high"
                    ? lvl
                    : "medium",
            defaultConvertToWebP: Boolean(parsed.defaultConvertToWebP),
            optimizeBeforeZip:
                typeof parsed.optimizeBeforeZip === "boolean"
                    ? parsed.optimizeBeforeZip
                    : true,
            showCompletionToast:
                typeof parsed.showCompletionToast === "boolean"
                    ? parsed.showCompletionToast
                    : true,
        };
    } catch {
        return DEFAULT_USER_SETTINGS;
    }
}

export default function useUserSettings() {
    const [settings, setSettings] = useState<UserSettings>(readUserSettings);

    const updateSettings = (next: UserSettings) => {
        setSettings(next);
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    };

    return {
        settings,
        updateSettings,
    };
}
