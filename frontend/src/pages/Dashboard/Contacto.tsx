import { useState, type FormEvent } from "react";
import Swal from "sweetalert2";
import { Mail, Send, Copy, ShieldCheck, PawPrint, ExternalLink } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { sanitizeDisplayText } from "../../utils/security";

// Partes fragmentadas para evitar que bots recolectores de correo encuentren la dirección plana en el bundle
const MAIL_USER_SEGMENTS = ["al2222", "10667"];
const MAIL_DOMAIN_SEGMENTS = ["gmail", "com"];

function assembleSupportAddress(): string {
    return `${MAIL_USER_SEGMENTS.join("")}\u0040${MAIL_DOMAIN_SEGMENTS.join(".")}`;
}

export default function Contacto() {
    const [name, setName] = useState("");
    const [senderEmail, setSenderEmail] = useState("");
    const [topic, setTopic] = useState("Soporte técnico");
    const [message, setMessage] = useState("");
    const [honeypot, setHoneypot] = useState("");
    const [lastSentAt, setLastSentAt] = useState(0);

    const handleCopyEmail = async () => {
        try {
            await navigator.clipboard.writeText(assembleSupportAddress());
            await Swal.fire({
                toast: true,
                position: "top-end",
                icon: "success",
                title: "Correo copiado al portapapeles",
                showConfirmButton: false,
                timer: 2000,
            });
        } catch {
            await Swal.fire({
                title: "Correo de contacto",
                text: assembleSupportAddress(),
                icon: "info",
            });
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        // Trampa anti-bot
        if (honeypot.trim() !== "") {
            await Swal.fire("Bloqueado", "Actividad automatizada detectada.", "warning");
            return;
        }

        // Cooldown de 30s anti-spam
        const now = Date.now();
        if (now - lastSentAt < 30_000) {
            await Swal.fire(
                "Espera un momento",
                "Ya preparaste un mensaje hace unos segundos. Espera 30s para enviar otro.",
                "info"
            );
            return;
        }

        const cleanName = sanitizeDisplayText(name, 80);
        const cleanReply = sanitizeDisplayText(senderEmail, 120);
        const cleanMsg = sanitizeDisplayText(message, 1500);

        if (cleanName.length < 2 || cleanMsg.length < 10) {
            await Swal.fire(
                "Completa el mensaje",
                "Por favor escribe tu nombre y un mensaje de al menos 10 caracteres.",
                "warning"
            );
            return;
        }

        const targetEmail = assembleSupportAddress();
        const subject = `[ZipFlow • ${topic}] Mensaje de ${cleanName}`;
        const body = [
            `Nombre: ${cleanName}`,
            `Correo de respuesta: ${cleanReply}`,
            `Motivo: ${topic}`,
            "",
            "Mensaje:",
            cleanMsg,
        ].join("\n");

        const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
            targetEmail
        )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        const mailtoUrl = `mailto:${targetEmail}?subject=${encodeURIComponent(
            subject
        )}&body=${encodeURIComponent(body)}`;

        setLastSentAt(now);

        const action = await Swal.fire({
            title: "¡Mensaje listo para enviar!",
            text: "Elige cómo deseas enviarlo directo a nuestra bandeja (así garantizamos entrega real sin servidores intermedios).",
            icon: "success",
            showDenyButton: true,
            showCancelButton: true,
            confirmButtonText: "Abrir Gmail Web",
            denyButtonText: "App de correo",
            cancelButtonText: "Copiar mensaje",
            confirmButtonColor: "#0284c7",
            denyButtonColor: "#0f766e",
        });

        if (action.isConfirmed) {
            window.open(gmailComposeUrl, "_blank", "noopener,noreferrer");
        } else if (action.isDenied) {
            window.location.href = mailtoUrl;
        } else if (action.dismiss === Swal.DismissReason.cancel) {
            await navigator.clipboard.writeText(`Para: ${targetEmail}\nAsunto: ${subject}\n\n${body}`);
            await Swal.fire({
                toast: true,
                position: "top-end",
                icon: "success",
                title: "Mensaje y destinatario copiados",
                showConfirmButton: false,
                timer: 2200,
            });
        }
    };

    return (
        <DashboardLayout>
            <div className="p-4 sm:p-8 max-w-4xl mx-auto pb-20">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                    Contacto y Soporte
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm">
                    ¿Encontraste un error, tienes una sugerencia o quieres colaborar con un refugio animal? Escríbenos directo.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Tarjeta lateral con correo protegido con viñetas */}
                    <div className="space-y-4 md:col-span-1">
                        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-2xs">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2.5 bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 rounded-xl">
                                    <Mail size={20} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-gray-800 dark:text-white">
                                        Correo directo
                                    </h3>
                                    <p className="text-[11px] text-gray-400">
                                        Protegido contra bots de spam
                                    </p>
                                </div>
                            </div>

                            {/* Visualización en viñetas sin texto plano scrapable */}
                            <ul className="space-y-1.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 p-3 text-xs font-mono text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-800 select-none">
                                <li>• Usuario: <strong>al222210667</strong></li>
                                <li>• Símbolo: <strong>(arroba)</strong></li>
                                <li>• Proveedor: <strong>gmail</strong></li>
                                <li>• Terminación: <strong>.com</strong></li>
                            </ul>

                            <div className="mt-3 flex flex-col gap-2">
                                <button
                                    type="button"
                                    onClick={handleCopyEmail}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300"
                                >
                                    <Copy size={14} /> Copiar dirección
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const to = assembleSupportAddress();
                                        window.open(
                                            `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}`,
                                            "_blank",
                                            "noopener,noreferrer"
                                        );
                                    }}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 transition hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                    <ExternalLink size={14} /> Redactar en Gmail
                                </button>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-emerald-200/70 dark:border-emerald-900/40 bg-emerald-50/70 dark:bg-emerald-950/20 p-5 text-xs text-emerald-800 dark:text-emerald-300 space-y-2">
                            <div className="flex items-center gap-2 font-bold">
                                <PawPrint size={16} /> Alianzas con refugios
                            </div>
                            <p className="leading-relaxed">
                                Si conoces o administras un refugio de animales rescatados que necesite apoyo, escríbenos eligiendo el motivo <strong>Causa Animal</strong>.
                            </p>
                        </div>
                    </div>

                    {/* Formulario anti-bot */}
                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm md:col-span-2">
                        <div className="mb-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <ShieldCheck size={15} className="text-emerald-500" />
                            Formulario protegido contra envío automático
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Trampa invisible para bots */}
                            <div className="sr-only" aria-hidden="true">
                                <label htmlFor="contact-website">Website</label>
                                <input
                                    id="contact-website"
                                    type="text"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={honeypot}
                                    onChange={(e) => setHoneypot(e.target.value)}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Nombre
                                    </label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Tu nombre"
                                        maxLength={80}
                                        required
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-gray-800 dark:text-white text-sm focus:outline-none focus:border-sky-600"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Tu correo (para responderte)
                                    </label>
                                    <input
                                        type="email"
                                        value={senderEmail}
                                        onChange={(e) => setSenderEmail(e.target.value)}
                                        placeholder="tu@correo.com"
                                        required
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-gray-800 dark:text-white text-sm focus:outline-none focus:border-sky-600"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Motivo
                                </label>
                                <select
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-gray-800 dark:text-white text-sm focus:outline-none focus:border-sky-600"
                                >
                                    <option value="Soporte técnico">Soporte técnico / Error</option>
                                    <option value="Causa Animal">Causa Animal / Refugio</option>
                                    <option value="Patrocinio">Patrocinio / Video de apoyo</option>
                                    <option value="Sugerencia">Sugerencia de nueva función</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Mensaje
                                </label>
                                <textarea
                                    rows={4}
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Cuéntanos en qué podemos ayudarte..."
                                    maxLength={1500}
                                    required
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-gray-800 dark:text-white text-sm focus:outline-none focus:border-sky-600 resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-sm"
                            >
                                <Send size={16} /> Preparar y enviar mensaje
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
