import React from 'react';
import { FileSystemProvider } from './contexts/FileSystemContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { MainLayout } from './components/Layout/MainLayout';
import './index.css';

function App() {
  return (
    <SettingsProvider>
      <FileSystemProvider>
        <MainLayout />
      </FileSystemProvider>
    </SettingsProvider>
  );
}

export default App;
