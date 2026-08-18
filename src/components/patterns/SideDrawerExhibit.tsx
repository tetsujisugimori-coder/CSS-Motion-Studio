import React, { useState, useEffect, useRef } from 'react';
import { DrawerConfig, TimingFunction } from '../../types';
import { AccessibleSlider } from '../common/AccessibleSlider';
import {
  PanelRightOpen,
  PanelRightClose,
  X,
  Copy,
  Check,
  Info,
  Layers,
  HelpCircle,
  FileCode2,
} from 'lucide-react';

interface SideDrawerExhibitProps {
  reducedMotion: boolean;
}

interface TimingOptionDetail {
  id: TimingFunction;
  name: string;
  desc: string;
}

const TIMING_OPTIONS: TimingOptionDetail[] = [
  { id: 'ease-out', name: 'ease-out', desc: '速く始まり、ゆっくり止まる' },
  { id: 'ease-in-out', name: 'ease-in-out', desc: 'ゆっくり始まり、ゆっくり止まる' },
  { id: 'ease-in', name: 'ease-in', desc: 'ゆっくり始まり、終盤で速くなる' },
  { id: 'ease', name: 'ease', desc: '自然に加速して、ゆっくり止まる' },
  { id: 'linear', name: 'linear', desc: '最初から最後まで一定速度' },
];

