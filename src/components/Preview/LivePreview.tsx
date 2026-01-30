import React, { useEffect, useState, useRef } from 'react';
import { useFileSystem } from '../../contexts/FileSystemContext';
import { RefreshCw, Monitor, Smartphone, Tablet, Terminal } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ConsoleLog {
  type: 'log' | 'error' | 'warn' | 'info';
  message: string;
  timestamp: string;
}

type DeviceMode = 'desktop' | 'tablet' | 'mobile';

const DEVICE_SIZES = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px'
};

export function LivePreview() {
  const { items } = useFileSystem();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [logs, setLogs] = useState<ConsoleLog[]>([]);
  const [key, setKey] = useState(0); 
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');

  const indexHtml = Object.values(items).find(i => i.name === 'index.html' && i.type === 'file')?.content || '';
  const styleCss = Object.values(items).find(i => i.name === 'style.css' && i.type === 'file')?.content || '';
  const scriptJs = Object.values(items).find(i => i.name === 'script.js' && i.type === 'file')?.content || '';

  const srcDoc = React.useMemo(() => {
    let doc = indexHtml;
    // Inject CSS
    if (styleCss) {
        if (doc.includes('<link rel="stylesheet" href="style.css">')) {
            doc = doc.replace('<link rel="stylesheet" href="style.css">', `<style>${styleCss}</style>`);
        } else {
             doc = doc.replace('</head>', `<style>${styleCss}</style></head>`);
        }
    }

    // Console interceptor
    const consoleInterceptor = `
      <script>
        (function(){
          const oldLog = console.log;
          const oldError = console.error;
          const oldWarn = console.warn;
          const oldInfo = console.info;

          function send(type, args) {
             const message = args.map(arg => 
                typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
             ).join(' ');
             window.parent.postMessage({ type: 'CONSOLE_LOG', payload: { type, message } }, '*');
          }

          console.log = function(...args) { send('log', args); oldLog.apply(console, args); };
          console.error = function(...args) { send('error', args); oldError.apply(console, args); };
          console.warn = function(...args) { send('warn', args); oldWarn.apply(console, args); };
          console.info = function(...args) { send('info', args); oldInfo.apply(console, args); };
          
          window.onerror = function(msg, url, line) {
             send('error', [msg + ' (line ' + line + ')']);
          };
        })();
      </script>
    `;
    doc = doc.replace('<head>', `<head>${consoleInterceptor}`);

    // Inject JS
    if (scriptJs) {
         if (doc.includes('<script src="script.js"></script>')) {
            doc = doc.replace('<script src="script.js"></script>', `<script>${scriptJs}</script>`);
         } else {
            doc = doc.replace('</body>', `<script>${scriptJs}</script></body>`);
         }
    }

    return doc;
  }, [indexHtml, styleCss, scriptJs]);

  useEffect(() => {
      const handler = (e: MessageEvent) => {
          if (e.data && e.data.type === 'CONSOLE_LOG') {
              setLogs(prev => [...prev, {
                  ...e.data.payload,
                  timestamp: new Date().toLocaleTimeString()
              }]);
          }
      };
      window.addEventListener('message', handler);
      return () => window.removeEventListener('message', handler);
  }, []);

  const handleRefresh = () => {
      setLogs([]);
      setKey(k => k + 1);
  };

  return (
    <div className="flex flex-col h-full bg-surface">
        <div className="panel-header justify-between">
            <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-widest uppercase opacity-60">プレビュー</span>
                <div className="flex bg-background/50 rounded-lg p-0.5 ml-4">
                    <button 
                        onClick={() => setDeviceMode('mobile')}
                        className={cn("p-1 rounded transition-colors", deviceMode === 'mobile' ? "bg-accent text-white" : "hover:text-text-primary text-text-secondary")}
                        title="スマートフォン"
                    >
                        <Smartphone size={14} />
                    </button>
                    <button 
                         onClick={() => setDeviceMode('tablet')}
                         className={cn("p-1 rounded transition-colors", deviceMode === 'tablet' ? "bg-accent text-white" : "hover:text-text-primary text-text-secondary")}
                         title="タブレット"
                    >
                        <Tablet size={14} />
                    </button>
                    <button 
                         onClick={() => setDeviceMode('desktop')}
                         className={cn("p-1 rounded transition-colors", deviceMode === 'desktop' ? "bg-accent text-white" : "hover:text-text-primary text-text-secondary")}
                         title="デスクトップ"
                    >
                        <Monitor size={14} />
                    </button>
                </div>
            </div>
            
            <button onClick={handleRefresh} className="p-1 hover:bg-background rounded text-text-secondary hover:text-white transition-colors" title="更新">
                <RefreshCw size={14} />
            </button>
        </div>
        
        <div className="flex-1 bg-[#0d1117] relative overflow-hidden flex justify-center items-start pt-4 px-4 pb-4">
            <div 
                className="bg-white transition-all duration-300 shadow-2xl relative overflow-hidden"
                style={{ 
                    width: DEVICE_SIZES[deviceMode], 
                    height: deviceMode === 'desktop' ? '100%' : '80%',
                    borderRadius: deviceMode === 'desktop' ? 0 : 24,
                    border: deviceMode === 'desktop' ? 'none' : '12px solid #222',
                    maxHeight: '100%'
                }}
            >
                {/* Device Frame Decorations for mobile */}
                {deviceMode !== 'desktop' && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-5 bg-[#222] rounded-b-xl z-10" />
                )}
                
                <iframe 
                    ref={iframeRef}
                    key={key}
                    title="preview"
                    srcDoc={srcDoc}
                    className="w-full h-full border-none block"
                    sandbox="allow-scripts allow-modals"
                />
            </div>
        </div>
        
        <div className="h-1/3 min-h-[150px] border-t border-border-color flex flex-col bg-[#010409]">
             <div className="panel-header min-h-[32px] h-8 bg-surface/50 text-[10px] uppercase tracking-tighter justify-between">
                <div className="flex items-center gap-2">
                    <Terminal size={12} className="opacity-50" />
                    <span>コンソール</span>
                </div>
                <button onClick={() => setLogs([])} className="hover:text-white transition-colors uppercase opacity-50 hover:opacity-100">クリア</button>
             </div>
             <div className="flex-1 overflow-auto p-3 font-mono text-[11px] space-y-1.5 scrollbar-thin scrollbar-thumb-border-color">
                {logs.length === 0 && <span className="opacity-20 italic">ログはありません...</span>}
                {logs.map((log, i) => (
                    <div key={i} className={cn(
                        "flex gap-3 py-0.5 border-b border-white/5 last:border-0",
                        log.type === 'error' ? 'text-red-400' : log.type === 'warn' ? 'text-yellow-400' : 'text-blue-300'
                    )}>
                        <span className="opacity-30 shrink-0 font-bold">{log.timestamp}</span>
                        <span className="break-all leading-relaxed whitespace-pre-wrap">{log.message}</span>
                    </div>
                ))}
            </div>
        </div>
    </div>
  );
}
