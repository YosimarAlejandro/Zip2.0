import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import PublicNavbar from "../../components/layout/PublicNavbar";
import Footer from "../../components/layout/Footer";
import { ROUTES } from "../../routes/routeConfig";

export default function PrivacyPolicy() {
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
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                        <ShieldCheck size={14} /> Privacidad por diseño
                    </div>

                    <h1 className="text-3xl font-extrabold">Política de Privacidad</h1>
                    <p className="mt-2 text-xs text-slate-400">Última actualización: 2026</p>

                    <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        <section>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                1. Procesamiento local de archivos
                            </h2>
                            <p className="mt-1">
                                ZipFlow comprime, optimiza y une imágenes, PDFs, documentos de Office y videos{" "}
                                <strong>directamente en la memoria de tu navegador</strong> mediante Web Workers y WebAssembly. Tus archivos no se suben ni se almacenan en nuestros servidores.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                2. Cuentas e historial opcional
                            </h2>
                            <p className="mt-1">
                                Si decides crear una cuenta opcional con Supabase Auth, únicamente almacenamos tu correo, nombre visible y métricas estadísticas (nombre del archivo, tamaño antes/después y porcentaje de ahorro) para mostrarte tu historial. Puedes eliminar tus registros en cualquier momento.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                3. Publicidad y cookies (Google AdSense)
                            </h2>
                            <p className="mt-1">
                                Para mantener la plataforma gratuita y destinar un porcentaje a refugios de animales y ayuda social, podemos mostrar anuncios de terceros como Google AdSense. Estos proveedores pueden usar cookies para mostrar anuncios relevantes según tus visitas previas. Puedes gestionar o desactivar la personalización de anuncios desde la configuración de anuncios de Google.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                4. Donaciones externas
                            </h2>
                            <p className="mt-1">
                                Las donaciones voluntarias se procesan en plataformas externas (como Ko-fi). ZipFlow no almacena datos de tarjetas bancarias ni información financiera.
                            </p>
                        </section>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
