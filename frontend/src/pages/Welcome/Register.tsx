import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import useAuthRateLimit from "../../hooks/useAuthRateLimit";
import { ROUTES } from "../../routes/routeConfig";
import { sanitizeDisplayText } from "../../utils/security";
import logo from "../../assets/img/Logo.jpeg";

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [honeypot, setHoneypot] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { signUpWithEmail } = useAuth();
    const {
        attempts,
        isLocked,
        remainingSeconds,
        recordFailure,
        triggerBotLock,
        resetAttempts,
    } = useAuthRateLimit("register");
    const navigate = useNavigate();

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");

        if (honeypot.trim() !== "") {
            triggerBotLock();
            setError("Registro bloqueado temporalmente por actividad sospechosa.");
            return;
        }

        if (isLocked) {
            setError(`Demasiados intentos de registro. Espera ${remainingSeconds}s.`);
            return;
        }

        const cleanName = sanitizeDisplayText(name, 80);
        if (cleanName.length < 2) {
            setError("Ingresa un nombre válido (mínimo 2 caracteres).");
            return;
        }

        if (password.length < 8) {
            setError("Por seguridad, la contraseña debe tener al menos 8 caracteres.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Las contraseñas no coinciden.");
            return;
        }

        setLoading(true);
        try {
            const { needsEmailConfirm } = await signUpWithEmail(
                cleanName,
                email.trim().toLowerCase(),
                password
            );
            resetAttempts();
            await Swal.fire({
                title: "¡Cuenta creada!",
                text: needsEmailConfirm
                    ? "Revisa tu correo para confirmar tu cuenta e iniciar sesión."
                    : "Bienvenido a ZipFlow.",
                icon: "success",
                confirmButtonColor: "#0284c7",
            });
            navigate(needsEmailConfirm ? ROUTES.LOGIN : ROUTES.DASHBOARD);
        } catch (err) {
            const lockSecs = recordFailure();
            if (lockSecs > 0) {
                setError(
                    `Demasiados intentos de registro. Espera ${lockSecs} segundos para volver a intentar.`
                );
            } else {
                setError(
                    err instanceof Error ? err.message : "No se pudo crear la cuenta."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-6 py-10">
            <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xl p-8">
                <img
                    src={logo}
                    alt="ZipFlow"
                    className="w-16 mx-auto rounded-xl mb-5"
                />

                <h1 className="text-3xl font-bold text-center text-slate-800 dark:text-white">
                    Únete a ZipFlow 🐾
                </h1>

                <p className="text-center text-slate-500 dark:text-slate-400 mt-2 text-sm">
                    Cuenta opcional y gratuita para sincronizar tus estadísticas.
                </p>

                <div className="mt-5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 p-4">
                    <p className="font-semibold text-sky-700 dark:text-sky-300 text-sm">
                        🎁 Beneficios de registrarte:
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        <li>✅ Historial sincronizado en cualquier dispositivo</li>
                        <li>✅ Contador personal de MB ahorrados e impacto</li>
                        <li>✅ 100% gratis para siempre, sin tarjetas</li>
                    </ul>
                </div>

                {isLocked && (
                    <div className="mt-5 flex items-center gap-3 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                        <Lock size={16} className="shrink-0" />
                        <span>
                            Límite de intentos alcanzado ({attempts}). Reintenta en{" "}
                            <strong>{remainingSeconds}s</strong>.
                        </span>
                    </div>
                )}

                {error && !isLocked && (
                    <div className="mt-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {/* Campo trampa invisible para bots (Honeypot) */}
                    <div className="sr-only" aria-hidden="true">
                        <label htmlFor="reg-company-site">Company Website</label>
                        <input
                            id="reg-company-site"
                            type="text"
                            tabIndex={-1}
                            autoComplete="off"
                            value={honeypot}
                            onChange={(e) => setHoneypot(e.target.value)}
                        />
                    </div>

                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nombre completo"
                        maxLength={80}
                        required
                        disabled={isLocked || loading}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-60"
                    />

                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Correo electrónico"
                        required
                        disabled={isLocked || loading}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-60"
                    />

                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Contraseña (mín. 8 caracteres)"
                        minLength={8}
                        required
                        disabled={isLocked || loading}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-60"
                    />

                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirmar contraseña"
                        minLength={8}
                        required
                        disabled={isLocked || loading}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-60"
                    />

                    <button
                        type="submit"
                        disabled={loading || isLocked}
                        className="w-full rounded-xl bg-sky-600 py-3 text-white font-semibold hover:bg-sky-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLocked
                            ? `Bloqueado (${remainingSeconds}s)`
                            : loading
                              ? "Creando cuenta..."
                              : "Crear cuenta gratis"}
                    </button>
                </form>

                <div className="mt-6 text-center space-y-2 text-sm text-slate-500 dark:text-slate-400">
                    <p>
                        ¿Ya tienes una cuenta?{" "}
                        <Link to={ROUTES.LOGIN} className="text-sky-600 dark:text-sky-400 font-semibold hover:underline">
                            Inicia sesión
                        </Link>
                    </p>
                    <Link to={ROUTES.HOME} className="block text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
                        ← Comprimir sin crear cuenta
                    </Link>
                </div>
            </div>
        </div>
    );
}
