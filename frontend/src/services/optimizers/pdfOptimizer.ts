import { PDFDocument } from "pdf-lib";
import imageCompression from "browser-image-compression";
import type { WorkerRequest, WorkerResponse } from "@wasmedia/wghostscript";
import type { CompressionLevel } from "../../types/compressionLevel";
import { buildOptimizedFileName, getFileExtension } from "./fileClassifier";

const GS_PRESET_MAP: Record<CompressionLevel, "prepress" | "ebook" | "screen"> = {
    low: "prepress",
    medium: "ebook",
    high: "screen",
};

let gsWorker: Worker | null = null;
let requestSeq = 1;

function getGhostscriptWorker(): Worker {
    if (!gsWorker) {
        gsWorker = new Worker(
            new URL("@wasmedia/wghostscript/worker", import.meta.url),
            { type: "module" }
        );
    }
    return gsWorker;
}

function runWorkerRequest(req: Omit<WorkerRequest, "id">): Promise<Uint8Array> {
    return new Promise((resolve, reject) => {
        const worker = getGhostscriptWorker();
        const id = requestSeq++;

        const handleMessage = (event: MessageEvent<WorkerResponse>) => {
            if (event.data.id !== id) return;
            worker.removeEventListener("message", handleMessage);
            worker.removeEventListener("error", handleError);

            if (event.data.ok) {
                resolve(event.data.result as Uint8Array);
            } else {
                reject(new Error(event.data.error));
            }
        };

        const handleError = (err: ErrorEvent) => {
            worker.removeEventListener("message", handleMessage);
            worker.removeEventListener("error", handleError);
            reject(new Error(err.message || "Error en Worker de Ghostscript WASM"));
        };

        worker.addEventListener("message", handleMessage);
        worker.addEventListener("error", handleError);

        const payload = { ...req, id } as WorkerRequest;
        worker.postMessage(payload);
    });
}

async function optimizeWithPdfLibFallback(pdfBytes: Uint8Array): Promise<Uint8Array> {
    const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    doc.setTitle("");
    doc.setAuthor("");
    doc.setSubject("");
    doc.setKeywords([]);
    doc.setProducer("ZipFlow");
    doc.setCreator("ZipFlow");
    return await doc.save({ useObjectStreams: true });
}

export async function optimizePdfBytes(
    pdfBytes: Uint8Array,
    originalName: string,
    level: CompressionLevel,
    onProgress?: (progress: number, statusText: string) => void
): Promise<{ blob: Blob; fileName: string; engine: string; note?: string }> {
    const preset = GS_PRESET_MAP[level];
    let bestBytes = pdfBytes;
    let engine = "Original conservado (ya optimizado)";
    let note: string | undefined;

    onProgress?.(20, "Cargando motor Ghostscript WASM en tu navegador...");

    try {
        const copyForWorker = new Uint8Array(pdfBytes);
        onProgress?.(45, `Comprimiendo PDF con Ghostscript (${preset})...`);

        const gsBytes = await runWorkerRequest({
            type: "compressPdf",
            payload: {
                input: copyForWorker,
                opts: { preset },
            },
        });

        if (gsBytes && gsBytes.byteLength > 0 && gsBytes.byteLength < bestBytes.byteLength) {
            bestBytes = gsBytes;
            engine = `Ghostscript WASM (${preset})`;
        } else {
            note = "El PDF ya estaba comprimido al máximo; se conservó la versión más ligera.";
        }
    } catch (gsErr) {
        console.warn("Ghostscript WASM falló, usando fallback pdf-lib:", gsErr);
        onProgress?.(70, "Aplicando optimización estructural pdf-lib...");
        try {
            const fallbackBytes = await optimizeWithPdfLibFallback(pdfBytes);
            if (fallbackBytes.byteLength < bestBytes.byteLength) {
                bestBytes = fallbackBytes;
                engine = "pdf-lib (reempaquetado de objetos)";
            } else {
                note = "PDF protegido o no reducible adicionalmente; se conservó intacto.";
            }
        } catch {
            note = "PDF protegido con cifrado o formato especial; se conservó intacto.";
        }
    }

    onProgress?.(100, "PDF listo.");

    return {
        blob: new Blob([new Uint8Array(bestBytes)], { type: "application/pdf" }),
        fileName: buildOptimizedFileName(originalName, "_optimizado", "pdf"),
        engine,
        note,
    };
}

export async function optimizePdfFile(
    file: File,
    level: CompressionLevel,
    onProgress?: (progress: number, statusText: string) => void
) {
    onProgress?.(10, `Leyendo ${file.name}...`);
    const bytes = new Uint8Array(await file.arrayBuffer());
    return optimizePdfBytes(bytes, file.name, level, onProgress);
}

export async function mergePdfFiles(
    files: File[],
    level: CompressionLevel,
    onProgress?: (progress: number, statusText: string) => void
): Promise<{ blob: Blob; fileName: string; engine: string; note?: string }> {
    onProgress?.(10, `Uniendo ${files.length} PDFs...`);
    const mergedDoc = await PDFDocument.create();

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        onProgress?.(
            10 + Math.round(((i + 1) / files.length) * 35),
            `Agregando páginas de ${file.name}...`
        );
        const bytes = await file.arrayBuffer();
        const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const copiedPages = await mergedDoc.copyPages(srcDoc, srcDoc.getPageIndices());
        copiedPages.forEach((page) => mergedDoc.addPage(page));
    }

    const mergedBytes = await mergedDoc.save({ useObjectStreams: true });

    // Optimizamos el PDF unido con Ghostscript WASM para máximo ahorro
    const result = await optimizePdfBytes(
        mergedBytes,
        "documentos_unidos.pdf",
        level,
        (p, msg) => onProgress?.(45 + Math.round(p * 0.55), msg)
    );

    return {
        ...result,
        fileName: "documentos_unidos_zipflow.pdf",
        engine: `pdf-lib Merge + ${result.engine}`,
    };
}

export async function imagesToPdf(
    files: File[],
    level: CompressionLevel,
    onProgress?: (progress: number, statusText: string) => void
): Promise<{ blob: Blob; fileName: string; engine: string }> {
    const pdfDoc = await PDFDocument.create();
    const qualityMap: Record<CompressionLevel, number> = {
        low: 0.9,
        medium: 0.75,
        high: 0.55,
    };

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        onProgress?.(
            Math.round(((i + 0.5) / files.length) * 85),
            `Optimizando e insertando imagen ${i + 1}/${files.length}...`
        );

        const ext = getFileExtension(file.name);
        const isPng = ext === "png";
        const compressed = await imageCompression(file, {
            maxWidthOrHeight: level === "high" ? 1600 : 2400,
            initialQuality: qualityMap[level],
            useWebWorker: true,
            fileType: isPng ? "image/png" : "image/jpeg",
        });

        const imgBytes = await compressed.arrayBuffer();
        const embedded = isPng
            ? await pdfDoc.embedPng(imgBytes)
            : await pdfDoc.embedJpg(imgBytes);

        const page = pdfDoc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, {
            x: 0,
            y: 0,
            width: embedded.width,
            height: embedded.height,
        });
    }

    onProgress?.(92, "Generando PDF final...");
    const pdfBytes = await pdfDoc.save({ useObjectStreams: true });

    onProgress?.(100, "PDF creado.");
    return {
        blob: new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" }),
        fileName: "imagenes_unidas_zipflow.pdf",
        engine: "Browser Image Compression + pdf-lib",
    };
}
