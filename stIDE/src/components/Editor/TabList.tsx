import React from 'react';
import { useFileSystem } from '../../contexts/FileSystemContext';
import { X, FileCode } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FileType } from '../../lib/types'; // Assuming this import exists or I should check the file

export function TabList() {
    const { openFiles, selectedId, selectFile, closeFile, items } = useFileSystem();

    if (openFiles.length === 0) return null;

    return (
        <div className="flex flex-row overflow-x-auto bg-surface border-b border-border-color no-scrollbar">
            {openFiles.map(id => {
                const item = items[id];
                if (!item) return null;
                const isActive = selectedId === id;

                return (
                    <div
                        key={id}
                        className={cn(
                            "group flex items-center h-9 px-3 min-w-[120px] max-w-[200px] border-r border-border-color cursor-pointer text-sm select-none transition-colors",
                            isActive ? "bg-background text-text-primary border-t-2 border-t-accent" : "bg-surface text-text-secondary hover:bg-background/50 border-t-2 border-t-transparent"
                        )}
                        onClick={() => selectFile(id)}
                    >
                        <FileCode size={14} className={cn("mr-2", isActive ? "text-accent" : "opacity-50")} />
                        <span className="truncate flex-1">{item.name}</span>
                        <button
                            className={cn("ml-2 p-0.5 rounded-md hover:bg-surface opacity-0 group-hover:opacity-100 transition-opacity", isActive && "opacity-100")}
                            onClick={(e) => { e.stopPropagation(); closeFile(id); }}
                        >
                            <X size={12} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
