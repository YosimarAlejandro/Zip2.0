import type { CompressionLevel } from "../../../types/compressionLevel";

interface CompressionSelectorProps {
    compressionLevel: CompressionLevel;
    onLevelChange: (level: CompressionLevel) => void;
}

const LEVELS: { id: CompressionLevel; title: string; subtitle: string }[] = [
    { id: "low", title: "Alta calidad", subtitle: "Mínima pérdida" },
    { id: "medium", title: "Balanceado", subtitle: "Recomendado" },
    { id: "high", title: "Máximo ahorro", subtitle: "Más ligero" },
];

export default function CompressionSelector({
    compressionLevel,
    onLevelChange,
}: CompressionSelectorProps) {
    return (
        <div className="mt-5" onClick={(e) => e.stopPropagation()}>
            <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Nivel de optimización
            </label>

            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100/80 p-1.5 dark:bg-slate-950/70">
                {LEVELS.map((lvl) => {
                    const active = compressionLevel === lvl.id;
                    return (
                        <button
                            key={lvl.id}
                            type="button"
                            onClick={() => onLevelChange(lvl.id)}
                            className={`rounded-xl px-3 py-2 text-center transition-all ${
                                active
                                    ? "bg-sky-50 border border-sky-200 text-sky-900 shadow-2xs dark:bg-sky-500/15 dark:border-sky-400/30 dark:text-sky-200"
                                    : "border border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                            }`}
                        >
                            <span className="block text-xs font-bold">{lvl.title}</span>
                            <span className="block text-[10px] opacity-75">{lvl.subtitle}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
