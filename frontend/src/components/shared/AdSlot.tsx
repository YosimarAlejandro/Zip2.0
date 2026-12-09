import { useEffect, useRef } from "react";

declare global {
    interface Window {
        adsbygoogle?: unknown[];
    }
}

interface AdSlotProps {
    slot?: string;
    className?: string;
}

let adsScriptLoaded = false;

export default function AdSlot({ slot, className = "" }: AdSlotProps) {
    const client = import.meta.env.VITE_ADSENSE_CLIENT?.trim();
    const resolvedSlot = slot || import.meta.env.VITE_ADSENSE_SLOT_HOME?.trim();
    const pushedRef = useRef(false);

    useEffect(() => {
        if (!client || !resolvedSlot) return;

        if (!adsScriptLoaded) {
            const existing = document.querySelector<HTMLScriptElement>(
                `script[data-adsense-client="${client}"]`
            );
            if (!existing) {
                const script = document.createElement("script");
                script.async = true;
                script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
                script.crossOrigin = "anonymous";
                script.dataset.adsenseClient = client;
                document.head.appendChild(script);
            }
            adsScriptLoaded = true;
        }

        if (!pushedRef.current) {
            try {
                (window.adsbygoogle = window.adsbygoogle || []).push({});
                pushedRef.current = true;
            } catch {
                // AdBlock o script aún cargando
            }
        }
    }, [client, resolvedSlot]);

    if (!client || !resolvedSlot) {
        return null;
    }

    return (
        <div className={`mx-auto max-w-4xl px-4 py-4 ${className}`}>
            <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/60 p-2 text-center dark:border-slate-800 dark:bg-slate-900/40">
                <p className="mb-1 text-[10px] uppercase tracking-wider text-slate-400">
                    Publicidad que apoya la causa 🐾
                </p>
                <ins
                    className="adsbygoogle"
                    style={{ display: "block" }}
                    data-ad-client={client}
                    data-ad-slot={resolvedSlot}
                    data-ad-format="auto"
                    data-full-width-responsive="true"
                />
            </div>
        </div>
    );
}
