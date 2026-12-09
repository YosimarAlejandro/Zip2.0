import { useEffect, useState } from "react";
import { Heart, Play, Sparkles, X, CheckCircle2, Clock } from "lucide-react";
import { recordRewardVideoWatched } from "../../services/recordsService";

interface SupportVideoModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUnlocked: (bonus: number) => void;
}

const REWARD_SECONDS = 15;

export default function SupportVideoModal({
    isOpen,
    onClose,
    onUnlocked,
}: SupportVideoModalProps) {
    const [watching, setWatching] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(REWARD_SECONDS);

    const completed = watching && secondsLeft <= 0;

    const donationUrl =
        import.meta.env.VITE_DONATION_URL || "https://ko-fi.com";
    const donationPct = import.meta.env.VITE_DONATION_PERCENTAGE || "50";
    const rewardVideoUrl = import.meta.env.VITE_REWARD_VIDEO_URL;

    useEffect(() => {
        if (!isOpen || !watching || secondsLeft <= 0) return;

        const timer = window.setTimeout(() => {
            const next = secondsLeft - 1;
            setSecondsLeft(next);
            if (next <= 0) {
                recordRewardVideoWatched();
            }
        }, 1000);

        return () => window.clearTimeout(timer);
    }, [isOpen, watching, secondsLeft]);

    const handleClose = () => {
        setWatching(false);
        setSecondsLeft(REWARD_SECONDS);
        onClose();
    };

    const handleUnlock = (bonus: number) => {
        setWatching(false);
        setSecondsLeft(REWARD_SECONDS);
        onUnlocked(bonus);
    };

    if (!isOpen) return null;

    const progress = ((REWARD_SECONDS - secondsLeft) / REWARD_SECONDS) * 100;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
            <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                <button
                    onClick={handleClose}
                    aria-label="Cerrar"
                    className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                >
                    <X size={20} />
                </button>

                <div className="bg-gradient-to-r from-blue-600 to-emerald-600 px-6 py-6 text-white">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                        <Heart size={14} className="fill-current" />
                        Causa Animal & Ayuda Social ({donationPct}% donado)
                    </div>
                    <h2 className="mt-3 text-2xl font-extrabold">
                        ¡Desbloquea +3 procesos gratis! 🐾
                    </h2>
                    <p className="mt-1 text-sm text-blue-50">
                        ZipFlow no cobra suscripciones. Viendo un video corto o
                        donando ayudas a mantener la plataforma gratuita y
                        alimentar refugios de animales.
                    </p>
                </div>

                <div className="p-6">
                    {!watching ? (
                        <div className="space-y-4">
                            <button
                                onClick={() => {
                                    setSecondsLeft(REWARD_SECONDS);
                                    setWatching(true);
                                }}
                                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-600 px-5 py-4 text-base font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
                            >
                                <Play size={20} className="fill-current" />
                                Ver video de apoyo ({REWARD_SECONDS}s) y seguir gratis
                            </button>

                            <a
                                href={donationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => handleUnlock(5)}
                                className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-emerald-500/40 bg-emerald-50 px-5 py-3.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                            >
                                <Heart size={18} className="text-rose-500 fill-rose-500" />
                                Donar a la causa (desbloquea +5 al instante)
                            </a>
                        </div>
                    ) : !completed ? (
                        <div className="space-y-4">
                            <div className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-white dark:border-slate-700">
                                {rewardVideoUrl ? (
                                    <video
                                        src={rewardVideoUrl}
                                        autoPlay
                                        muted
                                        playsInline
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="px-6 text-center">
                                        <Sparkles className="mx-auto mb-3 h-10 w-10 animate-pulse text-amber-400" />
                                        <p className="text-base font-bold">
                                            Espacio patrocinado / Video de impacto
                                        </p>
                                        <p className="mt-1 text-xs text-slate-300">
                                            Aquí se muestra el anuncio de video (Google AdSense /
                                            patrocinador) que financia el apoyo a refugios.
                                        </p>
                                    </div>
                                )}

                                <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-xs font-bold">
                                    <Clock size={14} />
                                    {secondsLeft}s
                                </div>
                            </div>

                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-1000"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                                Espera {secondsLeft} segundos para recibir tus nuevas compresiones...
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4 text-center">
                            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                                ¡Gracias por apoyar! 🐶🐱
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                Ya tienes 3 procesos gratuitos nuevos listos para usar.
                            </p>
                            <button
                                onClick={() => handleUnlock(3)}
                                className="w-full rounded-2xl bg-emerald-600 py-3.5 font-bold text-white transition hover:bg-emerald-700"
                            >
                                Continuar optimizando archivos
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
