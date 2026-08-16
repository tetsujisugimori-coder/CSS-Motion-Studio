/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LabVolume } from './types';
import { Header } from './components/Header';
import { MotionStudio } from './components/motion-studio/MotionStudio';
import { DecorLab } from './components/decor-lab/DecorLab';
import { LayoutStudio } from './components/layout-studio/LayoutStudio';
import { Sparkles, Terminal, BookOpen, Layers, CheckCircle2 } from 'lucide-react';

export default function App() {
  // デフォルト展示は第三弾「CSS Motion Studio」
  const [currentVolume, setCurrentVolume] = useState<LabVolume>('vol3');

  // OS の prefers-reduced-motion の自動検出と手動シミュレーション
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  // OS 設定変更の監視
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      const handleChange = (e: MediaQueryListEvent) => {
        setReducedMotion(e.matches);
      };
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, []);

  const handleToggleReducedMotion = () => {
    setReducedMotion((prev) => !prev);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white font-sans antialiased">
      {/* 共通ヘッダー */}
      <Header
        currentVolume={currentVolume}
        onVolumeChange={setCurrentVolume}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={handleToggleReducedMotion}
      />

      {/* メイン展示エリア */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentVolume === 'vol3' && (
          <MotionStudio reducedMotion={reducedMotion} />
        )}
        {currentVolume === 'vol1' && <DecorLab />}
        {currentVolume === 'vol2' && <LayoutStudio />}
      </main>

      {/* フッター */}
      <footer className="border-t border-slate-800/80 bg-[#1e293b]/40 backdrop-blur-sm text-slate-400 text-xs py-5 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-5 h-5 rounded bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-sm">
              <Sparkles className="w-3 h-3" />
            </div>
            <span className="font-semibold text-slate-300">CSS-LAB Platform</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Web Styling & Motion Learning Studio</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-500 font-mono">
            <span>Vol.01: Decor</span>
            <span>Vol.02: Layout</span>
            <span className="text-indigo-400 font-semibold">Vol.03: Motion Studio</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
