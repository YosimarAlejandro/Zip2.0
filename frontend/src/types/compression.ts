export type OperationMode =
    | "compress"
    | "merge_pdf"
    | "images_to_pdf"
    | "bundle_zip";

export type FileCategory =
    | "image"
    | "pdf"
    | "office"
    | "video"
    | "archive"
    | "mixed";

export interface CompressionResponse {
    id?: string;
    message: string;
    operationType: OperationMode;
    fileCategory: FileCategory;
    compressionLevel: string;
    engineUsed: string;

    originalFile: string;
    originalSizeMB: number;

    optimizedFile: string;
    optimizedSizeMB: number;

    reductionPercentage: number;

    /** Blob en memoria para descarga directa sin servidor */
    blob: Blob;
    downloadUrl: string;
    createdAt: string;
    warnings?: string[];
}

export interface FileHistoryRecord {
    id: string;
    operationType: OperationMode;
    fileCategory: FileCategory;
    originalFileName: string;
    optimizedFileName: string;
    originalSizeMB: number;
    optimizedSizeMB: number;
    reductionPercentage: number;
    compressionLevel: string;
    createdAt: string;
}

export interface CommunityImpactStats {
    totalFilesProcessed: number;
    totalMbSaved: number;
    totalVideosWatched: number;
    totalDonatedUsd: number;
}
