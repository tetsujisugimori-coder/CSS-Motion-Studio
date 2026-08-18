import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MotionConfig } from '../../types';
import {
  generateEnterKeyframesCss,
  getEnterKeyframeName,
  getAnimationStartKeyframe,
  getAnimationEndKeyframe,
  describeAdvancedAnimationCombination,
  getAdvancedCombinationNotices,
} from '../../utils/motionCssGenerator';
import { ACCENT_COLOR_DEFINITIONS } from '../../data/motionPresets';
import {
  Play,
  Square,
  RotateCcw,
  Sparkles,
  Info,
  Clock,
  Sliders,
} from 'lucide-react';

interface AdvancedAnimationPreviewProps {
  config: MotionConfig;
  onConfigChange: (newConfig: MotionConfig) => void;
  reducedMotion: boolean;
}

type AnimationStatus = 'idle' | 'delaying' | 'running' | 'finished' | 'infinite' | 'stopped';
type CancelReason = 'none' | 'config-change' | 'reset' | 'stop' | 'restart';

export const AdvancedAnimationPreview: React.FC<AdvancedAnimationPreviewProps> = ({
  config,
  onConfigChange,
  reducedMotion,
}) => {
  // 再生開始時に確定したアニメーション設定（設定変更中の意図しない再計算や再始動を防止）
  const [playbackConfig, setPlaybackConfig] = useState<MotionConfig>(config);
  const playbackConfigRef = useRef<MotionConfig>(config);

  // アニメーション再生制御用のステート
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [status, setStatus] = useState<AnimationStatus>('idle');
  const [currentIteration, setCurrentIteration] = useState<number>(1);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [hasConfigChangedNotice, setHasConfigChangedNotice] = useState<boolean>(false);

  // アニメーション解除・キャンセルの意図管理用
  const cancelReasonRef = useRef<CancelReason>('none');

  // requestAnimationFrame の参照管理
  const firstFrameRef = useRef<number | null>(null);
  const secondFrameRef = useRef<number | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const isFirstMountRef = useRef<boolean>(true);

  // 設定変更の差分検知用
  const prevConfigRef = useRef({
    preset: config.preset,
    duration: config.duration,
    delay: config.delay,
    timingFunction: config.timingFunction,
    iterationCount: config.iterationCount,
    direction: config.direction,
    fillMode: config.fillMode,
    translateY: config.translateY,
    initialScale: config.initialScale,
    translateX: config.translateX,
    shakeDistance: config.shakeDistance,
    shakeRotate: config.shakeRotate,
    initialOpacity: config.initialOpacity,
  });

  // requestAnimationFrame の一括キャンセル
  const cancelPendingFrames = useCallback(() => {
    if (firstFrameRef.current !== null) {
      cancelAnimationFrame(firstFrameRef.current);
      firstFrameRef.current = null;
    }
    if (secondFrameRef.current !== null) {
      cancelAnimationFrame(secondFrameRef.current);
      secondFrameRef.current = null;
    }
  }, []);

  // 設定変更時の安全な停止＆待機状態（idle）へのリセット
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }

    const prev = prevConfigRef.current;
    const isChanged =
      prev.preset !== config.preset ||
      prev.duration !== config.duration ||
      prev.delay !== config.delay ||
      prev.timingFunction !== config.timingFunction ||
      prev.iterationCount !== config.iterationCount ||
      prev.direction !== config.direction ||
      prev.fillMode !== config.fillMode ||
      prev.translateY !== config.translateY ||
      prev.initialScale !== config.initialScale ||
      prev.translateX !== config.translateX ||
      prev.shakeDistance !== config.shakeDistance ||
      prev.shakeRotate !== config.shakeRotate ||
      prev.initialOpacity !== config.initialOpacity;

    prevConfigRef.current = {
      preset: config.preset,
      duration: config.duration,
      delay: config.delay,
      timingFunction: config.timingFunction,
      iterationCount: config.iterationCount,
      direction: config.direction,
      fillMode: config.fillMode,
      translateY: config.translateY,
      initialScale: config.initialScale,
      translateX: config.translateX,
      shakeDistance: config.shakeDistance,
      shakeRotate: config.shakeRotate,
      initialOpacity: config.initialOpacity,
    };

    if (isChanged) {
      // 設定変更によるキャンセルであることを記録（animationcancel イベントによる 'stopped' 上書きを防止）
      cancelReasonRef.current = 'config-change';
      cancelPendingFrames();
      setIsPlaying(false);
      setIsResetting(false);
      setStatus('idle');
      setCurrentIteration(1);
      setHasConfigChangedNotice(true);
    }
  }, [
    config.preset,
    config.duration,
    config.delay,
    config.timingFunction,
    config.iterationCount,
    config.direction,
    config.fillMode,
    config.translateY,
    config.initialScale,
    config.translateX,
    config.shakeDistance,
    config.shakeRotate,
    config.initialOpacity,
    cancelPendingFrames,
  ]);

  // 再生開始（最新の config を playbackConfig として保存・確定）
  const handlePlay = () => {
    // 古いアニメーションの animationcancel イベントが新しい再生を止めてしまわないよう restart をセット
    cancelReasonRef.current = 'restart';
    const nextPlaybackConfig = config;
    playbackConfigRef.current = nextPlaybackConfig;
    setPlaybackConfig(nextPlaybackConfig);

    cancelPendingFrames();
    setHasConfigChangedNotice(false);

    // 一旦アニメーションを即時リセットしてから次のフレームで開始（DOM要素は維持）
    setIsResetting(true);
    setCurrentIteration(1);

    firstFrameRef.current = requestAnimationFrame(() => {
      firstFrameRef.current = null;
      secondFrameRef.current = requestAnimationFrame(() => {
        secondFrameRef.current = null;
        if (!isMountedRef.current) return;
        setIsResetting(false);
        setIsPlaying(true);

        if (nextPlaybackConfig.delay > 0) {
          setStatus('delaying');
        } else {
          if (nextPlaybackConfig.iterationCount === 'infinite') {
            setStatus('infinite');
          } else {
            setStatus('running');
          }
        }
      });
    });
  };

  // 停止・通常CSSへリセット
  const handleStop = () => {
    cancelReasonRef.current = 'stop';
    cancelPendingFrames();
    setIsPlaying(false);
    setIsResetting(false);
    setStatus('stopped');
    setCurrentIteration(1);
  };

  // 初期化・待機状態へ
  const handleResetToIdle = () => {
    cancelReasonRef.current = 'reset';
    cancelPendingFrames();
    setIsPlaying(false);
    setIsResetting(false);
    setStatus('idle');
    setCurrentIteration(1);
    setHasConfigChangedNotice(false);
  };

  // 遅延のクイック変更（config.delay を更新）
  const handleQuickDelayChange = (delayVal: number) => {
    onConfigChange({
      ...config,
      delay: delayVal,
    });
  };

  // Animation イベントハンドラ
  const handleAnimationStart = () => {
    if (!isMountedRef.current) return;
    // 新しいアニメーションが開始したため理由を none へ復帰
    cancelReasonRef.current = 'none';
    if (playbackConfigRef.current.iterationCount === 'infinite') {
      setStatus('infinite');
    } else {
      setStatus('running');
    }
  };

  const handleAnimationIteration = () => {
    if (!isMountedRef.current) return;
    setCurrentIteration((prev) => prev + 1);
  };

  const handleAnimationEnd = () => {
    if (!isMountedRef.current) return;
    // 要素を作り直さず、終了状態（forwards / none等）のまま finished へ
    setStatus('finished');
    setIsPlaying(false);
  };

  const handleAnimationCancel = () => {
    if (!isMountedRef.current) return;
    // 設定変更・リセット・再始動によるキャンセルの場合は 'stopped' に上書きしない
    const reason = cancelReasonRef.current;
    if (reason === 'config-change' || reason === 'reset' || reason === 'restart') {
      return;
    }
    setStatus('stopped');
    setIsPlaying(false);
  };

  // アンマウント時のクリーンアップ
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cancelPendingFrames();
    };
  }, [cancelPendingFrames]);

  // アニメーション外の通常CSS（base style）
  const baseElementStyle: React.CSSProperties = {
    opacity: 1,
    transform: 'translate(0px, 0px) scale(1) rotate(0deg)',
    transition: 'none',
  };

  // 再生設定（playbackConfig）に基づくキーフレームとスタイル生成（advanced 名前空間を使用）
  const accentDef = ACCENT_COLOR_DEFINITIONS[playbackConfig.accentColor] || ACCENT_COLOR_DEFINITIONS.indigo;
  const enterKeyframeName = getEnterKeyframeName(playbackConfig.preset, 'advanced');
  const dynamicKeyframes = generateEnterKeyframesCss(playbackConfig, 'advanced');

  const startKeyframe = getAnimationStartKeyframe(playbackConfig.direction);
  const endKeyframe = getAnimationEndKeyframe(playbackConfig.direction, playbackConfig.iterationCount);
  const totalIterations = playbackConfig.iterationCount === 'infinite' ? '∞' : playbackConfig.iterationCount;

  // 最新の編集値に基づく組み合わせ解説
  const combinationDescription = describeAdvancedAnimationCombination(config);
  const notices = getAdvancedCombinationNotices(config);

  let animationStyle: React.CSSProperties = {};
  if (isPlaying && !isResetting) {
    animationStyle = {
      animationName: enterKeyframeName,
      animationDuration: `${playbackConfig.duration}ms`,
      animationTimingFunction: playbackConfig.timingFunction,
      animationDelay: `${playbackConfig.delay}ms`,
      animationIterationCount: playbackConfig.iterationCount,
      animationDirection: playbackConfig.direction,
      animationFillMode: playbackConfig.fillMode,
      willChange: 'transform, opacity',
    };
  } else if (status === 'finished' && !isResetting) {
    // animationend 後も同じ style を残すことで、forwards / both の保持 または none の通常復帰を目視可能にする
    animationStyle = {
      animationName: enterKeyframeName,
      animationDuration: `${playbackConfig.duration}ms`,
      animationTimingFunction: playbackConfig.timingFunction,
      animationDelay: `${playbackConfig.delay}ms`,
      animationIterationCount: playbackConfig.iterationCount,
      animationDirection: playbackConfig.direction,
      animationFillMode: playbackConfig.fillMode,
    };
  }

  // ステータス表示のバッジ設定（実際の再生設定 playbackConfig と同期）
  const getStatusBadge = () => {
    switch (status) {
      case 'delaying':
        return {
          label: `開始遅延中 (${playbackConfig.delay}ms)`,
          color: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          dot: 'bg-amber-400 animate-pulse',
        };
      case 'running':
        return {
          label: `再生中 (反復 ${currentIteration} / ${totalIterations})`,
          color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
          dot: 'bg-indigo-400 animate-ping',
        };
      case 'infinite':
        return {
          label: `無限再生中 (反復 ${currentIteration}回目...)`,
          color: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
          dot: 'bg-rose-400 animate-ping',
        };
      case 'finished':
        return {
          label:
            playbackConfig.fillMode === 'forwards' || playbackConfig.fillMode === 'both'
              ? `終了（${endKeyframe}側を保持中）`
              : '終了（通常CSSへ復帰）',
          color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          dot: 'bg-emerald-400',
        };
      case 'stopped':
        return {
          label: '停止（通常CSSへリセット）',
          color: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
          dot: 'bg-slate-400',
        };
      case 'idle':
      default:
        return {
          label: '待機中（未再生）',
          color: 'bg-slate-800 text-slate-400 border-slate-700',
          dot: 'bg-slate-500',
        };
    }
  };

  const statusBadge = getStatusBadge();

  return (
    <div
      className="p-4 rounded-xl bg-[#0d1424] border border-indigo-500/30 space-y-4 shadow-lg"
      id="advanced-animation-preview-box"
    >
      {/* 動的 Keyframe スタイル定義（再生設定に基づく） */}
      <style>{dynamicKeyframes}</style>

      {/* ヘッダー */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-800 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded bg-indigo-500/20 text-indigo-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>高度な設定 リアルタイム実験プレビュー</span>
              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                CSS Spec Lab
              </span>
            </h5>
            <p className="text-[10px] text-slate-400">
              通知ライフサイクルから独立し、CSS Animation プロパティ単体の挙動を直接観察します
            </p>
          </div>
        </div>

        {/* 状態ステータスバッジ */}
        <div
          className={`px-2.5 py-1 rounded-full text-xs font-mono border flex items-center gap-1.5 transition-all ${statusBadge.color}`}
        >
          <span className={`w-2 h-2 rounded-full ${statusBadge.dot}`} />
          <span>{statusBadge.label}</span>
        </div>
      </div>

      {/* 設定変更時の案内通知 */}
      {hasConfigChangedNotice && status === 'idle' && (
        <div className="p-2.5 rounded-lg bg-indigo-950/60 border border-indigo-500/40 text-xs text-indigo-200 flex items-center justify-between gap-2 animate-fadeIn shadow-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
            <span>設定を変更しました。再生ボタンを押すと新しい設定で先頭から再生されます。</span>
          </div>
          <button
            type="button"
            onClick={handlePlay}
            className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap shadow-sm"
          >
            再生する
          </button>
        </div>
      )}

      {/* prefers-reduced-motion 警告 */}
      {reducedMotion && (
        <div className="p-2.5 rounded-lg bg-amber-950/60 border border-amber-600/50 text-xs text-amber-200 flex items-center gap-2">
          <Info className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span>動きを減らす設定が有効なため、高度なアニメーションの自動プレビューを停止しています。手動で再生ボタンを押すと確認できます。</span>
        </div>
      )}

      {/* 実験ステージ（サンプルカード・通常CSS vs キーフレーム） */}
      <div className="relative min-h-[160px] sm:min-h-[180px] bg-[#131b2e] rounded-xl border border-slate-700/60 p-4 flex flex-col justify-between overflow-hidden">
        {/* 背景ガイドグリッド */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(to right, ${accentDef.hex} 1px, transparent 1px), linear-gradient(to bottom, ${accentDef.hex} 1px, transparent 1px)`,
            backgroundSize: '20px 20px',
          }}
        />

        {/* 上部：通常CSSと各キーフレーム状態のガイド表示 */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-slate-400">適用値:</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              count: <strong>{playbackConfig.iterationCount}</strong>
            </span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              dir: <strong>{playbackConfig.direction}</strong>
            </span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              fill: <strong>{playbackConfig.fillMode}</strong>
            </span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              delay: <strong>{playbackConfig.delay}ms</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-slate-400">
            <span>開始側: <strong className="text-indigo-300">{startKeyframe}</strong></span>
            <span>→</span>
            <span>終了側: <strong className="text-emerald-300">{endKeyframe}</strong></span>
          </div>
        </div>

        {/* 中央：アニメーション対象サンプル要素（同一DOMノードを維持） */}
        <div className="relative z-10 my-3 flex items-center justify-center">
          <div
            id="advanced-preview-sample-element"
            onAnimationStart={handleAnimationStart}
            onAnimationIteration={handleAnimationIteration}
            onAnimationEnd={handleAnimationEnd}
            onAnimationCancel={handleAnimationCancel}
            style={{
              ...baseElementStyle,
              ...animationStyle,
              borderColor: accentDef.borderSubtle,
              backgroundColor: 'rgba(30, 41, 59, 0.95)',
            }}
            className="w-full max-w-xs p-3 rounded-lg border-2 shadow-xl flex items-center gap-3 text-slate-200 select-none cursor-default"
          >
            <div
              className="w-8 h-8 rounded-md flex items-center justify-center font-bold text-xs flex-shrink-0"
              style={{
                backgroundColor: accentDef.bgSubtle,
                color: accentDef.hex,
                borderColor: accentDef.borderSubtle,
              }}
            >
              {playbackConfig.preset === 'gentleShake' ? '〰' : '▶'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white truncate">実験サンプル要素</span>
                <span className="text-[10px] font-mono text-slate-400">
                  {status === 'running' || status === 'infinite'
                    ? `${currentIteration}回目`
                    : status === 'finished'
                    ? '終了状態'
                    : '通常CSS'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate">
                通常: opacity:1 / transform:none
              </p>
            </div>
          </div>
        </div>

        {/* 下部：操作ボタン群と遅延クイック変更 */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="advanced-play-preview-btn"
              onClick={handlePlay}
              disabled={isPlaying && playbackConfig.iterationCount === 'infinite'}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer ${
                isPlaying && playbackConfig.iterationCount === 'infinite'
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-60'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30 active:scale-95'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isPlaying ? '最初から再再生' : '高度な設定を再生'}</span>
            </button>

            {(isPlaying || status === 'finished' || status === 'stopped') && (
              <button
                type="button"
                id="advanced-stop-preview-btn"
                onClick={handleStop}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all border border-slate-700 cursor-pointer"
                title="アニメーションを停止し、通常CSSへ戻す"
              >
                <Square className="w-3 h-3 text-rose-400 fill-current" />
                <span>停止・初期状態へ戻す</span>
              </button>
            )}

            {status !== 'idle' && !isPlaying && (
              <button
                type="button"
                id="advanced-reset-idle-btn"
                onClick={handleResetToIdle}
                className="px-2 py-1.5 text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1 cursor-pointer"
                title="待機状態へ戻す"
              >
                <RotateCcw className="w-3 h-3" />
                <span>初期化</span>
              </button>
            )}
          </div>

          {/* 開始遅延のクイック選択（backwards/both の確認を容易にする） */}
          <div className="flex items-center gap-1.5 text-[11px] font-mono">
            <span className="text-slate-400 text-[10px] flex items-center gap-1">
              <Clock className="w-3 h-3 text-indigo-400" />
              <span>遅延 (delay):</span>
            </span>
            {[0, 500, 1000].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleQuickDelayChange(d)}
                className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-all cursor-pointer ${
                  config.delay === d
                    ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200 font-bold'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
                title={`開始遅延を ${d}ms に設定`}
              >
                {d}ms
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 通常CSS・0%キーフレーム・100%キーフレームの3状態比較案内 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
        <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-300 font-mono">1. 通常CSS（外側指定）</span>
            <span className="text-[9px] text-slate-500 font-mono">Base Style</span>
          </div>
          <p className="text-slate-400 text-[10px] leading-tight">
            opacity: 1 / transform: none。<code>none</code> 終了後はここへ復帰します。
          </p>
        </div>

        <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-bold text-indigo-300 font-mono">2. 0% キーフレーム</span>
            <span className="text-[9px] text-indigo-400 font-mono">Start Side (Normal)</span>
          </div>
          <p className="text-slate-400 text-[10px] leading-tight">
            opacity: {playbackConfig.initialOpacity} / 移動・縮小状態。<code>backwards</code> で遅延中に適用。
          </p>
        </div>

        <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-300 font-mono">3. 100% キーフレーム</span>
            <span className="text-[9px] text-emerald-400 font-mono">End Side (Normal)</span>
          </div>
          <p className="text-slate-400 text-[10px] leading-tight">
            opacity: 1 / 定位置（完了形）。<code>forwards</code> で終了後に保持されます。
          </p>
        </div>
      </div>

      {/* 現在の組み合わせ説明カード */}
      <div className="p-3 rounded-lg bg-[#0a0f1c] border border-indigo-500/20 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>現在の設定の組み合わせと動作結果</span>
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            {config.iterationCount} × {config.direction} × {config.fillMode}
          </span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed font-medium">
          {combinationDescription}
        </p>
      </div>

      {/* 注意・ガイダンス通知リスト */}
      {notices.length > 0 && (
        <div className="space-y-2">
          {notices.map((n) => (
            <div
              key={n.id}
              className="p-2.5 rounded-lg bg-indigo-950/40 border border-indigo-500/30 text-xs text-indigo-200 flex items-start gap-2 animate-fadeIn"
            >
              <Info className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-indigo-300 block mb-0.5">{n.title}</strong>
                <p className="text-[11px] text-slate-300 leading-relaxed">{n.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
