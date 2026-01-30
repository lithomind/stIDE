import React from 'react';
import { useSettings, ThemeType } from '../../contexts/SettingsContext';
import { Modal } from '../ui/Modal';
import { Monitor, Moon, Sun, Type, Eye, Save, AlignLeft } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
    const { settings, updateSettings } = useSettings();

    const themes: { id: ThemeType; name: string, icon: any }[] = [
        { id: 'stIDE-special', name: 'stIDE Special', icon: Monitor },
        { id: 'midnight', name: 'Midnight', icon: Moon },
        { id: 'dark', name: 'Dark', icon: Moon },
        { id: 'light', name: 'Light', icon: Sun },
    ];

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="設定" className="max-w-lg">
            <div className="space-y-6 max-h-[70vh] overflow-auto pr-2">
                {/* テーマ設定 */}
                <section>
                    <h4 className="text-sm font-medium text-text-secondary mb-3 flex items-center gap-2">
                        <Eye size={16} /> テーマ
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                        {themes.map(t => (
                            <button
                                key={t.id}
                                onClick={() => updateSettings({ theme: t.id })}
                                className={cn(
                                    "flex items-center gap-3 p-3 rounded-lg border transition-all text-sm",
                                    settings.theme === t.id 
                                        ? "bg-accent/10 border-accent text-accent" 
                                        : "bg-background/50 border-border-color text-text-secondary hover:border-text-secondary"
                                )}
                            >
                                <t.icon size={18} />
                                {t.name}
                            </button>
                        ))}
                    </div>
                </section>

                {/* エディタ設定 */}
                <section>
                    <h4 className="text-sm font-medium text-text-secondary mb-3 flex items-center gap-2">
                        <Type size={16} /> エディタ
                    </h4>
                    <div className="space-y-4 bg-background/30 p-4 rounded-lg border border-border-color">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-text-primary">フォントサイズ</span>
                            <div className="flex items-center gap-3">
                                <input 
                                    type="range" min="10" max="24" step="1"
                                    value={settings.fontSize}
                                    onChange={(e) => updateSettings({ fontSize: parseInt(e.target.value) })}
                                    className="accent-accent"
                                />
                                <span className="text-xs font-mono w-6">{settings.fontSize}</span>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-text-primary">行番号</span>
                            <select 
                                value={settings.lineNumbers}
                                onChange={(e) => updateSettings({ lineNumbers: e.target.value as 'on' | 'off' })}
                                className="bg-background border border-border-color rounded px-2 py-1 text-xs outline-none"
                            >
                                <option value="on">表示</option>
                                <option value="off">非表示</option>
                            </select>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-text-primary">ミニマップ</span>
                            <button 
                                onClick={() => updateSettings({ minimap: !settings.minimap })}
                                className={cn(
                                    "w-10 h-5 rounded-full transition-colors relative",
                                    settings.minimap ? "bg-accent" : "bg-border-color"
                                )}
                            >
                                <div className={cn(
                                    "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                    settings.minimap ? "left-6" : "left-1"
                                )} />
                            </button>
                        </div>
                    </div>
                </section>

                {/* 一般設定 */}
                <section>
                    <h4 className="text-sm font-medium text-text-secondary mb-3 flex items-center gap-2">
                        <Save size={16} /> 一般
                    </h4>
                    <div className="space-y-4 bg-background/30 p-4 rounded-lg border border-border-color">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                                <span className="text-sm text-text-primary">自動保存</span>
                                <span className="text-[10px] text-text-secondary text-balance">変更時に自動的に保存します</span>
                            </div>
                            <button 
                                onClick={() => updateSettings({ autoSave: !settings.autoSave })}
                                className={cn(
                                    "w-10 h-5 rounded-full transition-colors relative",
                                    settings.autoSave ? "bg-accent" : "bg-border-color"
                                )}
                            >
                                <div className={cn(
                                    "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                    settings.autoSave ? "left-6" : "left-1"
                                )} />
                            </button>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-text-primary">ワードラップ (折り返し)</span>
                            <select 
                                value={settings.wordWrap}
                                onChange={(e) => updateSettings({ wordWrap: e.target.value as 'on' | 'off' })}
                                className="bg-background border border-border-color rounded px-2 py-1 text-xs outline-none"
                            >
                                <option value="on">オン</option>
                                <option value="off">オフ</option>
                            </select>
                        </div>
                    </div>
                </section>
            </div>

            <div className="mt-6 flex justify-end">
                <button 
                    onClick={onClose}
                    className="bg-accent hover:bg-accent/90 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    完了
                </button>
            </div>
        </Modal>
    );
}
