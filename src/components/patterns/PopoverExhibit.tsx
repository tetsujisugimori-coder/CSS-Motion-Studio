import React, { useState, useEffect, useRef } from 'react';
import { PopoverConfig, PopoverTransformOrigin, TimingFunction } from '../../types';
import { AccessibleSlider } from '../common/AccessibleSlider';
import {
  Share2,
  X,
  Copy,
  Check,
  Info,
  Link,
  Mail,
  Send,
  MessageSquare,
  FileCode2,
  Compass,
} from 'lucide-react';

interface PopoverExhibitProps {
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

const ORIGIN_OPTIONS: { id: PopoverTransformOrigin; label: string }[] = [
  { id: 'top left', label: '左上 (top left)' },
  { id: 'top center', label: '中央上 (top center)' },
  { id: 'top right', label: '右上 (top right)' },
  { id: 'center', label: '中央 (center)' },
];

export const PopoverExhibit: React.FC<PopoverExhibitProps> = ({ reducedMotion }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isInstantReset, setIsInstantReset] = useState(false);
  const [config, setConfig] = useState<PopoverConfig>({
    duration: 200,
    timingFunction: 'ease-out',
    initialScale: 0.92,
    initialOpacity: 0,
    transformOrigin: 'top left',
  });
  const [copied, setCopied] = useState(false);
  const [motionSkippedNotice, setMotionSkippedNotice] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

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

  // Escapeキーまたは外側クリックで閉じる
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        isOpen &&
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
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
    // 1. 一時的に transition を無効化して Closed 状態へ即時リセット
    setIsInstantReset(true);
    setIsOpen(false);

