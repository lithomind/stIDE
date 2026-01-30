import React, { createContext, useContext, useState, ReactNode } from 'react';
import { FileSystemItem, FileSystemState, FileType } from '../lib/types';
import { INITIAL_FILES } from '../lib/initial-data';
import { v4 as uuidv4 } from 'uuid';

interface FileSystemContextType extends FileSystemState {
    createItem: (parentId: string, name: string, type: FileType, initialContent?: string) => void;
    deleteItem: (id: string) => void;
    updateFileContent: (id: string, content: string) => void;
    selectFile: (id: string) => void;
    closeFile: (id: string) => void;
    openFiles: string[];
    toggleFolder: (id: string) => void;
    renameItem: (id: string, newName: string) => void;
    moveItem: (sourceId: string, targetParentId: string) => void;
}

const FileSystemContext = createContext<FileSystemContextType | undefined>(undefined);

export function useFileSystem() {
    const context = useContext(FileSystemContext);
    if (!context) {
        throw new Error('useFileSystem must be used within a FileSystemProvider');
    }
    return context;
}

export function FileSystemProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<Record<string, FileSystemItem>>(INITIAL_FILES);
    const [selectedId, setSelectedId] = useState<string | null>('1'); // Default select index.html
    const [openFiles, setOpenFiles] = useState<string[]>(['1']);
    const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['root']));

    const createItem = (parentId: string, name: string, type: FileType, initialContent: string = '') => {
        const id = uuidv4();
        const newItem: FileSystemItem = {
            id,
            name,
            type,
            parentId,
            ...(type === 'folder' ? { children: [], isOpen: true } : { content: initialContent }),
        };

        setItems((prev) => {
            const parent = prev[parentId];
            if (!parent || parent.type !== 'folder') return prev;

            return {
                ...prev,
                [parentId]: {
                    ...parent,
                    children: [...(parent.children || []), id],
                },
                [id]: newItem,
            };
        });

        if (type === 'folder') {
            setExpandedFolders((prev) => new Set(prev).add(id));
        } else {
            setSelectedId(id);
            setOpenFiles(prev => [...prev, id]);
        }
    };

    const deleteItem = (id: string) => {
        setItems((prev) => {
            const item = prev[id];
            if (!item || !item.parentId) return prev; // Can't delete root or items without parent

            const parent = prev[item.parentId];
            const newParent = {
                ...parent,
                children: parent.children?.filter((childId) => childId !== id),
            };

            const newItems = { ...prev, [item.parentId]: newParent };

            // Recursive delete helper (simple version, leaves orphans if not careful, but JS GC handles internal object refs if not stored elsewhere)
            // For a proper implementation we should traverse and remove all children.
            const deleteRecursive = (itemId: string, currentItems: Record<string, FileSystemItem>) => {
                const currentItem = currentItems[itemId];
                const nextItems = { ...currentItems };
                delete nextItems[itemId]; // Remove self

                if (currentItem.type === 'folder' && currentItem.children) {
                    currentItem.children.forEach(childId => {
                        // Mutates nextItems in subsequent calls
                        Object.assign(nextItems, deleteRecursive(childId, nextItems));
                    });
                }
                return nextItems;
            };

            const itemsAfterDelete = deleteRecursive(id, newItems);

            // Close if deleted
            if (openFiles.includes(id)) {
                closeFile(id);
            }

            return itemsAfterDelete;
        });
    };

    const updateFileContent = (id: string, content: string) => {
        setItems((prev) => {
            const item = prev[id];
            if (!item || item.type !== 'file') return prev;
            return {
                ...prev,
                [id]: { ...item, content }
            };
        });
    };

    const selectFile = (id: string) => {
        if (items[id]?.type === 'file') {
            setSelectedId(id);
            if (!openFiles.includes(id)) {
                setOpenFiles(prev => [...prev, id]);
            }
        }
    };

    const closeFile = (id: string) => {
        setOpenFiles(prev => {
            const newOpenFiles = prev.filter(fileId => fileId !== id);
            if (selectedId === id) {
                // If the closed file was selected, select another or null
                if (newOpenFiles.length > 0) {
                    // Select the last opened file
                    setSelectedId(newOpenFiles[newOpenFiles.length - 1]);
                } else {
                    setSelectedId(null);
                }
            }
            return newOpenFiles;
        });
    };

    const toggleFolder = (id: string) => {
        if (items[id]?.type !== 'folder') return;

        setExpandedFolders((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const renameItem = (id: string, newName: string) => {
        setItems(prev => {
            const item = prev[id];
            if (!item) return prev;
            return {
                ...prev,
                [id]: { ...item, name: newName }
            };
        });
    };

    const moveItem = (sourceId: string, targetParentId: string) => {
        setItems(prev => {
            const sourceItem = prev[sourceId];
            const targetFolder = prev[targetParentId];

            // Validation: Target must exist and be a folder
            if (!sourceItem || !targetFolder || targetFolder.type !== 'folder') return prev;
            
            // Validation: Cannot move into self or children (circular)
            // Simple check: target cannot be source
            if (sourceId === targetParentId) return prev;

            // Remove from old parent
            const oldParentId = sourceItem.parentId;
            if (!oldParentId) return prev; // Can't move root

            const oldParent = prev[oldParentId];
            const newOldParent = {
                ...oldParent,
                children: oldParent.children?.filter(id => id !== sourceId)
            };

            // Add to new parent
            const newTargetParent = {
                ...targetFolder,
                children: [...(targetFolder.children || []), sourceId]
            };
            
            // Update source item parentId
            const newSourceItem = {
                ...sourceItem,
                parentId: targetParentId
            }

            return {
                ...prev,
                [oldParentId]: newOldParent,
                [targetParentId]: newTargetParent,
                [sourceId]: newSourceItem
            };
        });
    };

    return (
        <FileSystemContext.Provider
            value={{
                items,
                rootId: 'root',
                selectedId,
                openFiles,
                expandedFolders,
                createItem,
                deleteItem,
                updateFileContent,
                selectFile,
                closeFile,
                toggleFolder,
                renameItem,
                moveItem
            }}
        >
            {children}
        </FileSystemContext.Provider>
    );
}
