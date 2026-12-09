import { useState } from "react";
import Swal from "sweetalert2";
import { Bell, Paintbrush, FileText, Save, Trash2, RotateCcw } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { useTheme, type ThemeMode } from "../../context/ThemeContext";
import useUserSettings, {
    DEFAULT_USER_SETTINGS,
    type UserSettings,
} from "../../hooks/useUserSettings";
import type { CompressionLevel } from "../../types/compressionLevel";

export default function Configuracion() {
    const { themeMode, setThemeMode } = useTheme();
    const { settings, updateSettings } = useUserSettings();

    const [draft, setDraft] = useState<UserSettings>(settings);
    const [selectedTheme, setSelectedTheme] = useState<ThemeMode>(themeMode);

    const handleSave = async () => {
        setThemeMode(selectedTheme);
        updateSettings(draft);

        await Swal.fire({
            title: "Ajustes guardados",
            text: "Tus preferencias de apariencia y optimización se aplicaron correctamente.",
            icon: "success",
            confirmButtonColor: "#0284c7",
        });
    };

    const handleResetDefaults = async () => {
        setSelectedTheme("light");
        setThemeMode("light");
        setDraft(DEFAULT_USER_SETTINGS);
        updateSettings(DEFAULT_USER_SETTINGS);

        await Swal.fire({
            title: "Valores restaurados",
            text: "Se restablecieron las preferencias predeterminadas.",
            icon: "info",
            confirmButtonColor: "#0284c7",
        });
    };

    const handleClearLocalHistory = async () => {
        const res = await Swal.fire({
            title: "¿Limpiar historial local?",
            text: "Borra las estadísticas guardadas únicamente en este navegador (no afecta tu cuenta de Supabase).",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#64748b",
            confirmButtonText: "Sí, limpiar",
            cancelButtonText: "Cancelar",
        });

        if (res.isConfirmed) {
            localStorage.removeItem("zipflow-local-history");
            await Swal.fire({
                title: "Historial local limpio",
                icon: "success",
                confirmButtonColor: "#0284c7",
            });
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-3xl mx-auto pb-20 px-4">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Ajustes de ZipFlow
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Personaliza tu tema visual y valores predeterminados de compresión.
                    </p>
                </div>

                {/* Sección Apariencia */}
                <SettingSection icon={<Paintbrush size={20} />} title="Apariencia">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                        <div>
                            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                Tema visual
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Cambia entre modo claro, oscuro o automático del sistema.
                            </p>
                        </div>
                        <select
                            value={selectedTheme}
                            onChange={(e) => {
                                const mode = e.target.value as ThemeMode;
                                setSelectedTheme(mode);
                                setThemeMode(mode);
                            }}
                            className="bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-3.5 py-2 text-sm text-gray-800 dark:text-gray-200"
                        >
                            <option value="system">Sistema</option>
                            <option value="light">Claro</option>
                            <option value="dark">Oscuro</option>
                        </select>
                    </div>
                </SettingSection>

                {/* Sección Notificaciones */}
                <SettingSection icon={<Bell size={20} />} title="Avisos en pantalla">
                    <ToggleOption
                        title="Notificación al terminar"
                        description="Mostrar aviso discreto con el % ahorrado al finalizar cada proceso."
                        checked={draft.showCompletionToast}
                        onChange={(val) =>
                            setDraft({ ...draft, showCompletionToast: val })
                        }
                    />
                </SettingSection>

                {/* Sección Preferencias de Compresión */}
                <SettingSection
                    icon={<FileText size={20} />}
                    title="Preferencias de optimización por defecto"
                >
                    <div className="space-y-5">
                        <div>
                            <label className="text-sm font-medium mb-1.5 block text-gray-800 dark:text-gray-200">
                                Nivel predeterminado al abrir ZipFlow
                            </label>
                            <select
                                value={draft.defaultCompressionLevel}
                                onChange={(e) =>
                                    setDraft({
                                        ...draft,
                                        defaultCompressionLevel: e.target
                                            .value as CompressionLevel,
                                    })
                                }
                                className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl p-2.5 text-sm text-gray-800 dark:text-gray-200"
                            >
                                <option value="low">Alta calidad (mínima pérdida)</option>
                                <option value="medium">Balanceado (Recomendado)</option>
                                <option value="high">Máximo ahorro (archivo más ligero)</option>
                            </select>
                        </div>

                        <ToggleOption
                            title="Convertir imágenes a WebP por defecto"
                            description="Activa automáticamente la conversión a WebP al comprimir fotos."
                            checked={draft.defaultConvertToWebP}
                            onChange={(val) =>
                                setDraft({ ...draft, defaultConvertToWebP: val })
                            }
                        />

                        <ToggleOption
                            title="Pre-optimizar antes de crear ZIP"
                            description="Comprime imágenes, PDFs y Office antes de meterlos al paquete ZIP."
                            checked={draft.optimizeBeforeZip}
                            onChange={(val) =>
                                setDraft({ ...draft, optimizeBeforeZip: val })
                            }
                        />
                    </div>
                </SettingSection>

                {/* Acciones */}
                <div className="flex flex-wrap items-center justify-between gap-3 mt-6">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={handleClearLocalHistory}
                            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300"
                        >
                            <Trash2 size={15} /> Limpiar historial local
                        </button>

                        <button
                            type="button"
                            onClick={handleResetDefaults}
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300"
                        >
                            <RotateCcw size={15} /> Restaurar valores
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={handleSave}
                        className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition shadow-sm"
                    >
                        <Save size={18} /> Guardar cambios
                    </button>
                </div>
            </div>
        </DashboardLayout>
    );
}

function SettingSection({
    icon,
    title,
    children,
}: {
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm mb-5">
            <div className="flex items-center gap-2 mb-4 text-sky-600 dark:text-sky-400">
                {icon}
                <h3 className="font-bold text-gray-900 dark:text-white">{title}</h3>
            </div>
            {children}
        </div>
    );
}

function ToggleOption({
    title,
    description,
    checked,
    onChange,
}: {
    title: string;
    description: string;
    checked: boolean;
    onChange: (val: boolean) => void;
}) {
    return (
        <label className="flex justify-between items-center gap-4 cursor-pointer">
            <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    {title}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                    {description}
                </p>
            </div>
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                className="w-10 h-6 shrink-0 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer checked:bg-sky-600 transition-colors relative after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:w-4 after:h-4 after:rounded-full checked:after:translate-x-4 after:transition-all"
            />
        </label>
    );
}
