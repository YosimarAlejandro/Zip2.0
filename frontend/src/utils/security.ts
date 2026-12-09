import type { FileCategory } from "../types/compression";

export const MAX_FILES_PER_BATCH = 25;
export const MAX_TOTAL_BATCH_MB = 250;

export const MAX_SIZE_BY_CATEGORY_MB: Record<FileCategory, number> = {
    image: 50,
    pdf: 100,
    office: 40,
    video: 150,
    archive: 80,
    mixed: 250,
};

const BLOCKED_EXTENSIONS = new Set([
    "exe",
    "bat",
    "cmd",
    "sh",
    "ps1",
    "vbs",
    "js",
    "mjs",
    "cjs",
    "html",
    "htm",
    "svg",
    "php",
    "msi",
    "dll",
    "scr",
    "jar",
    "com",
    "pif",
]);

function stripControlChars(str: string): string {
    let out = "";
    for (let i = 0; i < str.length; i++) {
        const code = str.charCodeAt(i);
        if (code >= 0x20 && code !== 0x7f) {
            out += str[i];
        }
    }
    return out;
}

/**
 * Sanitiza nombres de archivo para prevenir Path Traversal, Zip-Slip,
 * inyección de caracteres de control o nombres excesivamente largos.
 */
export function sanitizeFileName(rawName: string, fallback = "archivo"): string {
    if (!rawName || typeof rawName !== "string") return fallback;

    // Toma solo el último segmento si venía con rutas (/ o \)
    const baseName = rawName.split(/[/\\]/).pop() ?? fallback;

    const cleaned = stripControlChars(baseName)
        // Elimina caracteres peligrosos en sistemas de archivos / URLs
        .replace(/[<>:"|?*]/g, "_")
        // Evita secuencias de traversal o puntos iniciales ocultos
        .replace(/\.{2,}/g, ".")
        .replace(/^\.+/, "")
        .trim();

    if (!cleaned) return fallback;

    // Limita longitud manteniendo la extensión
    if (cleaned.length <= 120) return cleaned;
    const dotIdx = cleaned.lastIndexOf(".");
    if (dotIdx > 0 && cleaned.length - dotIdx <= 12) {
        const ext = cleaned.slice(dotIdx);
        return `${cleaned.slice(0, 120 - ext.length)}${ext}`;
    }
    return cleaned.slice(0, 120);
}

export function isDangerousFile(file: File): boolean {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (BLOCKED_EXTENSIONS.has(ext)) return true;
    if (file.type === "image/svg+xml" || file.type === "text/html") return true;
    return false;
}

export function enforceFileSizeLimit(file: File, category: FileCategory): void {
    if (file.size <= 0) {
        throw new Error(`El archivo "${sanitizeFileName(file.name)}" está vacío.`);
    }

    const maxMB = MAX_SIZE_BY_CATEGORY_MB[category];
    const sizeMB = file.size / 1024 / 1024;
    if (sizeMB > maxMB) {
        throw new Error(
            `"${sanitizeFileName(file.name)}" pesa ${sizeMB.toFixed(1)} MB. El máximo seguro en navegador para este tipo es ${maxMB} MB.`
        );
    }
}

function startsWithBytes(bytes: Uint8Array, signature: number[], offset = 0): boolean {
    if (bytes.length < offset + signature.length) return false;
    return signature.every((b, idx) => bytes[offset + idx] === b);
}

function matchesAscii(bytes: Uint8Array, text: string, offset = 0): boolean {
    if (bytes.length < offset + text.length) return false;
    for (let i = 0; i < text.length; i++) {
        if (bytes[offset + i] !== text.charCodeAt(i)) return false;
    }
    return true;
}

/**
 * Verifica los Magic Bytes reales del archivo para evitar MIME/extension spoofing.
 */
export async function validateFileMagicBytes(
    file: File,
    category: FileCategory
): Promise<void> {
    if (isDangerousFile(file)) {
        throw new Error(
            `Por seguridad, el formato de "${sanitizeFileName(file.name)}" no está permitido (ejecutables, HTML o SVG con scripts).`
        );
    }

    const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());

    if (category === "pdf") {
        // %PDF-
        if (!matchesAscii(header, "%PDF-")) {
            throw new Error(
                `"${sanitizeFileName(file.name)}" no tiene una firma PDF válida.`
            );
        }
        return;
    }

    if (category === "office") {
        // DOCX / XLSX / PPTX son archivos OOXML (ZIP: PK\x03\x04 o PK\x05\x06)
        const isZip =
            startsWithBytes(header, [0x50, 0x4b, 0x03, 0x04]) ||
            startsWithBytes(header, [0x50, 0x4b, 0x05, 0x06]);
        if (!isZip) {
            throw new Error(
                `"${sanitizeFileName(file.name)}" no es un documento Office (.docx/.xlsx/.pptx) válido.`
            );
        }
        return;
    }

    if (category === "image") {
        const isJpeg = startsWithBytes(header, [0xff, 0xd8, 0xff]);
        const isPng = startsWithBytes(header, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
        const isGif = matchesAscii(header, "GIF8");
        const isBmp = matchesAscii(header, "BM");
        const isWebp = matchesAscii(header, "RIFF") && matchesAscii(header, "WEBP", 8);
        const isAvif = matchesAscii(header, "ftyp", 4);

        if (!isJpeg && !isPng && !isGif && !isBmp && !isWebp && !isAvif) {
            throw new Error(
                `"${sanitizeFileName(file.name)}" no corresponde a una imagen binaria válida (JPG, PNG, WebP, GIF, BMP, AVIF).`
            );
        }
        return;
    }

    if (category === "video") {
        const isMp4OrMov = matchesAscii(header, "ftyp", 4);
        const isWebmOrMkv = startsWithBytes(header, [0x1a, 0x45, 0xdf, 0xa3]);
        const isAvi = matchesAscii(header, "RIFF") && matchesAscii(header, "AVI ", 8);
        if (!isMp4OrMov && !isWebmOrMkv && !isAvi) {
            throw new Error(
                `"${sanitizeFileName(file.name)}" no tiene una firma de video válida.`
            );
        }
    }
}

export function sanitizeDisplayText(input: string, maxLen = 80): string {
    return stripControlChars(input)
        .replace(/[<>]/g, "")
        .trim()
        .slice(0, maxLen);
}
