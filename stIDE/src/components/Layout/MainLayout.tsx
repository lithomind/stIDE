import React, { useState } from 'react';
import { FileExplorer } from '../Sidebar/FileExplorer';
import { CodeEditor } from '../Editor/CodeEditor';
import { LivePreview } from '../Preview/LivePreview';
import { TabList } from '../Editor/TabList';
import { Code2, Download, Settings as SettingsIcon } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { useFileSystem } from '../../contexts/FileSystemContext';
import { useSettings } from '../../contexts/SettingsContext';
import { Modal } from '../ui/Modal';
import { SettingsModal } from '../Settings/SettingsModal';
import { cn } from '../../lib/utils';

export function MainLayout() {
  const { items } = useFileSystem();
  const { settings } = useSettings();
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [exportName, setExportName] = useState('stIDE-project');

  // Layout State
  const [sizes, setSizes] = useState({ sidebar: 20, preview: 30 });
  const [dragState, setDragState] = useState<'sidebar' | 'preview' | null>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
      if (!dragState) return;
      
      const totalWidth = window.innerWidth;
      const x = e.clientX;
      
      if (dragState === 'sidebar') {
          const percentage = (x / totalWidth) * 100;
          if (percentage > 10 && percentage < 40) {
              setSizes(prev => ({ ...prev, sidebar: percentage }));
          }
      } else if (dragState === 'preview') {
          const percentage = ((totalWidth - x) / totalWidth) * 100;
          if (percentage > 20 && percentage < 50) {
              setSizes(prev => ({ ...prev, preview: percentage }));
          }
      }
  };

  const handleExport = async (e: React.FormEvent) => {
    e.preventDefault();
    const zip = new JSZip();
    
    const addToZip = (folderId: string, currentPath: string) => {
        const folder = items[folderId];
        if (!folder || !folder.children) return;

        folder.children.forEach((childId: string) => {
            const child = items[childId];
            if (!child) return;
            
            if (child.type === 'file') {
                zip.file(currentPath + child.name, child.content || '');
            } else {
                addToZip(child.id, currentPath + child.name + '/');
            }
        });
    }

    addToZip('root', '');

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `${exportName}.zip`);
    setIsExportModalOpen(false);
  };

  const currentThemeClass = settings.theme === 'light' ? 'bg-white text-gray-900' : 'bg-background text-text-primary';

  return (
    <div className={cn("h-screen w-screen flex flex-col overflow-hidden font-sans transition-colors duration-300", currentThemeClass)}>
      {/* Top Bar */}
      <header className="h-12 border-b border-border-color bg-surface/80 backdrop-blur-md flex items-center justify-between px-4 shrink-0 z-20">
        <div className="flex items-center gap-2">
            <div className="bg-accent/20 p-1 rounded text-accent">
                <Code2 size={20} />
            </div>
            <span className="font-bold tracking-tight text-white">stIDE</span>
            <span className="text-[10px] text-accent/80 px-1.5 py-0.5 border border-accent/30 rounded-full bg-accent/5 uppercase font-bold">Pro</span>
        </div>
        
        <div className="flex items-center gap-2">
             <button 
                onClick={() => setIsSettingsModalOpen(true)}
                className="p-2 hover:bg-background/50 rounded-lg text-text-secondary hover:text-white transition-colors"
                title="設定"
             >
                <SettingsIcon size={18} />
             </button>
             <button 
                onClick={() => setIsExportModalOpen(true)}
                className="flex items-center gap-2 bg-accent hover:bg-accent/90 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-all shadow-lg shadow-accent/20 active:scale-95"
             >
                <Download size={14} />
                <span className="hidden sm:inline">エクスポート</span>
             </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden" onMouseUp={() => setDragState(null)} onMouseLeave={() => setDragState(null)} onMouseMove={handleMouseMove}>
            {/* Sidebar */}
            <div 
                className="flex flex-col border-r border-border-color bg-surface/30 shrink-0 backdrop-blur-sm" 
                style={{ width: `${sizes.sidebar}%` }}
            >
               <FileExplorer />
            </div>
            
            <div 
                onMouseDown={() => setDragState('sidebar')}
                className="w-1 bg-border-color hover:bg-accent cursor-col-resize transition-all hover:w-1.5 z-10 -ml-0.5 active:bg-accent" 
            />

            {/* Editor Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#0d1117]">
                <TabList />
                <div className="flex-1 relative">
                    <CodeEditor />
                </div>
            </div>

            <div 
                onMouseDown={() => setDragState('preview')}
                className="w-1 bg-border-color hover:bg-accent cursor-col-resize transition-all hover:w-1.5 z-10 -mr-0.5 active:bg-accent" 
            />

            {/* Preview Area */}
            <div 
                className="flex flex-col border-l border-border-color shrink-0 bg-surface/10" 
                style={{ width: `${sizes.preview}%` }}
            >
                <LivePreview />
            </div>
      </div>

      {/* Export Modal */}
      <Modal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        title="プロジェクトを書き出す"
      >
          <form onSubmit={handleExport} className="flex flex-col gap-4">
              <div>
                  <label className="block text-sm text-text-secondary mb-1">ファイル名</label>
                  <div className="flex items-center gap-2">
                    <input 
                        autoFocus
                        className="flex-1 bg-background border border-border-color rounded-lg p-3 text-text-primary outline-none focus:border-accent transition-all"
                        value={exportName}
                        onChange={e => setExportName(e.target.value)}
                        placeholder="my-project"
                    />
                    <span className="text-text-secondary font-mono">.zip</span>
                  </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                  <button 
                      type="button"
                      onClick={() => setIsExportModalOpen(false)}
                      className="px-4 py-2 text-sm hover:bg-background rounded-lg transition-colors"
                  >
                      キャンセル
                  </button>
                  <button 
                      type="submit"
                      className="px-6 py-2 text-sm bg-accent hover:bg-accent/90 text-white rounded-lg font-medium transition-all shadow-lg shadow-accent/20"
                  >
                      ダウンロード
                  </button>
              </div>
          </form>
      </Modal>

      <SettingsModal 
        isOpen={isSettingsModalOpen} 
        onClose={() => setIsSettingsModalOpen(false)} 
      />
    </div>
  );
}
