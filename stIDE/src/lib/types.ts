export type FileType = 'file' | 'folder';

export interface FileSystemItem {
    id: string;
    name: string;
    type: FileType;
    parentId: string | null;
    content?: string; // Only for files
    isOpen?: boolean; // For folders
    children?: string[]; // IDs of children (for folders)
}

export interface FileSystemState {
    items: Record<string, FileSystemItem>;
    rootId: string;
    selectedId: string | null;
    expandedFolders: Set<string>;
}
