import React from 'react';
import Editor, { OnChange, loader } from '@monaco-editor/react';
import { useFileSystem } from '../../contexts/FileSystemContext';
import { useSettings, STIDE_THEME } from '../../contexts/SettingsContext';

// Configure Monaco Loader to use the custom theme once it's mounted
loader.init().then(monaco => {
    monaco.editor.defineTheme('stIDE-Color', STIDE_THEME);
});

export function CodeEditor() {
  const { items, selectedId, updateFileContent } = useFileSystem();
  const { settings } = useSettings();
  const file = selectedId ? items[selectedId] : null;

  if (!file || file.type === 'folder') {
    return (
      <div className="h-full w-full flex items-center justify-center text-text-secondary bg-[#0d1117]">
        <div className="text-center">
            <p className="text-lg opacity-20 font-bold mb-2 italic">stIDE</p>
            <p className="text-sm">ファイルを選択して編集を開始してください</p>
        </div>
      </div>
    );
  }

  const handleEditorChange: OnChange = (value) => {
    updateFileContent(file.id, value || '');
  };

  const extension = file.name.split('.').pop()?.toLowerCase();
  const languageMap: Record<string, string> = {
    'html': 'html',
    'css': 'css',
    'js': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'json': 'json',
    'md': 'markdown'
  };
  const language = languageMap[extension || ''] || 'plaintext';

  return (
    <div className="h-full w-full bg-[#0d1117]"> 
      <Editor
        height="100%"
        path={file.id} 
        defaultLanguage={language}
        language={language}
        value={file.content}
        onChange={handleEditorChange}
        theme="stIDE-Color"
        options={{
          minimap: { enabled: settings.minimap },
          fontSize: settings.fontSize,
          fontFamily: settings.fontFamily,
          padding: { top: 16 },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: settings.wordWrap,
          lineNumbers: settings.lineNumbers,
          renderWhitespace: 'selection',
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          fontLigatures: true,
        }}
      />
    </div>
  );
}
