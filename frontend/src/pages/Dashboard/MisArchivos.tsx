import { useState, useEffect } from "react";
import { Trash2, FileText, ShieldCheck } from "lucide-react";
import Swal from "sweetalert2";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import {
    deleteFileHistoryItem,
    fetchFileHistory,
} from "../../services/recordsService";
import type { FileHistoryRecord } from "../../types/compression";

export default function MisArchivos() {
    const [archivos, setArchivos] = useState<FileHistoryRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const { user, isAuthenticated } = useAuth();

    useEffect(() => {
        let mounted = true;
        fetchFileHistory(user?.id)
            .then((data) => {
                if (mounted) setArchivos(data);
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });
        return () => {
            mounted = false;
        };
    }, [user?.id]);

    const handleDelete = async (fileId: string) => {
        const isDark = document.documentElement.classList.contains("dark");
        const swalBackground = isDark ? "#1e293b" : "#ffffff";
        const swalTextColor = isDark ? "#ffffff" : "#0f172a";

        const result = await Swal.fire({
            title: "¿Eliminar registro?",
            text: "Se borrará de tu historial de estadísticas.",
            icon: "warning",
            background: swalBackground,
            color: swalTextColor,
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#64748b",
            confirmButtonText: "Sí, borrar",
            cancelButtonText: "Cancelar",
        });

        if (result.isConfirmed) {
            try {
                await deleteFileHistoryItem(fileId, user?.id);
                setArchivos((prev) => prev.filter((item) => item.id !== fileId));
                Swal.fire({
                    title: "¡Eliminado!",
                    text: "El registro fue eliminado.",
                    icon: "success",
                    background: swalBackground,
                    color: swalTextColor,
                });
            } catch {
                Swal.fire({
                    title: "Error",
                    text: "No se pudo eliminar el registro.",
                    icon: "error",
                    background: swalBackground,
                    color: swalTextColor,
                });
            }
        }
    };

    return (
        <DashboardLayout>
            <div className="w-full px-4 sm:px-6 lg:px-8 pb-14">
                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Historial de Optimizaciones
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {isAuthenticated
                                ? "Sincronizado con tu cuenta de Supabase."
                                : "Guardado localmente en este navegador (inicia sesión para sincronizar en la nube)."}
                        </p>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <ShieldCheck size={16} />
                        Solo guardamos métricas; tus archivos nunca se suben.
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-900 border border-blue-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center text-gray-500">
                            Cargando historial...
                        </div>
                    ) : archivos.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            Aún no tienes archivos procesados en tu historial.
                        </div>
                    ) : (
                        <div className="w-full overflow-x-auto max-h-[550px] overflow-y-auto">
                            <table className="w-full text-left min-w-[750px] border-collapse bg-white dark:bg-gray-900">
                                <thead className="bg-blue-600 text-white dark:bg-gray-800 dark:text-gray-200 text-xs uppercase tracking-wider sticky top-0 z-10">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Archivo / Salida</th>
                                        <th className="px-6 py-4 font-semibold">Original</th>
                                        <th className="px-6 py-4 font-semibold">Optimizado</th>
                                        <th className="px-6 py-4 font-semibold">Reducción</th>
                                        <th className="px-6 py-4 font-semibold">Tipo / Nivel</th>
                                        <th className="px-6 py-4 font-semibold">Fecha</th>
                                        <th className="px-6 py-4 font-semibold text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-blue-50 dark:divide-gray-800">
                                    {archivos.map((archivo) => (
                                        <tr
                                            key={archivo.id}
                                            className="hover:bg-blue-50 dark:hover:bg-gray-800/50 transition"
                                        >
                                            <td className="px-6 py-4 flex items-center gap-3">
                                                <div className="p-2 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg shrink-0">
                                                    <FileText size={18} />
                                                </div>
                                                <div className="min-w-0">
                                                    <p
                                                        className="font-medium text-gray-900 dark:text-white text-sm truncate max-w-[220px]"
                                                        title={archivo.originalFileName}
                                                    >
                                                        {archivo.originalFileName}
                                                    </p>
                                                    <p className="text-xs text-gray-400 truncate max-w-[220px]">
                                                        → {archivo.optimizedFileName}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                                {archivo.originalSizeMB.toFixed(2)} MB
                                            </td>
                                            <td className="px-6 py-4 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                                                {archivo.optimizedSizeMB.toFixed(2)} MB
                                            </td>
                                            <td className="px-6 py-4 text-sm text-blue-600 dark:text-blue-400 font-semibold">
                                                {archivo.reductionPercentage.toFixed(1)}%
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <span className="px-2.5 py-1 bg-blue-100 dark:bg-gray-800 text-blue-800 dark:text-gray-300 rounded-full text-xs font-medium uppercase">
                                                    {archivo.fileCategory} • {archivo.compressionLevel}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {new Date(archivo.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleDelete(archivo.id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition"
                                                    title="Eliminar del historial"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
