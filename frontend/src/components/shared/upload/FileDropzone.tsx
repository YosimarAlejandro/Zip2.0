import {
    FileText,
    Image as ImageIcon,
    FileSpreadsheet,
    Video,
    Archive,
    Trash2,
    Plus,
    Layers,
    Minimize2,
    Package,
    UploadCloud,
} from "lucide-react";
import type { SelectedFile } from "../../../types/file";
import type { OperationMode } from "../../../types/compression";
import type { CompressionLevel } from "../../../types/compressionLevel";
import CompressionSelector from "./CompressionSelector";

interface FileDropzoneProps {
    inputRef: React.RefObject<HTMLInputElement | null>;
    selectedFiles: SelectedFile[];
    isDragging: boolean;
    mode: OperationMode;
    compressionLevel: CompressionLevel;
    convertToWebP: boolean;
    loading: boolean;
    progress: number;
    statusText: string;
    onModeChange: (mode: OperationMode) => void;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
    onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
    onDragLeave: () => void;
    onLevelChange: (level: CompressionLevel) => void;
    onConvertWebPChange: (val: boolean) => void;
    onRemoveFile: (id: string) => void;
    onClearFiles: () => void;
    onProcess: () => void;
}

const MODE_OPTIONS: {
    id: OperationMode;
    label: string;
    hint: string;
    icon: typeof Minimize2;
    activeClass: string;
    dotClass: string;
}[] = [
    {
        id: "compress",
        label: "Comprimir",
        hint: "Imágenes, PDF, Office, Video",
        icon: Minimize2,
        activeClass:
            "bg-sky-50/90 border-sky-300/80 text-sky-900 dark:bg-sky-500/15 dark:border-sky-400/35 dark:text-sky-200",
        dotClass: "bg-sky-500",
    },
    {
        id: "merge_pdf",
        label: "Unir PDFs",
        hint: "Combina 2 o más PDFs",
        icon: Layers,
        activeClass:
            "bg-rose-50/90 border-rose-300/80 text-rose-900 dark:bg-rose-500/15 dark:border-rose-400/35 dark:text-rose-200",
        dotClass: "bg-rose-500",
    },
    {
        id: "images_to_pdf",
        label: "Fotos → PDF",
        hint: "Une fotos en un PDF",
        icon: ImageIcon,
        activeClass:
            "bg-emerald-50/90 border-emerald-300/80 text-emerald-900 dark:bg-emerald-500/15 dark:border-emerald-400/35 dark:text-emerald-200",
        dotClass: "bg-emerald-500",
    },
    {
        id: "bundle_zip",
        label: "Unir en ZIP",
        hint: "Optimiza y empaqueta todo",
        icon: Package,
        activeClass:
            "bg-amber-50/90 border-amber-300/80 text-amber-900 dark:bg-amber-500/15 dark:border-amber-400/35 dark:text-amber-200",
        dotClass: "bg-amber-500",
    },
];

function CategoryIcon({ category }: { category: SelectedFile["category"] }) {
    switch (category) {
        case "image":
            return <ImageIcon size={17} className="text-sky-500" />;
        case "pdf":
            return <FileText size={17} className="text-rose-500" />;
        case "office":
            return <FileSpreadsheet size={17} className="text-emerald-500" />;
        case "video":
            return <Video size={17} className="text-purple-500" />;
        default:
            return <Archive size={17} className="text-amber-500" />;
    }
}

