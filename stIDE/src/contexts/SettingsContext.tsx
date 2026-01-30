import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeType = 'dark' | 'light' | 'midnight' | 'stIDE-special';

interface Settings {
    theme: ThemeType;
    fontSize: number;
    fontFamily: string;
    lineNumbers: 'on' | 'off';
    minimap: boolean;
    autoSave: boolean;
    wordWrap: 'on' | 'off';
}

interface SettingsContextType {
    settings: Settings;
    updateSettings: (newSettings: Partial<Settings>) => void;
}

const DEFAULT_SETTINGS: Settings = {
    theme: 'stIDE-special',
    fontSize: 14,
    fontFamily: '"JetBrains Mono", Consolas, monospace',
    lineNumbers: 'on',
    minimap: false,
    autoSave: true,
    wordWrap: 'on',
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
    const [settings, setSettings] = useState<Settings>(() => {
        const saved = localStorage.getItem('stide-settings');
        return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    });

    useEffect(() => {
        localStorage.setItem('stide-settings', JSON.stringify(settings));
    }, [settings]);

    const updateSettings = (newSettings: Partial<Settings>) => {
        setSettings(prev => ({ ...prev, ...newSettings }));
    };

    return (
        <SettingsContext.Provider value={{ settings, updateSettings }}>
            {children}
        </SettingsContext.Provider>
    );
}

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (!context) throw new Error('useSettings must be used within SettingsProvider');
    return context;
};

// Monaco Theme Definition for "stIDE Color"
export const STIDE_THEME = {
    base: 'vs-dark' as const,
    inherit: true,
    rules: [
        { token: '', foreground: 'D4D4D4', background: '0d1117' },
        { token: 'comment', foreground: '6A9955', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'C586C0', fontStyle: 'bold' },
        { token: 'string', foreground: 'CE9178' },
        { token: 'number', foreground: 'B5CEA8' },
        { token: 'type', foreground: '4EC9B0' },
        { token: 'function', foreground: 'DCDCAA' },
        { token: 'variable', foreground: '9CDCFE' },
        { token: 'operator', foreground: 'D4D4D4' },
        { token: 'tag', foreground: '569CD6' },
        { token: 'attribute.name', foreground: '9CDCFE' },
        { token: 'attribute.value', foreground: 'CE9178' },
    ],
    colors: {
        'editor.background': '#0d1117',
        'editor.foreground': '#D4D4D4',
        'editorCursor.foreground': '#00A3FF',
        'editor.lineHighlightBackground': '#161b22',
        'editorLineNumber.foreground': '#484f58',
        'editor.selectionBackground': '#264f78',
        'editorIndentGuide.background': '#21262d',
    }
};
