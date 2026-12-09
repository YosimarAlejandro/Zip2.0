import imageCompression from "browser-image-compression";
import type { CompressionLevel } from "../../types/compressionLevel";
import { buildOptimizedFileName, getFileExtension } from "./fileClassifier";

export interface ImageOptimizeOptions {
    level: CompressionLevel;
    convertToWebP?: boolean;
    onProgress?: (progress: number, statusText: string) => void;
}

const QUALITY_MAP: Record<CompressionLevel, { quality: number; maxDim: number; maxSizeMB: number }> = {
    low: { quality: 0.88, maxDim: 4096, maxSizeMB: 8 },
    medium: { quality: 0.72, maxDim: 2560, maxSizeMB: 2.5 },
    high: { quality: 0.52, maxDim: 1600, maxSizeMB: 0.9 },
};

export async function optimizeImageBlob(
    file: File,
    options: ImageOptimizeOptions
): Promise<{ blob: Blob; fileName: string; engine: string; note?: string }> {
    const ext = getFileExtension(file.name);
    const preset = QUALITY_MAP[options.level];
    const targetMime = options.convertToWebP
        ? "image/webp"
        : ext === "png"
          ? "image/png"
          : ext === "webp"
            ? "image/webp"
            : "image/jpeg";

    options.onProgress?.(10, `Optimizando imagen (${file.name})...`);

    const compressed = await imageCompression(file, {
        maxSizeMB: preset.maxSizeMB,
        maxWidthOrHeight: preset.maxDim,
        useWebWorker: true,
        initialQuality: preset.quality,
        fileType: targetMime,
        onProgress: (p) => {
            options.onProgress?.(Math.min(95, Math.max(15, p)), `Comprimiendo ${file.name}...`);
        },
    });

    // Si no se pidió cambio de formato y la compresión pesó más que el original, conservamos el original
    if (!options.convertToWebP && compressed.size >= file.size) {
        return {
            blob: file,
            fileName: buildOptimizedFileName(file.name, "_optimizado"),
            engine: "Browser Image Worker (Original conservado por estar ya óptimo)",
            note: "La imagen original ya estaba altamente optimizada; se conservó sin inflar su tamaño.",
        };
    }

    const outExt = options.convertToWebP ? "webp" : ext || "jpg";
    return {
        blob: compressed,
        fileName: buildOptimizedFileName(file.name, "_optimizado", outExt),
        engine: options.convertToWebP
            ? "Browser Image Worker → WebP"
            : "Browser Image Worker",
    };
}
