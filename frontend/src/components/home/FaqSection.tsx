import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const FAQ_ITEMS = [
    {
        q: "¿Mis archivos se suben a algún servidor o quedan guardados?",
        a: "No. Todo el procesamiento (imágenes, PDFs con Ghostscript WASM, documentos Office y videos con FFmpeg WASM) ocurre 100% dentro de tu navegador. Tus archivos nunca salen de tu computadora o celular.",
    },
    {
        q: "¿Qué formatos puedo comprimir o unir en ZipFlow?",
        a: "Puedes comprimir imágenes (JPG, PNG, WebP, GIF, BMP, AVIF), reducir peso o unir múltiples PDFs, convertir fotos en un solo PDF, optimizar imágenes pesadas dentro de Word (.docx), Excel (.xlsx) y PowerPoint (.pptx), comprimir videos (MP4, MOV, WebM, MKV, AVI) y empaquetar todo en un ZIP.",
    },
    {
        q: "¿Es gratis para siempre y por qué piden ver un video tras 3 usos?",
        a: "Sí, ZipFlow es 100% gratuito sin suscripciones mensuales. Después de 3 procesos directos te invitamos a ver un video corto de apoyo (15 segundos) o hacer una donación voluntaria para cubrir costos del proyecto y donar el porcentaje anunciado a refugios animales y ayuda social.",
    },
    {
        q: "¿Necesito crear una cuenta para usarlo?",
        a: "No es obligatorio. Puedes comprimir y unir archivos al instante como invitado. Crear una cuenta gratis solo sirve si quieres guardar tu historial de estadísticas (nombre y MB ahorrados) sincronizado en la nube.",
    },
    {
        q: "¿Por qué hay un límite de peso por archivo o lote?",
        a: "Como todo corre en la memoria RAM de tu navegador para proteger tu privacidad, limitamos cada lote a 25 archivos (250 MB máximo) y videos hasta 150 MB para evitar que la pestaña se trabe o se quede sin memoria, especialmente en celulares.",
    },
    {
        q: "Al comprimir un PowerPoint o Word, ¿se pierde el texto o formato?",
        a: "No. ZipFlow abre internamente el documento, optimiza únicamente las fotos pesadas incrustadas dentro de sus carpetas multimedia y vuelve a empaquetarlo manteniendo intactos tus textos, tablas, fuentes y animaciones.",
    },
];

export default function FaqSection() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section className="mx-auto max-w-4xl px-6 py-16">
            <div className="mb-10 text-center">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                    <HelpCircle size={14} />
                    Preguntas frecuentes
                </div>
                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                    Dudas comunes sobre ZipFlow
                </h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    Cómo cuidamos tu privacidad, qué formatos funcionan mejor y cómo apoyamos a los refugios.
                </p>
            </div>

            <div className="space-y-3">
                {FAQ_ITEMS.map((item, idx) => {
                    const isOpen = openIndex === idx;
                    return (
                        <div
                            key={item.q}
                            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-colors dark:border-slate-800 dark:bg-slate-900/80"
                        >
                            <button
                                type="button"
                                onClick={() => setOpenIndex(isOpen ? null : idx)}
                                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                            >
                                <span className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100">
                                    {item.q}
                                </span>
                                <ChevronDown
                                    size={18}
                                    className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                                        isOpen ? "rotate-180 text-sky-600 dark:text-sky-400" : ""
                                    }`}
                                />
                            </button>

                            {isOpen && (
                                <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800/80 dark:text-slate-300">
                                    {item.a}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
