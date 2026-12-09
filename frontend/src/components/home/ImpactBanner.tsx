import { useEffect, useState } from "react";
import { Heart, HardDrive, FileCheck2, PlayCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchCommunityImpact } from "../../services/recordsService";
import { ROUTES } from "../../routes/routeConfig";
import type { CommunityImpactStats } from "../../types/compression";

interface ImpactBannerProps {
    refreshKey?: number;
    remaining: number;
    onOpenSupportModal: () => void;
}

export default function ImpactBanner({
    refreshKey = 0,
    remaining,
    onOpenSupportModal,
}: ImpactBannerProps) {
    const [stats, setStats] = useState<CommunityImpactStats>({
        totalFilesProcessed: 0,
        totalMbSaved: 0,
        totalVideosWatched: 0,
        totalDonatedUsd: 0,
    });

    const configuredDonationUrl = import.meta.env.VITE_DONATION_URL?.trim();
    const hasCustomDonationUrl = Boolean(
        configuredDonationUrl && !configuredDonationUrl.includes("ko-fi.com/zipflow")
    );
    const donationPct = import.meta.env.VITE_DONATION_PERCENTAGE || "50";

    useEffect(() => {
        fetchCommunityImpact().then(setStats);
    }, [refreshKey]);

    return (
        <section className="mx-auto max-w-4xl px-4 pb-6">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900/70">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                            <Heart size={13} className="fill-current" />
                            Proyecto gratuito • {donationPct}% destinado a ayuda animal y social
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            Cada proceso o video visto ayuda a mantener la plataforma gratuita y apoyar refugios.{" "}
                            <span className="font-medium text-slate-500 dark:text-slate-400">
                                ({remaining} procesos directos disponibles)
                            </span>
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={onOpenSupportModal}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300"
                        >
                            <PlayCircle size={15} />
                            Ver video (+3)
                        </button>

                        {hasCustomDonationUrl ? (
                            <a
                                href={configuredDonationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300"
                            >
                                <Heart size={14} className="fill-current" />
                                Donar
                            </a>
                        ) : (
                            <Link
                                to={ROUTES.PERFIL}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300"
                            >
                                <Heart size={14} className="fill-current" />
                                Ver causa y donar
                            </Link>
                        )}
                    </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4 dark:border-slate-800/80">
                    <div className="flex items-center gap-2.5">
                        <FileCheck2 size={17} className="shrink-0 text-sky-500" />
                        <div>
                            <p className="text-xs text-slate-400">Optimizados</p>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                                {stats.totalFilesProcessed.toLocaleString()}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <HardDrive size={17} className="shrink-0 text-emerald-500" />
                        <div>
                            <p className="text-xs text-slate-400">Ahorrado</p>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                                {stats.totalMbSaved.toFixed(1)} MB
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <PlayCircle size={17} className="shrink-0 text-purple-500" />
                        <div>
                            <p className="text-xs text-slate-400">Videos apoyo</p>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                                {stats.totalVideosWatched.toLocaleString()}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <Heart size={17} className="shrink-0 text-rose-500" />
                        <div>
                            <p className="text-xs text-slate-400">Donado</p>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                                ${stats.totalDonatedUsd.toFixed(2)} USD
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
