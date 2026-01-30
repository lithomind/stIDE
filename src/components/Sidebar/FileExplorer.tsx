import React, { useState } from 'react';
import { useFileSystem } from '../../contexts/FileSystemContext';
import { FileTreeItem } from './FileTreeItem';
import { FilePlus, FolderPlus, Upload } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, useSensor, useSensors, PointerSensor, closestCenter } from '@dnd-kit/core';

export function FileExplorer() {
  const { rootId, createItem } = useFileSystem();
  
  // Modal State
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: 'create-file' | 'create-folder';
    parentId: string;
  }>({ isOpen: false, type: 'create-file', parentId: rootId });

  const [itemName, setItemName] = useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleOpenCreate = (type: 'create-file' | 'create-folder') => {
      setModalState({ isOpen: true, type, parentId: rootId });
      setItemName('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      Array.from(files).forEach(file => {
          const reader = new FileReader();
          reader.onload = (e) => {
              const content = e.target?.result as string;
              createItem(rootId, file.name, 'file', content);
          };
          reader.readAsText(file);
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!itemName.trim()) return;
      const type = modalState.type === 'create-file' ? 'file' : 'folder';
      createItem(modalState.parentId, itemName, type);
      setModalState(prev => ({ ...prev, isOpen: false }));
  };

  return (
    <div className="flex flex-col h-full w-full"> 
      <div className="panel-header justify-between">
        <span className="text-xs font-bold tracking-widest uppercase opacity-60">エクスプローラー</span>
        <div className="flex gap-1">
            <button 
                className="p-1 hover:bg-background rounded transition-colors text-text-secondary hover:text-white"
                onClick={() => handleOpenCreate('create-file')}
                title="新規ファイル"
            >
                <FilePlus size={14} />
            </button>
            <button 
                className="p-1 hover:bg-background rounded transition-colors text-text-secondary hover:text-white"
                onClick={() => handleOpenCreate('create-folder')}
                title="新規フォルダー"
            >
                <FolderPlus size={14} />
            </button>
            <button 
                className="p-1 hover:bg-background rounded transition-colors text-text-secondary hover:text-white"
                onClick={() => fileInputRef.current?.click()}
                title="ファイルをアップロード"
            >
                <Upload size={14} />
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                multiple 
                onChange={handleFileUpload}
            />
        </div>
      </div>
      
      <div className="flex-1 overflow-auto py-2">
         <RootChildren />
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={modalState.isOpen}
        onClose={() => setModalState(prev => ({ ...prev, isOpen: false }))}
        title={modalState.type === 'create-file' ? "新規ファイル" : "新規フォルダー"}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
                <label className="block text-sm text-text-secondary mb-1">名前</label>
                <input 
                    autoFocus
                    className="w-full bg-background border border-border-color rounded p-2 text-text-primary outline-none focus:border-accent"
                    value={itemName}
                    onChange={e => setItemName(e.target.value)}
                    placeholder={modalState.type === 'create-file' ? "index.html" : "components"}
                />
            </div>
            <div className="flex justify-end gap-2">
                <button 
                    type="button"
                    onClick={() => setModalState(prev => ({ ...prev, isOpen: false }))}
                    className="px-3 py-1.5 text-sm hover:bg-background rounded transition-colors"
                >
                    キャンセル
                </button>
                <button 
                    type="submit"
                    className="px-3 py-1.5 text-sm bg-accent hover:bg-accent/90 text-white rounded transition-colors font-medium"
                >
                    作成
                </button>
            </div>
        </form>
      </Modal>
    </div>
  );
}

function RootChildren() {
    const { items, rootId, moveItem } = useFileSystem();
    const root = items[rootId];
    
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 }
        })
    );
    
    const [activeId, setActiveId] = useState<string | null>(null);

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        
        if (over && active.id !== over.id) {
             const overItem = items[over.id as string];
             const activeItem = items[active.id as string];
             
             if (overItem && activeItem) {
                 let targetParentId = overItem.id;
                 if (overItem.type === 'file') {
                     targetParentId = overItem.parentId!;
                 }
                 moveItem(activeItem.id, targetParentId);
             }
        }
        setActiveId(null);
    };

    if (!root || !root.children) return null;

    return (
        <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className="pl-2">
                {root.children.map(childId => (
                    <FileTreeItem key={childId} itemId={childId} depth={0} />
                ))}
            </div>
            
            <DragOverlay>
                {activeId ? (
                   <div className="opacity-80 bg-surface border border-accent rounded p-1 shadow-xl text-sm">
                      {items[activeId].name}
                   </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    )
}
