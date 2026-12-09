import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Heart, PawPrint, Edit3 } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { ROUTES } from "../../routes/routeConfig";

const DONATION_TIERS = [
    {
        title: "Croquetas del día 🐶",
        amount: "$2 USD",
        description: "Aporta alimento para perros y gatos rescatados en refugios aliados.",
        highlight: "border-blue-200 dark:border-slate-800",
        badge: "Apoyo rápido",
    },
    {
        title: "Cuidado Veterinario 🩺",
        amount: "$5 USD",
        description: "Ayuda a cubrir vacunas, desparasitación y medicinas urgentes.",
        highlight: "border-emerald-500",
        badge: "Más popular",
    },
    {
        title: "Rescate Completo ❤️",
        amount: "$15 USD",
        description: "Impulsa campañas de esterilización y mantenimiento de servidores gratuitos.",
        highlight: "border-rose-400",
        badge: "Gran impacto",
    },
];

export default function Perfil() {
    const { user, isAuthenticated, updateDisplayName } = useAuth();
    const donationUrl = import.meta.env.VITE_DONATION_URL || "https://ko-fi.com";
    const donationPct = import.meta.env.VITE_DONATION_PERCENTAGE || "50";

    const handleEdit = async () => {
        if (!user) return;
        const { value: newName } = await Swal.fire({
            title: "Editar Nombre",
            input: "text",
            inputValue: user.name,
            showCancelButton: true,
            confirmButtonText: "Guardar",
            cancelButtonText: "Cancelar",
        });

        if (newName && newName !== user.name) {
            try {
                await updateDisplayName(newName);
                Swal.fire("¡Éxito!", "Nombre actualizado correctamente.", "success");
            } catch {
                Swal.fire("Error", "No se pudo actualizar el nombre.", "error");
            }
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto pb-16 px-4">
                {/* Tarjeta de perfil */}
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">
                            {isAuthenticated ? user?.name : "Modo Invitado (100% Gratis)"}
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {isAuthenticated
                                ? user?.email
                                : "No necesitas cuenta para usar ZipFlow, pero puedes iniciar sesión para sincronizar tu historial."}
                        </p>
                    </div>

                    {isAuthenticated ? (
                        <button
                            onClick={handleEdit}
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
                        >
                            <Edit3 size={16} /> Editar nombre
                        </button>
                    ) : (
                        <div className="flex gap-2">
                            <Link
                                to={ROUTES.LOGIN}
                                className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
                            >
                                Iniciar sesión
                            </Link>
                            <Link
                                to={ROUTES.REGISTER}
                                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200"
                            >
                                Crear cuenta
                            </Link>
                        </div>
                    )}
                </div>

                {/* Sección de Donaciones & Causa Animal */}
                <div className="mb-8 text-center">
                    <div className="inline-flex items-center gap-2 rounded-full bg-rose-100 dark:bg-rose-950/40 px-4 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-300 mb-3">
                        <PawPrint size={15} />
                        Transparencia Social • {donationPct}% destinado a ayuda animal y personas vulnerables
                    </div>
                    <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
                        ZipFlow es Gratis gracias a ti ❤️
                    </h2>
                    <p className="mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        Eliminamos las suscripciones mensuales. Si nuestra herramienta te ayudó, considera hacer una donación voluntaria o ver un video de apoyo.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    {DONATION_TIERS.map((tier) => (
                        <div
                            key={tier.title}
                            className={`bg-white dark:bg-gray-900 border-2 ${tier.highlight} rounded-2xl p-6 flex flex-col shadow-sm transition hover:-translate-y-1`}
                        >
                            <span className="self-start rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-bold text-blue-600 dark:text-blue-400">
                                {tier.badge}
                            </span>
                            <h3 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
                                {tier.title}
                            </h3>
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 flex-1">
                                {tier.description}
                            </p>
                            <div className="mt-5 text-3xl font-extrabold text-gray-900 dark:text-white">
                                {tier.amount}
                            </div>
                            <a
                                href={donationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
                            >
                                <Heart size={16} className="fill-current" />
                                Donar ahora
                            </a>
                        </div>
                    ))}
                </div>
            </div>
        </DashboardLayout>
    );
}
