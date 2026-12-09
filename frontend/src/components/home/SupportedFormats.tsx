import { Image, FileText, FileSpreadsheet, Video, Archive } from "lucide-react";

const FORMAT_GROUPS = [
    {
        icon: Image,
        title: "Imágenes (Todo tipo)",
        formats: "JPG, JPEG, PNG, WebP, GIF, BMP",
        description: "Comprime sin pérdida visual perceptible, convierte a WebP o une varias fotos en un PDF.",
        color: "text-blue-600 bg-blue-100 dark:bg-blue-950/60 dark:text-blue-400",
    },
    {
        icon: FileText,
        title: "PDF (Ghostscript WASM)",
        formats: "Comprimir PDF + Unir PDFs",
        description: "Usa el motor Ghostscript WebAssembly directo en tu navegador para reducir peso real conservando texto.",
        color: "text-rose-600 bg-rose-100 dark:bg-rose-950/60 dark:text-rose-400",
    },
    {
        icon: FileSpreadsheet,
        title: "Documentos Office",
        formats: "Word (.docx), Excel (.xlsx), PowerPoint (.pptx)",
        description: "Optimiza las imágenes pesadas incrustadas dentro de tus presentaciones, hojas y documentos.",
        color: "text-emerald-600 bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    {
        icon: Video,
        title: "Videos (FFmpeg WASM)",
        formats: "MP4, MOV, WebM, MKV, AVI",
        description: "Reduce el peso de clips para WhatsApp, correo o web con compresión H.264/AAC en tu dispositivo.",
        color: "text-purple-600 bg-purple-100 dark:bg-purple-950/60 dark:text-purple-400",
    },
    {
        icon: Archive,
        title: "Unir y Empaquetar",
        formats: "ZIP optimizado de múltiples archivos",
        description: "Combina cualquier mezcla de documentos, fotos y archivos en un único ZIP comprimido al máximo.",
        color: "text-amber-600 bg-amber-100 dark:bg-amber-950/60 dark:text-amber-400",
    },
];

export default function SupportedFormats() {
    return (
        <section className="mx-auto max-w-6xl px-6 py-14">
            <div className="mb-10 text-center">
                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                    Todo en un solo lugar, sin subir tus datos
                </h2>
                <p className="mt-3 text-slate-600 dark:text-slate-400">
                    Optimiza, comprime y une tus documentos de forma privada desde el navegador.
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {FORMAT_GROUPS.map((group) => {
                    const Icon = group.icon;
                    return (
                        <div
                            key={group.title}
                            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className={`mb-4 inline-flex rounded-xl p-3 ${group.color}`}>
                                <Icon size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                {group.title}
                            </h3>
                            <p className="mt-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                                {group.formats}
                            </p>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                                {group.description}
                            </p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
