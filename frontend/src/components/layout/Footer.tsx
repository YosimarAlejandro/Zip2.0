import { Link } from "react-router-dom";
import { ROUTES } from "../../routes/routeConfig";

export default function Footer() {
    return (
        <footer className="border-t border-slate-200/80 bg-white py-8 text-slate-500 transition-colors duration-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
                <p className="text-sm">
                    © 2026 ZipFlow • Herramienta gratuita con impacto social 🐾
                </p>

                <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
                    <Link to={ROUTES.PERFIL} className="hover:text-slate-800 dark:hover:text-slate-200">
                        Causa y Donaciones
                    </Link>
                    <Link to={ROUTES.PRIVACIDAD} className="hover:text-slate-800 dark:hover:text-slate-200">
                        Privacidad
                    </Link>
                    <Link to={ROUTES.TERMINOS} className="hover:text-slate-800 dark:hover:text-slate-200">
                        Términos
                    </Link>
                    <Link to={ROUTES.CONTACTO} className="hover:text-slate-800 dark:hover:text-slate-200">
                        Soporte
                    </Link>
                </div>
            </div>
        </footer>
    );
}
