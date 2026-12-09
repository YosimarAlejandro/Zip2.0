import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import type { CompressionLevel } from "../../types/compressionLevel";
import { buildOptimizedFileName } from "./fileClassifier";

let ffmpegInstance: FFmpeg | null = null;
let ffmpegLoaded = false;

const VIDEO_PRESET_MAP: Record<CompressionLevel, { crf: string; maxWidth: number }> = {
    low: { crf: "23", maxWidth: 1920 },
    medium: { crf: "28", maxWidth: 1280 },
    high: { crf: "33", maxWidth: 854 },
};

async function ensureFfmpeg(onProgress?: (progress: number, statusText: string) => void): Promise<FFmpeg> {
    if (!ffmpegInstance) {
        ffmpegInstance = new FFmpeg();
    }

    if (!ffmpegLoaded) {
        onProgress?.(10, "Descargando motor de video FFmpeg WASM (solo la 1ª vez)...");
        const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.10/dist/esm";
        await ffmpegInstance.load({
            coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
            wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
        });
        ffmpegLoaded = true;
    }

    return ffmpegInstance;
}

export async function optimizeVideoFile(
    file: File,
    level: CompressionLevel,
    onProgress?: (progress: number, statusText: string) => void
): Promise<{ blob: Blob; fileName: string; engine: string; note?: string }> {
    const ffmpeg = await ensureFfmpeg(onProgress);
    const preset = VIDEO_PRESET_MAP[level];

    const inputName = `input_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const outputName = `output_${Date.now()}.mp4`;

    const progressHandler = ({ progress }: { progress: number }) => {
        const pct = Math.min(96, Math.max(20, Math.round(20 + progress * 75)));
        onProgress?.(pct, `Codificando video H.264... ${Math.round(progress * 100)}%`);
    };

    ffmpeg.on("progress", progressHandler);

    try {
        onProgress?.(18, "Preparando video en memoria...");
        await ffmpeg.writeFile(inputName, await fetchFile(file));

        await ffmpeg.exec([
            "-i",
            inputName,
            "-vf",
            `scale='min(${preset.maxWidth},iw)':-2`,
            "-c:v",
            "libx264",
            "-crf",
            preset.crf,
            "-preset",
            "veryfast",
            "-c:a",
            "aac",
            "-b:a",
            "96k",
            "-movflags",
            "+faststart",
            outputName,
        ]);

        const data = (await ffmpeg.readFile(outputName)) as Uint8Array;
        const outBlob = new Blob([new Uint8Array(data)], { type: "video/mp4" });

        if (outBlob.size >= file.size) {
            return {
                blob: file,
                fileName: buildOptimizedFileName(file.name, "_optimizado"),
                engine: "FFmpeg WASM (Original conservado)",
                note: "El video original ya estaba altamente comprimido.",
            };
        }

        onProgress?.(100, "Video comprimido.");
        return {
            blob: outBlob,
            fileName: buildOptimizedFileName(file.name, "_optimizado", "mp4"),
            engine: `FFmpeg WASM (H.264 CRF ${preset.crf})`,
        };
    } finally {
        ffmpeg.off("progress", progressHandler);
        try {
            await ffmpeg.deleteFile(inputName);
        } catch {
            // ignore cleanup errors
        }
        try {
            await ffmpeg.deleteFile(outputName);
        } catch {
            // ignore cleanup errors
        }
    }
}
