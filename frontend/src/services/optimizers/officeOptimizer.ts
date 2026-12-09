import JSZip from "jszip";
import imageCompression from "browser-image-compression";
import type { CompressionLevel } from "../../types/compressionLevel";
import { buildOptimizedFileName, getFileExtension } from "./fileClassifier";

const OFFICE_MIME: Record<string, string> = {
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

const LEVEL_SETTINGS: Record<CompressionLevel, { quality: number; maxDim: number }> = {
    low: { quality: 0.85, maxDim: 2560 },
    medium: { quality: 0.68, maxDim: 1600 },
    high: { quality: 0.48, maxDim: 1200 },
};

const MAX_OFFICE_ENTRIES = 1500;
const MAX_MEDIA_TOTAL_BYTES = 150 * 1024 * 1024; // 150 MB anti Zip-Bomb

export async function optimizeOfficeFile(
    file: File,
    level: CompressionLevel,
    onProgress?: (progress: number, statusText: string) => void
): Promise<{ blob: Blob; fileName: string; engine: string; note?: string }> {
    const ext = getFileExtension(file.name);
    const mime = OFFICE_MIME[ext] || "application/octet-stream";

    onProgress?.(10, `Analizando documento ${ext.toUpperCase()}...`);
    const buffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(buffer);

    const allPaths = Object.keys(zip.files);
    if (allPaths.length > MAX_OFFICE_ENTRIES) {
        throw new Error(
            "El documento contiene demasiados archivos internos (posible archivo corrupto o Zip Bomb)."
        );
    }

    const mediaPaths = allPaths.filter((path) => {
        const entry = zip.files[path];
        if (entry.dir) return false;
        const lower = path.toLowerCase();
        // Protege contra path traversal interno
        if (lower.includes("..") || lower.startsWith("/")) return false;
        return (
            lower.includes("/media/") &&
            (lower.endsWith(".jpg") ||
                lower.endsWith(".jpeg") ||
                lower.endsWith(".png") ||
                lower.endsWith(".webp"))
        );
    });

    const settings = LEVEL_SETTINGS[level];
    let optimizedImagesCount = 0;
    let totalExtractedBytes = 0;

    for (let i = 0; i < mediaPaths.length; i++) {
        const path = mediaPaths[i];
        onProgress?.(
            15 + Math.round(((i + 1) / Math.max(mediaPaths.length, 1)) * 60),
            `Optimizando imagen interna ${i + 1}/${mediaPaths.length}...`
        );

        const entry = zip.files[path];
        const rawBytes = await entry.async("uint8array");
        totalExtractedBytes += rawBytes.byteLength;
        if (totalExtractedBytes > MAX_MEDIA_TOTAL_BYTES) {
            throw new Error(
                "El contenido multimedia descomprimido supera el límite seguro de memoria (posible Zip Bomb)."
            );
        }

        const mediaExt = getFileExtension(path);
        const mediaMime =
            mediaExt === "png"
                ? "image/png"
                : mediaExt === "webp"
                  ? "image/webp"
                  : "image/jpeg";

        try {
            const mediaFile = new File([new Uint8Array(rawBytes)], path, {
                type: mediaMime,
            });
            const compressed = await imageCompression(mediaFile, {
                maxWidthOrHeight: settings.maxDim,
                initialQuality: settings.quality,
                useWebWorker: true,
                fileType: mediaMime,
            });

            if (compressed.size < rawBytes.byteLength) {
                const compressedBytes = new Uint8Array(await compressed.arrayBuffer());
                zip.file(path, compressedBytes, {
                    compression: "DEFLATE",
                    compressionOptions: { level: 9 },
                });
                optimizedImagesCount++;
            }
        } catch {
            // Si alguna imagen interna tiene formato atípico, la dejamos intacta sin romper el documento
        }
    }

    onProgress?.(85, "Reempaquetando documento Office con compresión máxima...");
    const outBlob = await zip.generateAsync({
        type: "blob",
        mimeType: mime,
        compression: "DEFLATE",
        compressionOptions: { level: 9 },
    });

    if (outBlob.size >= file.size) {
        return {
            blob: file,
            fileName: buildOptimizedFileName(file.name, "_optimizado"),
            engine: "OOXML Optimizer (Original conservado)",
            note:
                mediaPaths.length === 0
                    ? "El documento no contenía imágenes pesadas incrustadas y ya estaba comprimido."
                    : "El documento original ya tenía un tamaño óptimo.",
        };
    }

    onProgress?.(100, "Documento optimizado.");
    return {
        blob: outBlob,
        fileName: buildOptimizedFileName(file.name, "_optimizado"),
        engine: `JSZip DEFLATE + ${optimizedImagesCount} imágenes internas optimizadas`,
    };
}
