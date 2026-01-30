import React, { useState } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  FileCode, 
  Folder, 
  FolderOpen, 
  Trash2, 
  Edit2, 
  FilePlus, 
  FolderPlus 
} from 'lucide-react';
import { useFileSystem } from '../../contexts/FileSystemContext';
import { cn } from '../../lib/utils';
import { Modal } from '../ui/Modal';
import { useDraggable, useDroppable } from '@dnd-kit/core';

interface FileTreeItemProps {
  itemId: string;
  depth?: number;
}

export function FileTreeItem({ itemId, depth = 0 }: FileTreeItemProps) {
  const { 
    items, 
    selectFile, 
    selectedId, 
    toggleFolder, 
    expandedFolders, 
    createItem, 
    deleteItem, 
    renameItem 
  } = useFileSystem();
  
  const item = items[itemId];

  // Modal State for Rename/Delete/CreateChild
  const [actionState, setActionState] = useState<{
    type: 'rename' | 'delete' | 'create-child' | null;
    childType?: 'file' | 'folder';
  }>({ type: null });

  const [inputValue, setInputValue] = useState('');

  // DnD Hooks
  const { attributes, listeners, setNodeRef: setDragRef, isDragging } = useDraggable({
      id: itemId,
      data: item
  });
  
  const { setNodeRef: setDropRef, isOver } = useDroppable({
      id: itemId,
      data: item
  });


  if (!item) return null;

  const isFolder = item.type === 'folder';
  const isExpanded = expandedFolders.has(item.id);
  const isSelected = selectedId === item.id;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isFolder) {
      toggleFolder(item.id);
    } else {
      selectFile(item.id);
    }
  };

  const openAction = (type: 'rename' | 'delete' | 'create-child', childType?: 'file' | 'folder') => {
      setActionState({ type, childType });
      if (type === 'rename') setInputValue(item.name);
      if (type === 'create-child') setInputValue('');
  };

  const handleActionSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (actionState.type === 'rename') {
          if (inputValue.trim()) renameItem(item.id, inputValue);
      } else if (actionState.type === 'create-child') {
          if (inputValue.trim() && actionState.childType) {
              createItem(item.id, inputValue, actionState.childType);
          }
      } else if (actionState.type === 'delete') {
          deleteItem(item.id);
      }
      setActionState({ type: null });
  };

  return (
    <div>
      <div 
        ref={(node) => { setDragRef(node); setDropRef(node); }}
        {...listeners}
        {...attributes}
        className={cn(
          "group flex items-center py-1 px-2 cursor-pointer select-none text-sm border-l-2 border-transparent transition-colors relative",
          isSelected ? "bg-accent/10 border-accent text-white" : "text-text-secondary hover:bg-surface hover:text-text-primary",
          isOver && isFolder && "bg-accent/20 border-accent", 
          isDragging && "opacity-50"
        )}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={handleClick}
      >
        <div className="mr-1.5 opacity-70">
            {isFolder ? (
                isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
            ) : <span className="w-3.5 inline-block" />}
        </div>
        
        <div className="mr-1.5 text-accent opacity-80">
            {isFolder ? (
                isExpanded ? <FolderOpen size={16} /> : <Folder size={16} />
            ) : <FileCode size={16} />}
        </div>

        <span className="truncate flex-1">{item.name}</span>

        {/* Quick Actions */}
        {!isDragging && (
        <div className="flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {isFolder && (
                <>
                <button 
                    onClick={(e) => { e.stopPropagation(); openAction('create-child', 'file'); }}
                    className="p-1 hover:bg-background rounded text-text-secondary hover:text-white"
                    title="新規ファイル"
                    onPointerDown={e => e.stopPropagation()} 
                >
                    <FilePlus size={12} />
                </button>
                <button 
                    onClick={(e) => { e.stopPropagation(); openAction('create-child', 'folder'); }}
                    className="p-1 hover:bg-background rounded text-text-secondary hover:text-white"
                    title="新規フォルダー"
                    onPointerDown={e => e.stopPropagation()} 
                >
                    <FolderPlus size={12} />
                </button>
                </>
            )}
            <button 
                onClick={(e) => { e.stopPropagation(); openAction('rename'); }}
                className="p-1 hover:bg-background rounded text-text-secondary hover:text-white"
                title="名前を変更"
                onPointerDown={e => e.stopPropagation()} 
            >
                <Edit2 size={12} />
            </button>
            <button 
                onClick={(e) => { e.stopPropagation(); openAction('delete'); }}
                className="p-1 hover:bg-background rounded text-red-400 hover:text-red-500"
                title="削除"
                onPointerDown={e => e.stopPropagation()} 
            >
                <Trash2 size={12} />
            </button>
        </div>
        )}
      </div>

      {isFolder && isExpanded && item.children && (
        <div>
          {item.children.map(childId => (
            <FileTreeItem key={childId} itemId={childId} depth={depth + 1} />
          ))}
        </div>
      )}

      {/* Action Modal */}
      <Modal
        isOpen={!!actionState.type}
        onClose={() => setActionState({ type: null })}
        title={
            actionState.type === 'rename' ? '名前を変更' :
            actionState.type === 'delete' ? '削除の確認' :
            `新規${actionState.childType === 'file' ? 'ファイル' : 'フォルダー'}`
        }
      >
          {actionState.type === 'delete' ? (
              <div className="flex flex-col gap-4">
                  <p className="text-sm">
                      <span className="text-red-400 font-bold">{item.name}</span> を削除してもよろしいですか？
                      {isFolder && <span className="block mt-1 text-xs opacity-60">中身のファイルもすべて削除されます。</span>}
                  </p>
                  <div className="flex justify-end gap-2">
                        <button 
                            onClick={() => setActionState({ type: null })}
                            className="px-3 py-1.5 text-sm hover:bg-background rounded-lg transition-colors"
                        >
                            キャンセル
                        </button>
                        <button 
                            onClick={handleActionSubmit}
                            className="px-6 py-1.5 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-all shadow-lg shadow-red-900/20"
                        >
                            削除する
                        </button>
                  </div>
              </div>
          ) : (
             <form onSubmit={handleActionSubmit} className="flex flex-col gap-4">
                <div>
                     <label className="block text-sm text-text-secondary mb-1">
                        {actionState.type === 'rename' ? '新しい名前' : '名前'}
                     </label>
                     <input 
                        autoFocus
                        className="w-full bg-background border border-border-color rounded-lg p-2 text-text-primary outline-none focus:border-accent"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                    />
                </div>
                <div className="flex justify-end gap-2">
                    <button 
                        type="button"
                        onClick={() => setActionState({ type: null })}
                        className="px-3 py-1.5 text-sm hover:bg-background rounded-lg transition-colors"
                    >
                        キャンセル
                    </button>
                    <button 
                        type="submit"
                        className="px-6 py-1.5 text-sm bg-accent hover:bg-accent/90 text-white rounded-lg font-medium transition-all shadow-lg shadow-accent/20"
                    >
                        {actionState.type === 'rename' ? '保存' : '作成'}
                    </button>
                </div>
            </form>
          )}
      </Modal>
    </div>
  );
}
