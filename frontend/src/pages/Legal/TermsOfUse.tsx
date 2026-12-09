import { Link } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import PublicNavbar from "../../components/layout/PublicNavbar";
import Footer from "../../components/layout/Footer";
import { ROUTES } from "../../routes/routeConfig";

export default function TermsOfUse() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
            <PublicNavbar />

            <main className="mx-auto max-w-3xl flex-1 px-6 py-12">
                <Link
                    to={ROUTES.HOME}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
                >
                    <ArrowLeft size={15} /> Volver al inicio
                </Link>

                <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                        <FileText size={14} /> Condiciones claras
                    </div>

                    <h1 className="text-3xl font-extrabold">Términos de Uso</h1>
                    <p className="mt-2 text-xs text-slate-400">Última actualización: 2026</p>

                    <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        <section>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                1. Uso del servicio
                            </h2>
                            <p className="mt-1">
                                ZipFlow es una herramienta gratuita orientada a optimizar y unir archivos personales o de trabajo. El usuario es responsable del contenido de los archivos que procesa en su dispositivo.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                2. Uso aceptable y seguridad
                            </h2>
                            <p className="mt-1">
                                Queda prohibido intentar automatizar peticiones abusivas contra nuestros servicios de base de datos/autenticación, alterar métricas comunitarias o distribuir archivos maliciosos.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                3. Garantía y respaldo
                            </h2>
                            <p className="mt-1">
                                La herramienta se ofrece «tal cual». Aunque verificamos la integridad del resultado antes de ofrecer la descarga, te recomendamos conservar siempre una copia de seguridad de tus documentos originales importantes.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                4. Causa social y donaciones
                            </h2>
                            <p className="mt-1">
                                Las donaciones son completamente voluntarias y no constituyen la compra de un servicio SaaS. El porcentaje anunciado se destina a refugios de animales y apoyo comunitario.
                            </p>
                        </section>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
