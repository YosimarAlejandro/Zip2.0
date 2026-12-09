import type {
    CompressionResponse,
    FileCategory,
    OperationMode,
} from "../types/compression";
import type { CompressionLevel } from "../types/compressionLevel";
import {
    calcReductionPercentage,
    detectFileCategory,
    toMB,
} from "./optimizers/fileClassifier";
import { optimizeImageBlob } from "./optimizers/imageOptimizer";
import {
    imagesToPdf,
    mergePdfFiles,
    optimizePdfFile,
} from "./optimizers/pdfOptimizer";
import { optimizeOfficeFile } from "./optimizers/officeOptimizer";
import { optimizeVideoFile } from "./optimizers/videoOptimizer";
import { bundleFilesToZip } from "./optimizers/archiveOptimizer";
import {
    enforceFileSizeLimit,
    MAX_FILES_PER_BATCH,
    MAX_TOTAL_BATCH_MB,
    sanitizeFileName,
    validateFileMagicBytes,
} from "../utils/security";

export interface ProcessFilesOptions {
    mode: OperationMode;
    compressionLevel: CompressionLevel;
    convertImagesToWebP?: boolean;
    optimizeBeforeZip?: boolean;
    onProgress?: (progress: number, statusText: string) => void;
}

export async function processFiles(
    files: File[],
    options: ProcessFilesOptions
): Promise<CompressionResponse> {
    if (files.length === 0) {
        throw new Error("Selecciona al menos un archivo para continuar.");
    }

    if (files.length > MAX_FILES_PER_BATCH) {
        throw new Error(
            `Por seguridad y estabilidad del navegador, el máximo permitido por lote es de ${MAX_FILES_PER_BATCH} archivos.`
        );
    }

    const totalOriginalBytes = files.reduce((acc, f) => acc + f.size, 0);
    const totalOriginalMB = totalOriginalBytes / 1024 / 1024;
    if (totalOriginalMB > MAX_TOTAL_BATCH_MB) {
        throw new Error(
            `El lote pesa ${totalOriginalMB.toFixed(1)} MB. El límite seguro por operación es ${MAX_TOTAL_BATCH_MB} MB.`
        );
    }

    options.onProgress?.(3, "Verificando integridad y firma de archivos...");
    for (const file of files) {
        const cat = detectFileCategory(file);
        enforceFileSizeLimit(file, cat);
        await validateFileMagicBytes(file, cat);
    }

    const warnings: string[] = [];

    let outBlob: Blob;
    let outFileName: string;
    let engineUsed: string;
    let fileCategory: FileCategory;

    if (options.mode === "merge_pdf") {
        const pdfFiles = files.filter((f) => detectFileCategory(f) === "pdf");
        if (pdfFiles.length < 2) {
            throw new Error("Necesitas al menos 2 archivos PDF para unirlos.");
        }
        if (pdfFiles.length !== files.length) {
            warnings.push("Se omitieron archivos que no son PDF al unir PDFs.");
        }

        const res = await mergePdfFiles(
            pdfFiles,
            options.compressionLevel,
            options.onProgress
        );
        outBlob = res.blob;
        outFileName = sanitizeFileName(res.fileName);
        engineUsed = res.engine;
        fileCategory = "pdf";
        if (res.note) warnings.push(res.note);
    } else if (options.mode === "images_to_pdf") {
        const imgFiles = files.filter((f) => detectFileCategory(f) === "image");
        if (imgFiles.length === 0) {
            throw new Error("Selecciona al menos 1 imagen para convertir a PDF.");
        }
        if (imgFiles.length !== files.length) {
            warnings.push("Se omitieron archivos que no son imagen al generar el PDF.");
        }

        const res = await imagesToPdf(
            imgFiles,
            options.compressionLevel,
            options.onProgress
        );
        outBlob = res.blob;
        outFileName = sanitizeFileName(res.fileName);
        engineUsed = res.engine;
        fileCategory = "image";
    } else if (options.mode === "bundle_zip" || files.length > 1) {
        const res = await bundleFilesToZip(
            files,
            options.compressionLevel,
            options.optimizeBeforeZip ?? true,
            options.onProgress
        );
        outBlob = res.blob;
        outFileName = sanitizeFileName(res.fileName);
        engineUsed = res.engine;
        fileCategory = files.length === 1 ? detectFileCategory(files[0]) : "mixed";
    } else {
        const file = files[0];
        fileCategory = detectFileCategory(file);

        if (fileCategory === "image") {
            const res = await optimizeImageBlob(file, {
                level: options.compressionLevel,
                convertToWebP: options.convertImagesToWebP,
                onProgress: options.onProgress,
            });
            outBlob = res.blob;
            outFileName = sanitizeFileName(res.fileName);
            engineUsed = res.engine;
            if (res.note) warnings.push(res.note);
        } else if (fileCategory === "pdf") {
            const res = await optimizePdfFile(
                file,
                options.compressionLevel,
                options.onProgress
            );
            outBlob = res.blob;
            outFileName = sanitizeFileName(res.fileName);
            engineUsed = res.engine;
            if (res.note) warnings.push(res.note);
        } else if (fileCategory === "office") {
            const res = await optimizeOfficeFile(
                file,
                options.compressionLevel,
                options.onProgress
            );
            outBlob = res.blob;
            outFileName = sanitizeFileName(res.fileName);
            engineUsed = res.engine;
            if (res.note) warnings.push(res.note);
        } else if (fileCategory === "video") {
            const res = await optimizeVideoFile(
                file,
                options.compressionLevel,
                options.onProgress
            );
            outBlob = res.blob;
            outFileName = sanitizeFileName(res.fileName);
            engineUsed = res.engine;
            if (res.note) warnings.push(res.note);
        } else {
            const res = await bundleFilesToZip(
                [file],
                options.compressionLevel,
                false,
                options.onProgress
            );
            outBlob = res.blob;
            outFileName = sanitizeFileName(res.fileName);
            engineUsed = res.engine;
        }
    }

    const originalSizeMB = toMB(totalOriginalBytes);
    const optimizedSizeMB = toMB(outBlob.size);
    const reductionPercentage = calcReductionPercentage(
        totalOriginalBytes,
        outBlob.size
    );

    const downloadUrl = URL.createObjectURL(outBlob);

    const safeFirstName = sanitizeFileName(files[0].name);
    return {
        message: "¡Proceso completado 100% en tu dispositivo!",
        operationType: options.mode,
        fileCategory,
        compressionLevel: options.compressionLevel,
        engineUsed,
        originalFile:
            files.length === 1
                ? safeFirstName
                : `${files.length} archivos (${safeFirstName}...)`,
        originalSizeMB,
        optimizedFile: outFileName,
        optimizedSizeMB,
        reductionPercentage,
        blob: outBlob,
        downloadUrl,
        createdAt: new Date().toISOString(),
        warnings: warnings.length > 0 ? warnings : undefined,
    };
}