    // 2. ブラウザが Closed 状態を描画したのちに transition を戻して Open へ再生
    rafId1Ref.current = window.requestAnimationFrame(() => {
      rafId2Ref.current = window.requestAnimationFrame(() => {
        setIsInstantReset(false);
        setIsOpen(true);
        rafId1Ref.current = null;
        rafId2Ref.current = null;
      });
    });
  };

  // 生成される Popover CSS
  const generatedPopoverCss = `/* Popover Container */
.popover-card {
  transform-origin: ${config.transformOrigin};
  opacity: ${isOpen ? '1' : config.initialOpacity};
  transform: ${isOpen ? 'scale(1)' : `scale(${config.initialScale})`};
  visibility: ${isOpen ? 'visible' : 'hidden'};
  ${
    reducedMotion
      ? '/* Reduced Motion: スケール変化を無効化 */\n  transition: opacity 150ms ease-out;'
      : `transition: opacity ${config.duration}ms ${config.timingFunction},
              transform ${config.duration}ms ${config.timingFunction},
              visibility ${config.duration}ms ${config.timingFunction};`
  }
  will-change: transform, opacity;
}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedPopoverCss);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6 rounded-2xl bg-[#111827] border border-slate-800 shadow-xl space-y-5" id="popover-exhibit">
      {/* 見出し */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Share2 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Popover / Dropdown（吹き出しメニュー）</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                scale + opacity
              </span>
            </h4>
            <p className="text-[11px] text-slate-400">
              ボタンの起点（transform-origin）からフワッと膨らんで現れるUIパターン
            </p>
          </div>
        </div>
      </div>

      {/* 2カラム構成: ミニステージ & コントロール */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 左: ミニプレビューキャンバス */}
        <div className="lg:col-span-7 rounded-xl bg-slate-950 border border-slate-800 relative h-72 sm:h-80 p-5 flex flex-col justify-between select-none">
          <div className="flex items-center justify-between">
            <div className="relative">
              {/* トリガーボタン */}
              <button
                ref={triggerRef}
                type="button"
                id="popover-trigger-btn"
                aria-expanded={isOpen}
                aria-haspopup="true"
                onClick={() => {
                  setIsInstantReset(false);
                  setIsOpen(!isOpen);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  isOpen
                    ? 'bg-indigo-600 text-white ring-2 ring-indigo-400 shadow-md shadow-indigo-600/30'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                <Share2 className="w-3.5 h-3.5 text-indigo-300" />
                <span>共有オプションを開く</span>
              </button>

              {/* ポップオーバー本体 */}
              <div
                ref={popoverRef}
                id="interactive-popover-card"
                role="region"
                aria-label="共有メニュー"
                className="absolute top-12 left-0 w-64 rounded-xl bg-[#0f172a] border border-slate-700/80 shadow-2xl p-3 z-30 space-y-2.5"
                style={{
                  transformOrigin: config.transformOrigin,
                  opacity: isOpen ? 1 : config.initialOpacity,
                  transform: isOpen
                    ? 'scale(1)'
                    : reducedMotion
                    ? 'scale(1)'
                    : `scale(${config.initialScale})`,
                  visibility: isOpen ? 'visible' : 'hidden',
                  transition: isInstantReset
                    ? 'none'
                    : reducedMotion
                    ? 'opacity 150ms ease-out'
                    : `opacity ${config.duration}ms ${config.timingFunction}, transform ${config.duration}ms ${config.timingFunction}, visibility ${config.duration}ms ${config.timingFunction}`,
                }}
              >
                <div className="flex items-center justify-between border-b border-slate-700/70 pb-2">
                  <span className="text-xs font-bold text-white">共有先を選択</span>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-0.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1">
                  <button
                    type="button"
                    className="w-full p-2 rounded-lg bg-slate-800/50 hover:bg-indigo-600/20 text-slate-200 hover:text-indigo-200 text-xs flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Link className="w-3.5 h-3.5 text-indigo-400" />
                    <span>リンクをコピー</span>
                  </button>
                  <button
                    type="button"
                    className="w-full p-2 rounded-lg bg-slate-800/50 hover:bg-indigo-600/20 text-slate-200 hover:text-indigo-200 text-xs flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-emerald-400" />
                    <span>メールで送信</span>
                  </button>
                  <button
                    type="button"
                    className="w-full p-2 rounded-lg bg-slate-800/50 hover:bg-indigo-600/20 text-slate-200 hover:text-indigo-200 text-xs flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
                    <span>チャットに投稿</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="text-[11px] font-mono text-slate-500">
              origin: {config.transformOrigin}
            </div>
          </div>

          <div className="text-[11px] text-slate-500 font-mono flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              <span>
                状態: {isOpen ? 'OPEN (scale: 1, opacity: 1)' : `CLOSED (scale: ${config.initialScale})`}
              </span>
            </div>
            <span className="text-slate-500">イージング: {config.timingFunction}</span>
          </div>
        </div>

        {/* 右: コントロール */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3.5">
            <AccessibleSlider
              id="popover-duration-slider"
              label="遷移時間 (transition-duration)"
              value={config.duration}
              min={100}
              max={450}
              step={25}
              unit="ms"
              onChange={(val) => setConfig((prev) => ({ ...prev, duration: val }))}
              description="150〜220ms の素早い動きが心地よいクリック感を生みます"
            />

            <AccessibleSlider
              id="popover-scale-slider"
              label="初期スケール (initial scale)"
              value={config.initialScale}
              min={0.8}
              max={0.98}
              step={0.02}
              unit=""
              onChange={(val) => setConfig((prev) => ({ ...prev, initialScale: val }))}
              description="0.92〜0.95 が上品なポップ感のベストバランス"
            />

            {/* 起点（transform-origin）選択 */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-indigo-400" />
                <span>変形の起点 (transform-origin)</span>
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {ORIGIN_OPTIONS.map((orig) => (
                  <button
                    key={orig.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, transformOrigin: orig.id }))}
                    className={`px-2.5 py-1.5 text-[11px] font-mono rounded-lg border transition-all cursor-pointer text-left ${
                      config.transformOrigin === orig.id
                        ? 'bg-indigo-600/30 border-indigo-500 text-white font-semibold'
                        : 'bg-slate-800/40 border-slate-700/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {orig.label}
                  </button>
                ))}
              </div>
            </div>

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
                          ? 'bg-indigo-600/20 border-indigo-500 ring-1 ring-indigo-400 text-white shadow-sm'
                          : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-mono text-xs font-bold text-indigo-300">
                          {tf.name}
                        </span>
                        {isSelected && (
                          <span className="text-[9px] font-sans px-1.5 py-0.2 rounded bg-indigo-500 text-white font-semibold">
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
                          className="absolute top-0 left-0 h-full w-2 rounded-full bg-indigo-400 easing-dot-indicator"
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
        </div>
      </div>

      {/* 生成CSSコードブロック */}
      <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
            <FileCode2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>生成された Popover CSS</span>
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
                <Copy className="w-3 h-3 text-indigo-400" />
                <span>CSSをコピー</span>
              </>
            )}
          </button>
        </div>

        <pre className="p-3 rounded-lg bg-[#090d16] border border-slate-800 text-[11px] font-mono text-indigo-200 overflow-x-auto">
          <code>{generatedPopoverCss}</code>
        </pre>
      </div>
    </div>
  );
};