export default function FileDropzone({
    inputRef,
    selectedFiles,
    isDragging,
    mode,
    compressionLevel,
    convertToWebP,
    loading,
    progress,
    statusText,
    onModeChange,
    onFileChange,
    onDrop,
    onDragOver,
    onDragLeave,
    onLevelChange,
    onConvertWebPChange,
    onRemoveFile,
    onClearFiles,
    onProcess,
}: FileDropzoneProps) {
    const hasImagesInCompress =
        mode === "compress" && selectedFiles.some((f) => f.category === "image");

    const totalMB = (
        selectedFiles.reduce((acc, f) => acc + f.size, 0) /
        1024 /
        1024
    ).toFixed(2);

    const actionLabel = () => {
        if (loading) return statusText || "Procesando en tu navegador...";
        if (mode === "merge_pdf") return `Unir y optimizar ${selectedFiles.length} PDFs`;
        if (mode === "images_to_pdf") return `Convertir ${selectedFiles.length} imagen(es) a PDF`;
        if (mode === "bundle_zip" || selectedFiles.length > 1) {
            return `Optimizar y empaquetar (${selectedFiles.length} archivos)`;
        }
        return "Comprimir archivo";
    };

    return (
        <>
            {/* Selector de modo suave y claro */}
            <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1.5 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900/80">
                {MODE_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = mode === opt.id;
                    return (
                        <button
                            key={opt.id}
                            type="button"
                            disabled={loading}
                            onClick={() => onModeChange(opt.id)}
                            className={`relative flex flex-col items-center rounded-xl border px-3 py-2.5 text-center transition-all ${
                                active
                                    ? `${opt.activeClass} shadow-2xs`
                                    : "border-transparent bg-transparent text-slate-500 hover:bg-white/60 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200"
                            }`}
                        >
                            {active && (
                                <span
                                    className={`absolute right-2.5 top-2.5 h-2 w-2 rounded-full ${opt.dotClass}`}
                                />
                            )}
                            <Icon size={18} className="mb-1" />
                            <span className="text-xs font-bold sm:text-sm">{opt.label}</span>
                            <span className="mt-0.5 text-[10px] opacity-75">{opt.hint}</span>
                        </button>
                    );
                })}
            </div>

            <input
                ref={inputRef}
                type="file"
                multiple
                className="hidden"
                onChange={onFileChange}
            />

            <div
                onClick={() => !loading && inputRef.current?.click()}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={`cursor-pointer rounded-3xl border-2 border-dashed p-8 sm:p-12 text-center transition-all duration-300 ${
                    isDragging
                        ? "scale-[1.01] border-sky-400 bg-sky-50/70 dark:border-sky-500 dark:bg-sky-950/30"
                        : "border-slate-200 bg-white shadow-sm hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-sky-700"
                }`}
            >
                {selectedFiles.length === 0 ? (
                    <>
                        <div
                            className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-300 ${
                                isDragging
                                    ? "bg-sky-500 text-white scale-105"
                                    : "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400"
                            }`}
                        >
                            <UploadCloud size={30} />
                        </div>

                        <h2 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">
                            {isDragging
                                ? "Suelta tus archivos aquí"
                                : "Arrastra o selecciona tus archivos"}
                        </h2>

                        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                            {mode === "merge_pdf"
                                ? "Elige 2 o más PDFs para unirlos en uno solo"
                                : mode === "images_to_pdf"
                                  ? "Elige tus fotos para crear un PDF ligero"
                                  : mode === "bundle_zip"
                                    ? "Mezcla documentos, fotos o archivos para crear un ZIP"
                                    : "JPG, PNG, WebP, PDF, Word, Excel, PowerPoint o Video"}
                        </p>

                        <div className="mt-5 flex flex-wrap justify-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                            <span>PDF</span>
                            <span>•</span>
                            <span>JPG / PNG / WebP</span>
                            <span>•</span>
                            <span>DOCX / XLSX / PPTX</span>
                            <span>•</span>
                            <span>MP4 / MOV</span>
                            <span>•</span>
                            <span>ZIP</span>
                        </div>
                    </>
                ) : (
                    <div
                        className="text-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                {selectedFiles.length} archivo(s) • {totalMB} MB
                            </span>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    disabled={loading}
                                    onClick={() => inputRef.current?.click()}
                                    className="inline-flex items-center gap-1 rounded-xl bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300"
                                >
                                    <Plus size={14} /> Agregar más
                                </button>
                                <button
                                    type="button"
                                    disabled={loading}
                                    onClick={onClearFiles}
                                    className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-300"
                                >
                                    Limpiar
                                </button>
                            </div>
                        </div>

                        <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                            {selectedFiles.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <CategoryIcon category={item.category} />
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                                                {item.name}
                                            </p>
                                            <p className="text-xs text-slate-400">
                                                {(item.size / 1024 / 1024).toFixed(2)} MB
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        disabled={loading}
                                        onClick={() => onRemoveFile(item.id)}
                                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                                        title="Quitar archivo"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <CompressionSelector
                            compressionLevel={compressionLevel}
                            onLevelChange={onLevelChange}
                        />

                        {hasImagesInCompress && (
                            <label className="mt-3.5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
                                <input
                                    type="checkbox"
                                    checked={convertToWebP}
                                    onChange={(e) => onConvertWebPChange(e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 text-sky-600"
                                />
                                <span>
                                    Convertir imágenes a <strong>WebP</strong> (máximo ahorro en web)
                                </span>
                            </label>
                        )}

                        {loading && (
                            <div className="mt-5">
                                <div className="mb-1.5 flex justify-between text-xs font-medium text-sky-600 dark:text-sky-400">
                                    <span>{statusText}</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                    <div
                                        className="h-full rounded-full bg-sky-500 transition-all duration-300"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        <button
                            type="button"
                            disabled={loading}
                            onClick={onProcess}
                            className="mt-5 w-full rounded-2xl bg-sky-600 px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-sm transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {actionLabel()}
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
