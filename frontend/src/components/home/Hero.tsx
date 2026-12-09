export default function Hero() {
    return (
        <section className="px-4 pt-10 pb-5 transition-colors duration-300">
            <div className="mx-auto max-w-3xl text-center">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3.5 py-1 text-xs font-medium text-slate-600 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    100% gratis y privado • Procesa directo en tu navegador
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
                    Comprime y une tus archivos{" "}
                    <span className="text-sky-600 dark:text-sky-400">sin complicaciones</span>
                </h1>

                <p className="mt-3 text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
                    Imágenes, PDF, Word, Excel, PowerPoint y videos en segundos, apoyando a refugios animales.
                </p>
            </div>
        </section>
    );
}
