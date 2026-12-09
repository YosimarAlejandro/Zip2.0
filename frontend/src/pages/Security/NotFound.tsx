import { Link } from "react-router-dom";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { ROUTES } from "../../routes/routeConfig";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex items-center justify-center px-4">
            <div className="max-w-md w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                    <FileQuestion size={28} />
                </div>
                <h1 className="text-2xl font-extrabold">Página no encontrada</h1>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    La dirección que buscas no existe o fue movida.
                </p>
                <Link
                    to={ROUTES.HOME}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-sky-700"
                >
                    <ArrowLeft size={16} />
                    Volver a ZipFlow
                </Link>
            </div>
        </div>
    );
}
