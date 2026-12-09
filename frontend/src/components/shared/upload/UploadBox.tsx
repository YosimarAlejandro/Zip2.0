import { useRef, useState } from "react";
import Swal from "sweetalert2";
import type { SelectedFile } from "../../../types/file";
import type {
    CompressionResponse,
    OperationMode,
} from "../../../types/compression";
import type { CompressionLevel } from "../../../types/compressionLevel";
import { processFiles } from "../../../services/fileService";
import { detectFileCategory } from "../../../services/optimizers/fileClassifier";
import { recordCompressionResult } from "../../../services/recordsService";
import { useAuth } from "../../../context/AuthContext";
import { readUserSettings } from "../../../hooks/useUserSettings";
import ResultCard from "../ResultCard";
import FileDropzone from "./FileDropzone";

interface UploadBoxProps {
    needsReward?: boolean;
    onRequestReward?: () => void;
    onCompressionSuccess?: (response: CompressionResponse) => void;
}

export default function UploadBox({
    needsReward = false,
    onRequestReward,
    onCompressionSuccess,
}: UploadBoxProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const { user } = useAuth();
    const initialPrefs = readUserSettings();

    const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [mode, setMode] = useState<OperationMode>("compress");
    const [compressionLevel, setCompressionLevel] = useState<CompressionLevel>(
        initialPrefs.defaultCompressionLevel
    );
    const [convertToWebP, setConvertToWebP] = useState(
        initialPrefs.defaultConvertToWebP
    );
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [statusText, setStatusText] = useState("");
    const [result, setResult] = useState<CompressionResponse | null>(null);

    const addFiles = (filesList: FileList | File[]) => {
        const incoming = Array.from(filesList).map((file) => ({
            id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
            file,
            name: file.name,
            size: file.size,
            type: file.type,
            category: detectFileCategory(file),
        }));
        setSelectedFiles((prev) => [...prev, ...incoming]);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files?.length) {
            addFiles(event.target.files);
            event.target.value = "";
        }
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
        if (event.dataTransfer.files?.length) {
            addFiles(event.dataTransfer.files);
        }
    };

    const removeFile = (id: string) => {
        setSelectedFiles((prev) => prev.filter((item) => item.id !== id));
    };

    const clearFiles = () => {
        setSelectedFiles([]);
        if (inputRef.current) inputRef.current.value = "";
    };

    const handleProcess = async () => {
        if (selectedFiles.length === 0) return;

        if (needsReward && onRequestReward) {
            onRequestReward();
            return;
        }

        const prefs = readUserSettings();

        try {
            setLoading(true);
            setProgress(5);
            setStatusText("Iniciando motor de optimización...");

            if (result?.downloadUrl) {
                URL.revokeObjectURL(result.downloadUrl);
            }

            const response = await processFiles(
                selectedFiles.map((s) => s.file),
                {
                    mode,
                    compressionLevel,
                    convertImagesToWebP: convertToWebP,
                    optimizeBeforeZip: prefs.optimizeBeforeZip,
                    onProgress: (p, text) => {
                        setProgress(p);
                        setStatusText(text);
                    },
                }
            );

            await recordCompressionResult(response, user?.id);

            setResult(response);
            onCompressionSuccess?.(response);

            if (prefs.showCompletionToast) {
                Swal.fire({
                    toast: true,
                    position: "top-end",
                    icon: "success",
                    title: `¡Listo! Ahorraste ${response.reductionPercentage}%`,
                    showConfirmButton: false,
                    timer: 2600,
                    timerProgressBar: true,
                });
            }
        } catch (error) {
            const msg =
                error instanceof Error
                    ? error.message
                    : "Ocurrió un error al procesar tus archivos.";
            await Swal.fire({
                title: "No se pudo completar",
                text: msg,
                icon: "warning",
                confirmButtonColor: "#0284c7",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="px-4 sm:px-6 pb-16">
            <div className="mx-auto max-w-4xl">
                <FileDropzone
                    inputRef={inputRef}
                    selectedFiles={selectedFiles}
                    isDragging={isDragging}
                    mode={mode}
                    compressionLevel={compressionLevel}
                    convertToWebP={convertToWebP}
                    loading={loading}
                    progress={progress}
                    statusText={statusText}
                    onModeChange={setMode}
                    onFileChange={handleFileChange}
                    onDrop={handleDrop}
                    onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onLevelChange={setCompressionLevel}
                    onConvertWebPChange={setConvertToWebP}
                    onRemoveFile={removeFile}
                    onClearFiles={clearFiles}
                    onProcess={handleProcess}
                />

                {result && <ResultCard result={result} />}
            </div>
        </section>
    );
}
