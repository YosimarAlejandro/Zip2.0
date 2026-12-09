import { Moon, Sun, User, LogOut, Heart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { ROUTES } from "../../routes/routeConfig";

export default function Navbar() {
    const { darkMode, toggleTheme } = useTheme();
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const donationUrl = import.meta.env.VITE_DONATION_URL || "https://ko-fi.com";

    const handleLogout = async () => {
        await logout();
        navigate(ROUTES.HOME);
    };

    return (
        <nav
            className={`h-16 ${
                darkMode ? "bg-gray-900" : "bg-blue-600"
            } border-b border-blue-500 dark:border-gray-800 flex items-center justify-between px-4 sm:px-6 shadow-sm transition-colors duration-300`}
        >
            <Link to={ROUTES.HOME} className="flex items-center gap-3">
                <div className="bg-white text-blue-600 font-bold rounded-xl px-3 py-2 shadow-sm">
                    ZF
                </div>
                <h1 className="text-xl font-bold text-white tracking-wide">
                    ZipFlow
                </h1>
            </Link>

            <div className="flex items-center gap-3 sm:gap-5">
                <a
                    href={donationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition"
                >
                    <Heart size={14} className="fill-current" />
                    Donar 🐾
                </a>

                <button
                    onClick={toggleTheme}
                    className="text-white hover:scale-110 transition p-1"
                    title="Cambiar tema"
                >
                    {darkMode ? <Sun size={22} /> : <Moon size={22} />}
                </button>

                <div className="flex items-center gap-3 pl-2 border-l border-blue-400/30 dark:border-gray-700">
                    <div className="w-9 h-9 rounded-full bg-white/10 dark:bg-gray-800 flex items-center justify-center text-white font-semibold border border-white/20">
                        <User size={18} />
                    </div>
                    <div className="hidden sm:flex flex-col text-left">
                        <span className="text-sm font-semibold text-white leading-tight">
                            {isAuthenticated ? user?.name : "Invitado Gratis"}
                        </span>
                        <span className="text-xs text-blue-100 dark:text-gray-400 font-medium">
                            {isAuthenticated ? "Cuenta sincronizada" : "Modo local"}
                        </span>
                    </div>

                    {isAuthenticated ? (
                        <button
                            onClick={handleLogout}
                            className="ml-1 p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition"
                            title="Cerrar sesión"
                        >
                            <LogOut size={18} />
                        </button>
                    ) : (
                        <Link
                            to={ROUTES.LOGIN}
                            className="rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 transition"
                        >
                            Entrar
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
