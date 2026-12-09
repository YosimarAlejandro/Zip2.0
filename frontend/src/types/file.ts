import type { FileCategory } from "./compression";

export interface SelectedFile {
    id: string;
    file: File;
    name: string;
    size: number;
    type: string;
    category: FileCategory;
}
