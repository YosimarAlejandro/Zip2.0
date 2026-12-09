import { Moon, Sun, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { ROUTES } from "../../routes/routeConfig";

export default function PublicNavbar() {
    const { darkMode, toggleTheme } = useTheme();
    const { isAuthenticated, user } = useAuth();

    return (
        <nav className="sticky top-0 z-30 h-16 border-b border-slate-200/70 bg-white/80 backdrop-blur-md transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-950/80">
            <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6">
                <Link to={ROUTES.HOME} className="flex items-center gap-2.5 group">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sm font-extrabold text-sky-700 transition-transform group-hover:scale-105 dark:bg-sky-500/15 dark:text-sky-300">
                        ZF
                    </div>
                    <span className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100">
                        ZipFlow
                    </span>
                </Link>

                <div className="flex items-center gap-2 sm:gap-4">
                    <Link
                        to={ROUTES.ARCHIVOS}
                        className="hidden sm:inline-block rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                    >
                        Historial
                    </Link>

                    <Link
                        to={ROUTES.PERFIL}
                        className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                    >
                        <Heart size={13} className="fill-current" />
                        Causa Animal
                    </Link>

                    {isAuthenticated ? (
                        <Link
                            to={ROUTES.DASHBOARD}
                            className="rounded-xl bg-sky-50 px-3.5 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300"
                        >
                            {user?.name || "Mi Panel"}
                        </Link>
                    ) : (
                        <>
                            <Link
                                to={ROUTES.LOGIN}
                                className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                            >
                                Entrar
                            </Link>
                            <Link
                                to={ROUTES.REGISTER}
                                className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                            >
                                Crear cuenta
                            </Link>
                        </>
                    )}

                    <button
                        onClick={toggleTheme}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        aria-label="Cambiar tema"
                    >
                        {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                </div>
            </div>
        </nav>
    );
}
