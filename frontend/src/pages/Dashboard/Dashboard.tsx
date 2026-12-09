import { useState } from "react";
import { Heart, PlayCircle } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import UploadBox from "../../components/shared/upload/UploadBox";
import SupportVideoModal from "../../components/shared/SupportVideoModal";
import useFreeCounter, { FREE_ATTEMPTS_BATCH } from "../../hooks/useFreeCounter";

export default function Dashboard() {
    const {
        remaining,
        totalCompleted,
        consumeAttempt,
        unlockMore,
        needsReward,
    } = useFreeCounter();
    const [showSupportModal, setShowSupportModal] = useState(false);

    const donationUrl = import.meta.env.VITE_DONATION_URL || "https://ko-fi.com";
    const donationPct = import.meta.env.VITE_DONATION_PERCENTAGE || "50";
    const progressPercentage = (remaining / FREE_ATTEMPTS_BATCH) * 100;

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
                <div className="mb-6 sm:mb-8">
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        Espacio de Trabajo
                    </h1>
                    <p className="mt-1 sm:mt-2 text-sm sm:text-base text-slate-500 dark:text-slate-400">
                        Comprime y une imágenes, PDFs, Office y videos directo en tu navegador.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-3">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <UploadBox
                                needsReward={needsReward}
                                onRequestReward={() => setShowSupportModal(true)}
                                onCompressionSuccess={() => consumeAttempt()}
                            />
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="rounded-2xl border border-blue-400/30 bg-gradient-to-br from-blue-600 to-emerald-600 text-white p-6 shadow-xl">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="font-bold text-white">ZipFlow Solidario</h3>
                                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold text-white">
                                    100% Gratis
                                </span>
                            </div>

                            <p className="mb-3 text-sm text-blue-50">
                                {remaining} de {FREE_ATTEMPTS_BATCH} procesos instantáneos disponibles ({totalCompleted} hechos en total)
                            </p>

                            <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-black/25">
                                <div
                                    className="h-full rounded-full bg-white transition-all duration-500"
                                    style={{ width: `${Math.min(100, progressPercentage)}%` }}
                                />
                            </div>

                            <div className="space-y-2.5">
                                <button
                                    onClick={() => setShowSupportModal(true)}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-50"
                                >
                                    <PlayCircle size={16} />
                                    Ver video de apoyo (+3)
                                </button>

                                <a
                                    href={donationUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700"
                                >
                                    <Heart size={15} className="fill-current" />
                                    Donar ({donationPct}% a refugios 🐾)
                                </a>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900/50">
                            <h3 className="mb-2 font-bold text-slate-900 dark:text-white">
                                🔒 Privacidad Real
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                Tus PDFs, documentos de Word/Excel/PPT, fotos y videos nunca se suben a un servidor: se procesan localmente con WebAssembly y Web Workers.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <SupportVideoModal
                isOpen={showSupportModal}
                onClose={() => setShowSupportModal(false)}
                onUnlocked={(bonus) => {
                    unlockMore(bonus);
                    setShowSupportModal(false);
                }}
            />
        </DashboardLayout>
    );
}
