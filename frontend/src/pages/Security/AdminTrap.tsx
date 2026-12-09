import { Link, useLocation } from "react-router-dom";
import { ShieldAlert, ArrowLeft, PawPrint } from "lucide-react";
import { ROUTES } from "../../routes/routeConfig";

export default function AdminTrap() {
    const location = useLocation();

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4">
            <div className="max-w-lg w-full rounded-3xl border border-rose-500/30 bg-slate-900/90 p-8 text-center shadow-2xl">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
                    <ShieldAlert size={34} />
                </div>

                <span className="inline-block rounded-full bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-300">
                    403 • ZONA RESTRINGIDA
                </span>

                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white">
                    ¡Buen intento, crack! 🚧
                </h1>

                <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                    La ruta <code className="rounded bg-slate-800 px-2 py-0.5 text-rose-300">{location.pathname}</code> no
                    existe aquí. No hay panel oculto ni base de datos expuesta — solo
                    archivos optimizados y perritos rescatados esperando apoyo.
                </p>

                <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
                    <Link
                        to={ROUTES.HOME}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-700"
                    >
                        <ArrowLeft size={16} />
                        Regresar al inicio
                    </Link>
                    <Link
                        to={ROUTES.PERFIL}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
                    >
                        <PawPrint size={16} className="text-rose-400" />
                        Mejor dona a un refugio
                    </Link>
                </div>
            </div>
        </div>
    );
}
