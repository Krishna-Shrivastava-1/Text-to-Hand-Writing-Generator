'use client';

import { useState } from 'react';
import TextEditor from '@/components/text-editor';
import ControlsPanel from '@/components/controls-panel';
import PreviewCanvas from '@/components/preview-canvas';

export default function Home() {
  const [text, setText] = useState('');
const [config, setConfig] = useState({
  fontSize: 24,
  fontFamily: 'Handwriting1', // Default to your first handwriting font
  inkColor: '#0000FF',
  paperColor: '#FFFFFF',
  showLines: true,
  showMargin: true,
  lineHeight: 50,
  marginLeft: 80,
  customFontLoaded: false,
  letterSpacingFix: 0,
});



  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="text-4xl">✍️</div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Handwriting Converter
              </h1>
              <p className="text-sm text-muted-foreground">
                Transform your text into beautiful handwritten notes
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <TextEditor text={text} setText={setText} />
            <PreviewCanvas text={text} config={config} />
          </div>
          <div className="lg:col-span-1">
            <ControlsPanel config={config} setConfig={setConfig} />
          </div>
        </div>
      </div>
    </div>
  );
}
