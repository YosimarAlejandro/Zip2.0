import { useState } from "react";
import { PlayCircle } from "lucide-react";
import Hero from "../../components/home/Hero";
import ImpactBanner from "../../components/home/ImpactBanner";
import UploadBox from "../../components/shared/upload/UploadBox";
import SupportedFormats from "../../components/home/SupportedFormats";
import HowItWorks from "../../components/home/HowItWorks";
import FaqSection from "../../components/home/FaqSection";
import Footer from "../../components/layout/Footer";
import PublicNavbar from "../../components/layout/PublicNavbar";
import SupportVideoModal from "../../components/shared/SupportVideoModal";
import AdSlot from "../../components/shared/AdSlot";
import useFreeCounter from "../../hooks/useFreeCounter";
import { useTheme } from "../../context/ThemeContext";

export default function Welcome() {
    const { remaining, consumeAttempt, unlockMore, needsReward } = useFreeCounter();
    const { darkMode } = useTheme();
    const [showSupportModal, setShowSupportModal] = useState(false);
    const [impactRefreshKey, setImpactRefreshKey] = useState(0);

    return (
        <div
            className={`min-h-screen transition-colors duration-300 ${
                darkMode
                    ? "bg-slate-950 text-slate-100"
                    : "bg-slate-50/70 text-slate-800"
            }`}
        >
            <PublicNavbar />

            <main className="pb-16">
                <Hero />

                {/* Línea discreta y ligera sobre la zona de trabajo */}
                <div className="mx-auto mb-4 flex max-w-4xl items-center justify-center gap-3 px-4 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                        Procesos directos restantes:{" "}
                        <strong className="text-slate-700 dark:text-slate-200">{remaining}</strong>
                    </span>
                    <span>•</span>
                    <button
                        type="button"
                        onClick={() => setShowSupportModal(true)}
                        className="inline-flex items-center gap-1 font-semibold text-sky-600 hover:underline dark:text-sky-400"
                    >
                        <PlayCircle size={13} />
                        Ver video (+3 gratis)
                    </button>
                </div>

                <UploadBox
                    needsReward={needsReward}
                    onRequestReward={() => setShowSupportModal(true)}
                    onCompressionSuccess={() => {
                        consumeAttempt();
                        setImpactRefreshKey((k) => k + 1);
                    }}
                />

                <ImpactBanner
                    refreshKey={impactRefreshKey}
                    remaining={remaining}
                    onOpenSupportModal={() => setShowSupportModal(true)}
                />

                <AdSlot />

                <SupportedFormats />
                <HowItWorks />
                <FaqSection />
            </main>

            <Footer />

            <SupportVideoModal
                isOpen={showSupportModal}
                onClose={() => setShowSupportModal(false)}
                onUnlocked={(bonus) => {
                    unlockMore(bonus);
                    setShowSupportModal(false);
                    setImpactRefreshKey((k) => k + 1);
                }}
            />
        </div>
    );
}