export const SideDrawerExhibit: React.FC<SideDrawerExhibitProps> = ({ reducedMotion }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isInstantReset, setIsInstantReset] = useState(false);
  const [config, setConfig] = useState<DrawerConfig>({
    duration: 300,
    timingFunction: 'ease-out',
    width: 320,
  });
  const [copied, setCopied] = useState(false);
  const [motionSkippedNotice, setMotionSkippedNotice] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  // 自動再生およびタイマー管理用 Ref
  const rafId1Ref = useRef<number | null>(null);
  const rafId2Ref = useRef<number | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cleanupTimers = () => {
    if (rafId1Ref.current !== null) {
      window.cancelAnimationFrame(rafId1Ref.current);
      rafId1Ref.current = null;
    }
    if (rafId2Ref.current !== null) {
      window.cancelAnimationFrame(rafId2Ref.current);
      rafId2Ref.current = null;
    }
    if (noticeTimerRef.current !== null) {
      clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => cleanupTimers();
  }, []);

  // Escapeキーで閉じる
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // イージング選択時の処理（自動再生）
  const handleTimingChange = (newTiming: TimingFunction) => {
    setConfig((prev) => ({ ...prev, timingFunction: newTiming }));
    cleanupTimers();

    if (reducedMotion) {
      setMotionSkippedNotice(true);
      noticeTimerRef.current = setTimeout(() => {
        setMotionSkippedNotice(false);
        noticeTimerRef.current = null;
      }, 3500);
      return;
    }

    setMotionSkippedNotice(false);
    // 1. 一時的に transition を無効化して Closed 位置へ即時リセット
    setIsInstantReset(true);
    setIsOpen(false);

    // 2. ブラウザが Closed 状態を描画したことを確認したのち、transition を戻して Open へ再生
    rafId1Ref.current = window.requestAnimationFrame(() => {
      rafId2Ref.current = window.requestAnimationFrame(() => {
        setIsInstantReset(false);
        setIsOpen(true);
        rafId1Ref.current = null;
        rafId2Ref.current = null;
      });
    });
  };

  // 生成される CSS
  const generatedDrawerCss = `/* Side Drawer Container */
.drawer-backdrop {
  opacity: ${isOpen ? '1' : '0'};
  visibility: ${isOpen ? 'visible' : 'hidden'};
  transition: opacity ${reducedMotion ? '0ms' : `${config.duration}ms`} ${config.timingFunction},
              visibility ${reducedMotion ? '0ms' : `${config.duration}ms`} ${config.timingFunction};
}

.side-drawer {
  width: ${config.width}px;
  transform: ${isOpen ? 'translateX(0)' : 'translateX(100%)'};
  ${
    reducedMotion
      ? '/* Reduced Motion: スライドアニメーションを無効化 */\n  transition: opacity 150ms ease-out;'
      : `transition: transform ${config.duration}ms ${config.timingFunction};`
  }
  will-change: transform;
}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedDrawerCss);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6 rounded-2xl bg-[#111827] border border-slate-800 shadow-xl space-y-5" id="side-drawer-exhibit">
      {/* 見出し */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
            <PanelRightOpen className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Side Drawer（スライドドロワー）</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20">
                transition: transform
              </span>
            </h4>
            <p className="text-[11px] text-slate-400">
              画面外（translateX: 100%）から滑らかに出入りするUIパターン
            </p>
          </div>
        </div>

        <button
          type="button"
          id="open-drawer-btn"
          aria-expanded={isOpen}
          aria-controls="interactive-side-drawer"
          onClick={() => {
            setIsInstantReset(false);
            setIsOpen(!isOpen);
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
            isOpen
              ? 'bg-slate-700 text-slate-200 border border-slate-600'
              : 'bg-sky-600 hover:bg-sky-500 text-white shadow-md shadow-sky-600/20 active:scale-95'
          }`}
        >
          {isOpen ? (
            <>
              <PanelRightClose className="w-3.5 h-3.5" />
              <span>ドロワーを閉じる</span>
            </>
          ) : (
            <>
              <PanelRightOpen className="w-3.5 h-3.5" />
              <span>詳細ドロワーを開く</span>
            </>
          )}
        </button>
      </div>

      {/* 2カラム構成: ミニステージ & コントロール */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 左: ミニプレビューキャンバス */}
        <div className="lg:col-span-7 rounded-xl bg-slate-950 border border-slate-800 relative h-72 sm:h-80 overflow-hidden flex flex-col justify-between p-4 select-none">
          {/* 背景のダミーアプリコンテンツ */}
          <div className="space-y-3 opacity-60">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="h-3 w-28 bg-slate-700 rounded" />
              <div className="h-3 w-16 bg-slate-800 rounded" />
            </div>
            <div className="space-y-2">
              <div className="h-2.5 w-full bg-slate-800/80 rounded" />
              <div className="h-2.5 w-4/5 bg-slate-800/60 rounded" />
              <div className="h-2.5 w-2/3 bg-slate-800/40 rounded" />
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
              <div className="h-2.5 w-24 bg-sky-500/40 rounded" />
              <div className="h-2 w-36 bg-slate-700 rounded" />
            </div>
          </div>

          <div className="text-[11px] text-slate-500 font-mono flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-sky-400" />
              <span>状態: {isOpen ? 'OPEN (translateX: 0)' : 'CLOSED (translateX: 100%)'}</span>
            </div>
            <span className="text-slate-500">イージング: {config.timingFunction}</span>
          </div>

          {/* ドロワーの背景暗転 (Backdrop) */}
          <div
            id="drawer-backdrop"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs z-20 cursor-pointer"
            style={{
              opacity: isOpen ? 1 : 0,
              visibility: isOpen ? 'visible' : 'hidden',
              transition: isInstantReset || reducedMotion
                ? 'none'
                : `opacity ${config.duration}ms ${config.timingFunction}, visibility ${config.duration}ms ${config.timingFunction}`,
            }}
            aria-hidden="true"
          />

          {/* スライドドロワー本体 */}
          <div
            ref={drawerRef}
            id="interactive-side-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="詳細設定ドロワー"
            className="absolute top-0 right-0 bottom-0 z-30 bg-[#0f172a] border-l border-slate-700 shadow-2xl p-4 flex flex-col justify-between"
            style={{
              width: `${config.width}px`,
              maxWidth: '85%',
              transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
              transition: isInstantReset
                ? 'none'
                : reducedMotion
                ? 'opacity 150ms ease-out'
                : `transform ${config.duration}ms ${config.timingFunction}`,
              opacity: reducedMotion && !isOpen ? 0 : 1,
            }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-700/80 pb-2.5">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-sky-400" />
                  <span>項目詳細パネル</span>
                </span>
                <button
                  type="button"
                  id="close-drawer-btn"
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  aria-label="ドロワーを閉じる"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[11px] text-slate-300 leading-relaxed">
                <code>transform: translateX()</code> により、ブラウザの再レイアウト（Reflow）を起こさずにGPU合成のみで高速かつ滑らかに開閉します。
              </p>

              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-sky-300">
                transition: transform {config.duration}ms {config.timingFunction};
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-full py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              完了して閉じる
            </button>
          </div>
        </div>

        {/* 右: コントロール & 学習ノート */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3.5">
            <AccessibleSlider
              id="drawer-duration-slider"
              label="遷移時間 (transition-duration)"
              value={config.duration}
              min={150}
              max={600}
              step={25}
              unit="ms"
              onChange={(val) => setConfig((prev) => ({ ...prev, duration: val }))}
              description="250〜350ms が操作への素早い応答性を維持できます"
            />

            <AccessibleSlider
              id="drawer-width-slider"
              label="ドロワー幅 (width)"
              value={config.width}
              min={260}
              max={400}
              step={10}
              unit="px"
              onChange={(val) => setConfig((prev) => ({ ...prev, width: val }))}
            />

            {/* イージング選択エリア */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white block">
                動きの加速・減速（イージング / timing-function）
              </label>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                イージングは、動き始めから止まるまでの速度変化を決めます。同じ移動時間でも、加速・減速の仕方によって印象が変わります。
              </p>

              {/* prefers-reduced-motion 時のスキップ通知 */}
              {motionSkippedNotice && (
                <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>動きを減らす設定が有効なため、自動プレビューを省略しました</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {TIMING_OPTIONS.map((tf) => {
                  const isSelected = config.timingFunction === tf.id;
                  return (
                    <button
                      key={tf.id}
                      type="button"
                      onClick={() => handleTimingChange(tf.id)}
                      className={`p-2 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                        isSelected
                          ? 'bg-sky-600/20 border-sky-500 ring-1 ring-sky-400 text-white shadow-sm'
                          : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-mono text-xs font-bold text-sky-300">
                          {tf.name}
                        </span>
                        {isSelected && (
                          <span className="text-[9px] font-sans px-1.5 py-0.2 rounded bg-sky-500 text-white font-semibold">
                            選択中
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-300 leading-snug">
                        {tf.desc}
                      </span>
                      {/* 速度変化の簡易バープレビュー */}
                      <div className="h-1.5 w-full bg-slate-950/80 rounded-full overflow-hidden relative">
                        <div
                          className="absolute top-0 left-0 h-full w-2 rounded-full bg-sky-400 easing-dot-indicator"
                          style={{
                            animationName: reducedMotion ? 'none' : 'easingDotSample',
                            animationDuration: '1.8s',
                            animationTimingFunction: tf.id,
                            animationIterationCount: 'infinite',
                            animationDirection: 'alternate',
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* なぜ display: none では動かないのかの解説 */}
          <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-[11px] text-amber-200/90 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-amber-300">
              <HelpCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>なぜ display: none ではアニメーションしないのか？</span>
            </div>
            <p className="text-[10px] leading-relaxed text-amber-200/80">
              <code>display: none</code> は要素をレンダリングツリーから完全に除外するため、中間の数値を計算（補間）できません。スライドアニメーションでは <code>transform</code> や <code>opacity</code> と、<code>visibility</code> の併用が標準パターンです。
            </p>
          </div>
        </div>
      </div>

      {/* 生成CSSコードブロック */}
      <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
            <FileCode2 className="w-3.5 h-3.5 text-sky-400" />
            <span>生成された Drawer CSS</span>
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition-all flex items-center gap-1 cursor-pointer border border-slate-700"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-300">コピー完了</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-sky-400" />
                <span>CSSをコピー</span>
              </>
            )}
          </button>
        </div>

        <pre className="p-3 rounded-lg bg-[#090d16] border border-slate-800 text-[11px] font-mono text-sky-200 overflow-x-auto">
          <code>{generatedDrawerCss}</code>
        </pre>
      </div>
    </div>
  );
};
