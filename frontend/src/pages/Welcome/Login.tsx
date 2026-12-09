import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShieldCheck, Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import useAuthRateLimit from "../../hooks/useAuthRateLimit";
import { ROUTES } from "../../routes/routeConfig";
import logo from "../../assets/img/Logo.jpeg";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [honeypot, setHoneypot] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { signInWithEmail, signInWithGoogle, isSupabaseReady } = useAuth();
    const {
        attempts,
        isLocked,
        remainingSeconds,
        attemptsLeftBeforeLock,
        recordFailure,
        triggerBotLock,
        resetAttempts,
    } = useAuthRateLimit("login");
    const navigate = useNavigate();

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");

        if (honeypot.trim() !== "") {
            triggerBotLock();
            setError("Actividad automatizada detectada. Acceso bloqueado temporalmente.");
            return;
        }

        if (isLocked) {
            setError(`Demasiados intentos. Espera ${remainingSeconds}s antes de volver a intentar.`);
            return;
        }

        setLoading(true);
        try {
            await signInWithEmail(email.trim().toLowerCase(), password);
            resetAttempts();
            navigate(ROUTES.DASHBOARD);
        } catch (err) {
            const lockSecs = recordFailure();
            if (lockSecs > 0) {
                setError(
                    `Demasiados intentos fallidos. Por seguridad tu acceso queda bloqueado ${lockSecs} segundos.`
                );
            } else {
                const baseMsg =
                    err instanceof Error && err.message.includes("Supabase")
                        ? err.message
                        : "Correo o contraseña incorrectos.";
                setError(
                    `${baseMsg} (Te quedan ${Math.max(0, attemptsLeftBeforeLock - 1)} intentos antes del bloqueo temporal)`
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const handleGoogle = async () => {
        if (isLocked) return;
        setError("");
        try {
            await signInWithGoogle();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "No se pudo abrir Google Auth."
            );
        }
    };

    return (
        <div className="min-h-screen w-full bg-gray-50 dark:bg-slate-950 flex items-center justify-center p-4 sm:p-8 overflow-x-hidden font-sans transition-colors">
            <div className="flex flex-col lg:flex-row w-full max-w-5xl bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-slate-800">
                <div className="hidden lg:flex lg:w-1/2 bg-sky-700 dark:bg-slate-900 p-12 flex-col justify-center items-center text-white relative overflow-hidden">
                    <div className="z-10 text-center">
                        <h1 className="text-5xl font-extrabold mb-4 tracking-tight">ZipFlow</h1>
                        <p className="text-sky-100 text-lg max-w-xs mx-auto">
                            Guarda tu historial en la nube y suma impacto por los animales.
                        </p>
                        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-sky-100">
                            <ShieldCheck size={15} />
                            Acceso protegido contra fuerza bruta
                        </div>
                    </div>
                </div>

                <div className="w-full lg:w-1/2 p-8 sm:p-14 flex flex-col justify-center">
                    <div className="text-center lg:text-left mb-6">
                        <img
                            src={logo}
                            alt="Logo ZipFlow"
                            className="w-14 h-14 rounded-xl mx-auto lg:mx-0 mb-4 object-cover shadow-sm"
                        />
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                            Iniciar sesión
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
                            Sincroniza tus estadísticas en Supabase (opcional).
                        </p>
                    </div>

                    {!isSupabaseReady && (
                        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
                            Supabase aún no está configurado en <code>.env</code>. Puedes seguir usando ZipFlow 100% gratis como invitado.
                        </div>
                    )}

                    {isLocked && (
                        <div className="mb-5 flex items-center gap-3 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                            <Lock size={18} className="shrink-0" />
                            <span>
                                Bloqueo temporal activo ({attempts} intentos). Podrás reintentar en{" "}
                                <strong>{remainingSeconds}s</strong>.
                            </span>
                        </div>
                    )}

                    {error && !isLocked && (
                        <div className="mb-5 p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-sm rounded-xl">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
                        {/* Campo trampa invisible para bots (Honeypot) */}
                        <div className="sr-only" aria-hidden="true">
                            <label htmlFor="login-company-site">Website</label>
                            <input
                                id="login-company-site"
                                type="text"
                                tabIndex={-1}
                                autoComplete="off"
                                value={honeypot}
                                onChange={(e) => setHoneypot(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                                Correo electrónico
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="ejemplo@correo.com"
                                required
                                disabled={isLocked || loading}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-700 focus:ring-2 focus:ring-sky-500 outline-none bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-white disabled:opacity-60"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                                Contraseña
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                disabled={isLocked || loading}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-700 focus:ring-2 focus:ring-sky-500 outline-none bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-white disabled:opacity-60"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || isLocked}
                            className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLocked
                                ? `Bloqueado (${remainingSeconds}s)`
                                : loading
                                  ? "Entrando..."
                                  : "Iniciar sesión"}
                        </button>
                    </form>

                    {isSupabaseReady && (
                        <button
                            type="button"
                            disabled={isLocked}
                            onClick={handleGoogle}
                            className="mt-3 w-full py-3 rounded-xl border border-gray-300 dark:border-slate-700 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition disabled:opacity-50"
                        >
                            Continuar con Google
                        </button>
                    )}

                    <div className="mt-6 flex flex-col items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <p>
                            ¿No tienes cuenta?{" "}
                            <Link to={ROUTES.REGISTER} className="text-sky-600 dark:text-sky-400 font-semibold hover:underline">
                                Crear cuenta gratis
                            </Link>
                        </p>
                        <Link to={ROUTES.HOME} className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
                            ← Seguir usando ZipFlow sin cuenta
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
