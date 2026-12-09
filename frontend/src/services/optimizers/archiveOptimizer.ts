import JSZip from "jszip";
import type { CompressionLevel } from "../../types/compressionLevel";
import { detectFileCategory } from "./fileClassifier";
import { optimizeImageBlob } from "./imageOptimizer";
import { optimizePdfFile } from "./pdfOptimizer";
import { optimizeOfficeFile } from "./officeOptimizer";
import { sanitizeFileName } from "../../utils/security";

export async function bundleFilesToZip(
    files: File[],
    level: CompressionLevel,
    optimizeBeforeZip: boolean,
    onProgress?: (progress: number, statusText: string) => void
): Promise<{ blob: Blob; fileName: string; engine: string }> {
    const zip = new JSZip();

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const basePct = Math.round((i / files.length) * 80);
        onProgress?.(basePct, `Procesando ${file.name} (${i + 1}/${files.length})...`);

        let contentBlob: Blob = file;
        let entryName = sanitizeFileName(file.name);

        if (optimizeBeforeZip) {
            const category = detectFileCategory(file);
            if (category === "image") {
                const res = await optimizeImageBlob(file, { level });
                contentBlob = res.blob;
                entryName = sanitizeFileName(res.fileName);
            } else if (category === "pdf") {
                const res = await optimizePdfFile(file, level);
                contentBlob = res.blob;
                entryName = sanitizeFileName(res.fileName);
            } else if (category === "office") {
                const res = await optimizeOfficeFile(file, level);
                contentBlob = res.blob;
                entryName = sanitizeFileName(res.fileName);
            }
        }

        // Evita nombres duplicados dentro del ZIP
        let uniqueName = entryName;
        let counter = 1;
        while (zip.file(uniqueName)) {
            const dotIdx = entryName.lastIndexOf(".");
            uniqueName =
                dotIdx >= 0
                    ? `${entryName.slice(0, dotIdx)}_${counter}${entryName.slice(dotIdx)}`
                    : `${entryName}_${counter}`;
            counter++;
        }

        zip.file(uniqueName, await contentBlob.arrayBuffer(), {
            compression: "DEFLATE",
            compressionOptions: { level: 9 },
        });
    }

    onProgress?.(88, "Generando archivo ZIP final...");
    const zipBlob = await zip.generateAsync(
        {
            type: "blob",
            compression: "DEFLATE",
            compressionOptions: { level: 9 },
        },
        (meta) => {
            onProgress?.(88 + Math.round(meta.percent * 0.12), "Empaquetando ZIP...");
        }
    );

    onProgress?.(100, "Paquete ZIP listo.");
    return {
        blob: zipBlob,
        fileName:
            files.length === 1
                ? `${files[0].name.replace(/\.[^.]+$/, "")}_zipflow.zip`
                : `archivos_unidos_zipflow.zip`,
        engine: optimizeBeforeZip
            ? "Pre-optimización inteligente + ZIP DEFLATE 9"
            : "ZIP DEFLATE Nivel 9",
    };
}
