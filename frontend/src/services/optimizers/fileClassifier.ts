import type { FileCategory } from "../../types/compression";
import { sanitizeFileName } from "../../utils/security";

const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "gif", "bmp", "avif"]);
const OFFICE_EXTS = new Set(["docx", "xlsx", "pptx"]);
const VIDEO_EXTS = new Set(["mp4", "mov", "webm", "mkv", "avi", "m4v"]);

export function getFileExtension(fileName: string): string {
    const safe = sanitizeFileName(fileName);
    const idx = safe.lastIndexOf(".");
    return idx >= 0 ? safe.slice(idx + 1).toLowerCase() : "";
}

export function detectFileCategory(file: File): FileCategory {
    const ext = getFileExtension(file.name);
    if (ext === "svg" || file.type === "image/svg+xml") return "archive";
    if (IMAGE_EXTS.has(ext) || file.type.startsWith("image/")) return "image";
    if (ext === "pdf" || file.type === "application/pdf") return "pdf";
    if (OFFICE_EXTS.has(ext)) return "office";
    if (VIDEO_EXTS.has(ext) || file.type.startsWith("video/")) return "video";
    return "archive";
}

export function toMB(bytes: number): number {
    return Number((bytes / 1024 / 1024).toFixed(2));
}

export function calcReductionPercentage(originalBytes: number, optimizedBytes: number): number {
    if (originalBytes <= 0) return 0;
    const pct = 100 - (optimizedBytes / originalBytes) * 100;
    return Number(Math.max(0, pct).toFixed(2));
}

export function buildOptimizedFileName(
    originalName: string,
    suffix = "_zipflow",
    forcedExtension?: string
): string {
    const safeName = sanitizeFileName(originalName);
    const dotIdx = safeName.lastIndexOf(".");
    const base = dotIdx >= 0 ? safeName.slice(0, dotIdx) : safeName;
    const ext = forcedExtension ?? (dotIdx >= 0 ? safeName.slice(dotIdx + 1) : "");
    return ext ? `${base}${suffix}.${ext}` : `${base}${suffix}`;
}
