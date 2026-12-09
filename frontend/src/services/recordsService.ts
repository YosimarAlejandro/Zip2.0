import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { sanitizeDisplayText, sanitizeFileName } from "../utils/security";
import type {
    CommunityImpactStats,
    CompressionResponse,
    FileHistoryRecord,
} from "../types/compression";

const LOCAL_HISTORY_KEY = "zipflow-local-history";
const LOCAL_IMPACT_KEY = "zipflow-local-impact";

const DEFAULT_IMPACT: CommunityImpactStats = {
    totalFilesProcessed: 0,
    totalMbSaved: 0,
    totalVideosWatched: 0,
    totalDonatedUsd: 0,
};

function getLocalHistory(): FileHistoryRecord[] {
    try {
        const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveLocalHistory(items: FileHistoryRecord[]) {
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(items.slice(0, 100)));
}

function getLocalImpact(): CommunityImpactStats {
    try {
        const raw = localStorage.getItem(LOCAL_IMPACT_KEY);
        return raw ? { ...DEFAULT_IMPACT, ...JSON.parse(raw) } : DEFAULT_IMPACT;
    } catch {
        return DEFAULT_IMPACT;
    }
}

function updateLocalImpact(files: number, savedMb: number, videos: number) {
    const current = getLocalImpact();
    const updated: CommunityImpactStats = {
        ...current,
        totalFilesProcessed: current.totalFilesProcessed + files,
        totalMbSaved: Number((current.totalMbSaved + Math.max(savedMb, 0)).toFixed(2)),
        totalVideosWatched: current.totalVideosWatched + videos,
    };
    localStorage.setItem(LOCAL_IMPACT_KEY, JSON.stringify(updated));
    return updated;
}

export async function recordCompressionResult(
    result: CompressionResponse,
    userId?: string | null
): Promise<void> {
    const savedMb = Math.max(result.originalSizeMB - result.optimizedSizeMB, 0);

    // Siempre actualizamos impacto local para feedback inmediato
    updateLocalImpact(1, savedMb, 0);

    const safeOriginal = sanitizeFileName(result.originalFile);
    const safeOptimized = sanitizeFileName(result.optimizedFile);

    const localRecord: FileHistoryRecord = {
        id: crypto.randomUUID(),
        operationType: result.operationType,
        fileCategory: result.fileCategory,
        originalFileName: safeOriginal,
        optimizedFileName: safeOptimized,
        originalSizeMB: result.originalSizeMB,
        optimizedSizeMB: result.optimizedSizeMB,
        reductionPercentage: result.reductionPercentage,
        compressionLevel: result.compressionLevel,
        createdAt: result.createdAt,
    };

    const existing = getLocalHistory();
    saveLocalHistory([localRecord, ...existing]);

    if (!isSupabaseConfigured || !supabase) return;

    // 1. Impacto global comunitario (invitados y registrados, con límites seguros)
    const clampedSaved = Math.min(500, Math.max(0, Number(savedMb.toFixed(2))));
    const { error: rpcError } = await supabase.rpc("increment_community_impact", {
        p_files: 1,
        p_saved_mb: clampedSaved,
        p_videos: 0,
    });
    if (rpcError) {
        console.warn("No se pudo actualizar community_impact en Supabase:", rpcError.message);
    }

    // 2. Historial personal si inició sesión
    if (userId) {
        const { error } = await supabase.from("file_records").insert({
            user_id: userId,
            operation_type: result.operationType,
            file_category: result.fileCategory,
            original_file_name: sanitizeDisplayText(safeOriginal, 240),
            optimized_file_name: sanitizeDisplayText(safeOptimized, 240),
            original_size_mb: result.originalSizeMB,
            optimized_size_mb: result.optimizedSizeMB,
            reduction_percentage: result.reductionPercentage,
            compression_level: result.compressionLevel,
        });
        if (error) {
            console.warn("No se pudo guardar el registro en Supabase:", error.message);
        }
    }
}

export async function recordRewardVideoWatched(): Promise<void> {
    updateLocalImpact(0, 0, 1);

    if (!isSupabaseConfigured || !supabase) return;

    const { error } = await supabase.rpc("increment_community_impact", {
        p_files: 0,
        p_saved_mb: 0,
        p_videos: 1,
    });
    if (error) {
        console.warn("No se pudo registrar video en Supabase:", error.message);
    }
}

export async function fetchFileHistory(userId?: string | null): Promise<FileHistoryRecord[]> {
    if (isSupabaseConfigured && supabase && userId) {
        const { data, error } = await supabase
            .from("file_records")
            .select("*")
            .eq("user_id", userId)
            .order("created_at", { ascending: false });

        if (!error && data) {
            return data.map((row) => ({
                id: row.id,
                operationType: row.operation_type,
                fileCategory: row.file_category,
                originalFileName: row.original_file_name,
                optimizedFileName: row.optimized_file_name,
                originalSizeMB: Number(row.original_size_mb),
                optimizedSizeMB: Number(row.optimized_size_mb),
                reductionPercentage: Number(row.reduction_percentage),
                compressionLevel: row.compression_level,
                createdAt: row.created_at,
            }));
        }
    }

    return getLocalHistory();
}

export async function deleteFileHistoryItem(id: string, userId?: string | null): Promise<void> {
    const filtered = getLocalHistory().filter((item) => item.id !== id);
    saveLocalHistory(filtered);

    if (isSupabaseConfigured && supabase && userId) {
        const { error } = await supabase
            .from("file_records")
            .delete()
            .eq("id", id)
            .eq("user_id", userId);

        if (error) {
            throw new Error(error.message);
        }
    }
}

export async function fetchCommunityImpact(): Promise<CommunityImpactStats> {
    const local = getLocalImpact();

    if (!isSupabaseConfigured || !supabase) {
        return local;
    }

    const { data, error } = await supabase
        .from("community_impact")
        .select("*")
        .eq("id", 1)
        .single();

    if (error || !data) {
        return local;
    }

    return {
        totalFilesProcessed: Number(data.total_files_processed ?? 0),
        totalMbSaved: Number(data.total_mb_saved ?? 0),
        totalVideosWatched: Number(data.total_videos_watched ?? 0),
        totalDonatedUsd: Number(data.total_donated_usd ?? 0),
    };
}
