import { Heart, Download, AlertCircle, Cpu } from "lucide-react";
import type { CompressionResponse } from "../../types/compression";

interface Props {
    result?: CompressionResponse;
}

export default function ResultCard({ result }: Props) {
    if (!result) return null;

    const donationUrl = import.meta.env.VITE_DONATION_URL || "https://ko-fi.com";

    const handleDownload = () => {
        const url = result.downloadUrl || URL.createObjectURL(result.blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = result.optimizedFile || "archivo_zipflow";
        document.body.appendChild(a);
        a.click();
        a.remove();
    };

    return (
        <section className="mt-10">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 px-6 sm:px-8 py-6 text-white">
                    <h2 className="text-2xl sm:text-3xl font-bold">
                        🎉 ¡Optimización completada!
                    </h2>
                    <p className="mt-1 text-sm sm:text-base text-emerald-50">
                        {result.message}
                    </p>
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1 text-xs font-medium">
                        <Cpu size={14} /> Motor: {result.engineUsed}
                    </div>
                </div>

                <div className="p-6 sm:p-8">
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/60">
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                📄 Tamaño original
                            </p>
                            <h3 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white">
                                {result.originalSizeMB} MB
                            </h3>
                        </div>

                        <div className="rounded-2xl bg-blue-50 p-5 dark:bg-blue-950/40">
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                ⚡ Tamaño final
                            </p>
                            <h3 className="mt-2 text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400">
                                {result.optimizedSizeMB} MB
                            </h3>
                        </div>

                        <div className="rounded-2xl bg-emerald-50 p-5 dark:bg-emerald-950/40">
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                💾 Espacio ahorrado
                            </p>
                            <h3 className="mt-2 text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                                {result.reductionPercentage}%
                            </h3>
                        </div>
                    </div>

                    {result.warnings && result.warnings.length > 0 && (
                        <div className="mt-5 space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                            {result.warnings.map((w, idx) => (
                                <p key={idx} className="flex items-start gap-2">
                                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                                    <span>{w}</span>
                                </p>
                            ))}
                        </div>
                    )}

                    <div className="mt-8">
                        <div className="mb-2 flex justify-between text-sm text-slate-500 dark:text-slate-400">
                            <span>Reducción conseguida</span>
                            <span>{result.reductionPercentage}%</span>
                        </div>
                        <div className="h-3.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
                                style={{
                                    width: `${Math.min(100, Math.max(4, result.reductionPercentage))}%`,
                                }}
                            />
                        </div>
                    </div>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <button
                            onClick={handleDownload}
                            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-4 text-base sm:text-lg font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:scale-[1.01] hover:bg-blue-700"
                        >
                            <Download size={20} />
                            Descargar {result.optimizedFile}
                        </button>

                        <a
                            href={donationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-rose-500/30 bg-rose-50 px-5 py-4 text-sm font-bold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-950/30 dark:text-rose-300"
                        >
                            <Heart size={18} className="fill-current" />
                            Apoyar refugios
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
