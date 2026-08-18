import React, { useState, useEffect, useRef } from 'react';
import { MotionConfig, MotionPresetDetail } from '../../types';
import {
  generateAllKeyframesCss,
  getEnterKeyframeName,
  getExitKeyframeName,
  getShadowCssValue,
} from '../../utils/motionCssGenerator';
import { ACCENT_COLOR_DEFINITIONS } from '../../data/motionPresets';
import {
  Play,
  RotateCcw,
  X,
  CheckCircle,
  AlertCircle,
  Bell,
  ShoppingCart,
  Save,
  Check,
  Undo2,
  Info,
  ShieldAlert,
  Eye,
} from 'lucide-react';

interface MotionPreviewStageProps {
  config: MotionConfig;
  currentPreset: MotionPresetDetail;
  onReplay: () => void;
  onReset: () => void;
  reducedMotion: boolean;
  activePropertyTip?: { title: string; target: string; tip: string } | null;
  exitPreviewRequestKey?: number;
}

type NotificationType = 'success' | 'info' | 'warning' | 'error' | 'cart';

interface NotificationState {
  title: string;
  message: string;
  type: NotificationType;
  actionLabel?: string;
}

export const MotionPreviewStage: React.FC<MotionPreviewStageProps> = ({
  config,
  currentPreset,
  onReplay,
  onReset,
  reducedMotion,
  activePropertyTip,
  exitPreviewRequestKey = 0,
}) => {
  // ライフサイクル状態: 'entering' | 'holding' | 'exiting' | 'dismissed'
  const [lifecycle, setLifecycle] = useState<'entering' | 'holding' | 'exiting' | 'dismissed'>('entering');
  const lifecycleRef = useRef<'entering' | 'holding' | 'exiting' | 'dismissed'>('entering');
  const [cycleKey, setCycleKey] = useState<number>(0);

  // 実行中の通知アニメーション用設定スナップショット (state + ref で即時同期)
  // 編集中の設定変更によって実行中のアニメーションが意図せず再始動・変化することを防止
  const [snapshotConfig, setSnapshotConfig] = useState<MotionConfig>(config);
  const snapshotConfigRef = useRef<MotionConfig>(config);
  const prevPresetRef = useRef<string>(config.preset);

  // スナップショット更新ヘルパー
  const applySnapshotConfig = (nextConfig: MotionConfig) => {
    snapshotConfigRef.current = nextConfig;
    setSnapshotConfig(nextConfig);
  };

  // 通知内容
  const [notification, setNotification] = useState<NotificationState>({
    title: '変更を保存しました',
    message: '新しいモーション設定がクラウドに反映されました。',
    type: 'success',
    actionLabel: '元に戻す',
  });

  const [activeFeedback, setActiveFeedback] = useState<string | null>(null);

  // タイマー参照の一元管理
  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exitTestTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevExitPreviewKeyRef = useRef<number>(exitPreviewRequestKey);

  // ライフサイクルの状態更新ヘルパー
  const updateLifecycle = (next: 'entering' | 'holding' | 'exiting' | 'dismissed') => {
    lifecycleRef.current = next;
    setLifecycle(next);
  };

  // 全ライフサイクルタイマーのクリアヘルパー
  const clearAllLifecycleTimers = () => {
    if (enterTimerRef.current !== null) {
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (holdTimerRef.current !== null) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (exitTimerRef.current !== null) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (exitTestTimerRef.current !== null) {
      clearTimeout(exitTestTimerRef.current);
      exitTestTimerRef.current = null;
    }
  };

  // フィードバックメッセージ表示ヘルパー
  const showFeedback = (text: string) => {
    if (feedbackTimerRef.current !== null) {
      clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    setActiveFeedback(text);
    feedbackTimerRef.current = setTimeout(() => {
      setActiveFeedback(null);
      feedbackTimerRef.current = null;
    }, 2500);
  };

  // アンマウント時のクリーンアップ
  useEffect(() => {
    return () => {
      clearAllLifecycleTimers();
      if (feedbackTimerRef.current !== null) {
        clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }
    };
  }, []);

  // 退出アニメーションの発火（refから実行中設定の exitDuration を取得）
  const triggerExit = () => {
    if (lifecycleRef.current === 'exiting' || lifecycleRef.current === 'dismissed') {
      return;
    }

    if (enterTimerRef.current !== null) {
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (holdTimerRef.current !== null) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    updateLifecycle('exiting');

    const activeExitDuration = reducedMotion ? 80 : snapshotConfigRef.current.exitDuration;

    exitTimerRef.current = setTimeout(() => {
      updateLifecycle('dismissed');
      exitTimerRef.current = null;
    }, activeExitDuration);
  };

  // ライフサイクルサイクルの開始（スナップショット設定に基づき 出現 → 維持 → 退出）
  const startLifecycleWithConfig = (activeConfig: MotionConfig) => {
    clearAllLifecycleTimers();
    applySnapshotConfig(activeConfig);
    updateLifecycle('entering');

    if (reducedMotion) {
      enterTimerRef.current = setTimeout(() => {
        updateLifecycle('holding');
        enterTimerRef.current = null;
        if (activeConfig.holdDuration > 0) {
          holdTimerRef.current = setTimeout(() => {
            triggerExit();
            holdTimerRef.current = null;
          }, activeConfig.holdDuration);
        }
      }, 100);
      return;
    }

    // infinite（無限ループ）の場合は自動で Hold / Exit に遷移しない
    if (activeConfig.iterationCount === 'infinite') {
      return;
    }

    const repeatCount = parseInt(activeConfig.iterationCount, 10) || 1;
    const enterTotalTime = activeConfig.delay + activeConfig.duration * repeatCount;

    enterTimerRef.current = setTimeout(() => {
      updateLifecycle('holding');
      enterTimerRef.current = null;

      if (activeConfig.holdDuration > 0) {
        holdTimerRef.current = setTimeout(() => {
          triggerExit();
          holdTimerRef.current = null;
        }, activeConfig.holdDuration);
      }
    }, enterTotalTime);
  };

  // Phase 3 の「退出をテスト」要求を監視（stateとrefを同時に同期）
  useEffect(() => {
    if (exitPreviewRequestKey > 0 && exitPreviewRequestKey !== prevExitPreviewKeyRef.current) {
      prevExitPreviewKeyRef.current = exitPreviewRequestKey;
      clearAllLifecycleTimers();

      // 現在の最新 exit 設定を既存スナップショットへマージして state & ref を同期
      const nextSnapshot: MotionConfig = {
        ...snapshotConfigRef.current,
        exitPreset: config.exitPreset,
        exitDuration: config.exitDuration,
        exitTimingFunction: config.exitTimingFunction,
      };
      applySnapshotConfig(nextSnapshot);

      // 通知を表示（holding）にしてから、250ms後に退出アニメーションを実行
      updateLifecycle('holding');
      showFeedback(`退出スタイル「${config.exitPreset}」(${config.exitDuration}ms) をテスト中...`);

      exitTestTimerRef.current = setTimeout(() => {
        updateLifecycle('exiting');
        const exitDuration = reducedMotion ? 80 : nextSnapshot.exitDuration;
        exitTimerRef.current = setTimeout(() => {
          updateLifecycle('dismissed');
          exitTimerRef.current = null;
        }, exitDuration);
        exitTestTimerRef.current = null;
      }, 250);
    }
  }, [exitPreviewRequestKey, config.exitPreset, config.exitDuration, config.exitTimingFunction, reducedMotion]);

  // プリセット切り替え時のみ自動で新しい設定をスナップショットして再始動
  useEffect(() => {
    if (config.preset !== prevPresetRef.current) {
      prevPresetRef.current = config.preset;
      setCycleKey((prev) => prev + 1);
      startLifecycleWithConfig(config);
    }
  }, [config.preset]);

  // 手動リプレイ
  const handleReplayClick = () => {
    setCycleKey((prev) => prev + 1);
    startLifecycleWithConfig(config);
    onReplay();
    showFeedback('最新の設定で再生テストを開始しました（出現 → 維持 → 退出）');
  };

  // 通知トリガー（アプリ内ボタンから）
  const triggerNotification = (
    type: NotificationType,
    title: string,
    message: string,
    actionLabel?: string
  ) => {
    setNotification({ type, title, message, actionLabel });
    setCycleKey((prev) => prev + 1);
    startLifecycleWithConfig(config);
    showFeedback(`通知「${title}」を発火しました`);
  };

  // カード内アクションボタン押下
  const handleCardAction = () => {
    showFeedback(`「${notification.actionLabel || 'アクション'}」を実行しました`);
    triggerExit();
  };

  // 初回マウント時のみ初期再生
  useEffect(() => {
    startLifecycleWithConfig(config);
    return () => clearAllLifecycleTimers();
  }, []);

  // アクセントカラー定義（スナップショットに基づく）
  const accentDef = ACCENT_COLOR_DEFINITIONS[snapshotConfig.accentColor] || ACCENT_COLOR_DEFINITIONS.indigo;
  const currentAccentDef = ACCENT_COLOR_DEFINITIONS[config.accentColor] || ACCENT_COLOR_DEFINITIONS.indigo;

  // テーマスタイル（スナップショットに基づく）
  const getThemeStyle = (themeName: MotionConfig['theme']) => {
    switch (themeName) {
      case 'light':
        return {
          backgroundColor: 'rgba(248, 250, 252, 0.82)',
          textColor: '#0f172a',
          borderColor: 'rgba(203, 213, 225, 0.85)',
          titleColor: 'text-slate-900',
          bodyColor: 'text-slate-700',
          subtleBg: 'rgba(241, 245, 249, 0.85)',
        };
      case 'midnight':
        return {
          backgroundColor: 'rgba(15, 23, 42, 0.78)',
          textColor: '#f8fafc',
          borderColor: 'rgba(51, 65, 85, 0.85)',
          titleColor: 'text-white',
          bodyColor: 'text-slate-300',
          subtleBg: 'rgba(30, 41, 59, 0.6)',
        };
      case 'emerald':
        return {
          backgroundColor: 'rgba(6, 44, 33, 0.78)',
          textColor: '#f8fafc',
          borderColor: 'rgba(16, 185, 129, 0.45)',
          titleColor: 'text-emerald-100',
          bodyColor: 'text-emerald-200/90',
          subtleBg: 'rgba(6, 78, 59, 0.5)',
        };
      case 'indigo':
        return {
          backgroundColor: 'rgba(30, 27, 75, 0.78)',
          textColor: '#f8fafc',
          borderColor: 'rgba(99, 102, 241, 0.5)',
          titleColor: 'text-indigo-100',
          bodyColor: 'text-indigo-200/90',
          subtleBg: 'rgba(49, 46, 129, 0.5)',
        };
      case 'slate':
      default:
        return {
          backgroundColor: 'rgba(30, 41, 59, 0.76)',
          textColor: '#f8fafc',
          borderColor: 'rgba(255, 255, 255, 0.18)',
          titleColor: 'text-white',
          bodyColor: 'text-slate-300',
          subtleBg: 'rgba(15, 23, 42, 0.6)',
        };
    }
  };

  const themeStyle = getThemeStyle(snapshotConfig.theme);
  const shadowValue = getShadowCssValue(snapshotConfig.shadowIntensity);
  
  // 動的 Keyframes は実行中のスナップショット設定から生成（stage 名前空間を使用）
  // これにより、通知実行中に設定を変更しても、キーフレーム定義とアニメーション指定の不整合を防ぐ
  const dynamicKeyframes = generateAllKeyframesCss(snapshotConfig, 'stage');

  const enterKeyframeName = getEnterKeyframeName(snapshotConfig.preset, 'stage');
  const exitKeyframeName = getExitKeyframeName(snapshotConfig.exitPreset, 'stage');

  // メイン通知カードのアニメーションスタイル（スナップショットに基づく）
  let cardAnimationStyle: React.CSSProperties = {};
  if (reducedMotion) {
    if (lifecycle === 'entering') {
      cardAnimationStyle = { animation: 'motionStageReducedEnter 80ms ease-out 1 forwards' };
    } else if (lifecycle === 'exiting') {
      cardAnimationStyle = { animation: 'motionStageReducedExit 80ms ease-in 1 forwards' };
    }
  } else {
    if (lifecycle === 'entering') {
      cardAnimationStyle = {
        animation: `${enterKeyframeName} ${snapshotConfig.duration}ms ${snapshotConfig.timingFunction} ${snapshotConfig.delay}ms ${snapshotConfig.iterationCount} ${snapshotConfig.direction} ${snapshotConfig.fillMode}`,
      };
    } else if (lifecycle === 'exiting') {
      cardAnimationStyle = {
        animation: `${exitKeyframeName} ${snapshotConfig.exitDuration}ms ${snapshotConfig.exitTimingFunction} 0ms 1 normal forwards`,
      };
    }
  }

  // 通知タイプに応じたアイコン
  const getNotificationIcon = () => {
    switch (notification.type) {
      case 'warning':
        return AlertCircle;
      case 'error':
        return ShieldAlert;
      case 'cart':
        return ShoppingCart;
      case 'info':
        return Bell;
      case 'success':
      default:
        return CheckCircle;
    }
  };

  const NotificationIcon = getNotificationIcon();

  return (
    <div className="space-y-4" id="live-preview-area">
      {/* 動的 Keyframes を挿入（スナップショットに基づく定義） */}
      <style>{dynamicKeyframes}</style>

      {/* プレビューステージ全体コンテナ */}
      <div className="bg-[#182234] rounded-2xl border border-slate-700/60 relative overflow-hidden flex flex-col shadow-2xl">
        {/* 背景ドットマトリクスグラフィック */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(${currentAccentDef.hex} 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        {/* 1. 疑似ブラウザヘッダーバー */}
        <div className="flex-none p-3.5 sm:p-4 border-b border-slate-700/60 flex justify-between items-center bg-[#1e293b]/80 backdrop-blur-md z-30">
          <div className="flex gap-2 items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            <span className="ml-2 text-[11px] font-mono text-slate-300 font-medium">
              NOTIFICATION_STAGE.preview
            </span>
          </div>

          {/* プレビュー操作ボタン */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="replay-animation-btn"
              onClick={handleReplayClick}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-all shadow-md shadow-indigo-600/30 flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 active:scale-95 cursor-pointer"
              title="出現 → 維持 → 退出 の一連のライフサイクルを最新設定で最初から再生"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>再生テスト</span>
            </button>

            <button
              type="button"
              id="reset-preset-btn"
              onClick={onReset}
              className="px-2.5 py-1.5 bg-slate-700/80 hover:bg-slate-600 text-white rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-slate-400 cursor-pointer"
              title="初期推奨設定に戻す"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">リセット</span>
            </button>
          </div>
        </div>

        {/* 2. ライフサイクル進捗バー */}
        <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-2 flex items-center justify-between text-xs z-20">
          <div className="flex items-center gap-2 sm:gap-3 font-mono text-[11px] flex-wrap">
            <span className="text-slate-400">実行中フェーズ:</span>
            <span
              className={`px-2 py-0.5 rounded font-bold uppercase transition-all ${
                lifecycle === 'entering'
                  ? 'bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/40'
                  : 'text-slate-500'
              }`}
            >
              1. Enter (
              {snapshotConfig.iterationCount === 'infinite'
                ? '⚠️ infinite'
                : `${snapshotConfig.duration * (parseInt(snapshotConfig.iterationCount, 10) || 1)}ms`}
              )
            </span>
            <span className="text-slate-600">→</span>
            <span
              className={`px-2 py-0.5 rounded font-bold uppercase transition-all ${
                lifecycle === 'holding'
                  ? 'bg-sky-500/20 text-sky-400 ring-1 ring-sky-500/40'
                  : 'text-slate-500'
              }`}
            >
              2. Hold ({snapshotConfig.holdDuration === 0 ? '手動' : `${snapshotConfig.holdDuration}ms`})
            </span>
            <span className="text-slate-600">→</span>
            <span
              className={`px-2 py-0.5 rounded font-bold uppercase transition-all ${
                lifecycle === 'exiting'
                  ? 'bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40'
                  : 'text-slate-500'
              }`}
            >
              3. Exit ({snapshotConfig.exitDuration}ms)
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: currentAccentDef.hex }}
            />
            <span>Accent: {currentAccentDef.label.split(' ')[0]}</span>
          </div>
        </div>

        {/* 3. メインコンテンツエリア */}
        <div className="p-4 sm:p-5 space-y-4 select-none">
          {/* A. 通知アニメーション専用の relative なプレビュー領域 */}
          <div
            id="notification-stage-canvas"
            className="relative min-h-[260px] sm:min-h-[280px] w-full rounded-xl bg-[#0e1626] border border-slate-700/60 overflow-hidden shadow-inner flex flex-col justify-between p-4"
          >
            {/* 文字を含まない純粋な幾何学装飾背景層（backdrop-filter: blur 効果確認用） */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
              {/* カラフルな幾何学グラデーションサークル */}
              <div className="absolute top-2 right-12 w-36 h-36 rounded-full bg-gradient-to-tr from-indigo-500/40 to-purple-500/40 blur-[2px]" />
              <div className="absolute top-20 right-48 w-28 h-28 rounded-full bg-gradient-to-br from-emerald-400/35 to-teal-500/35 blur-[1px]" />
              <div className="absolute bottom-4 right-8 w-44 h-44 rounded-full bg-gradient-to-tl from-rose-500/30 to-amber-500/30 blur-[2px]" />
              <div className="absolute top-10 left-10 w-24 h-24 rounded-full bg-sky-500/20 blur-sm" />

              {/* 背景の幾何学カラーブロック＆チェッカーパターン */}
              <div className="absolute top-5 right-6 w-72 sm:w-88 space-y-2.5 opacity-75">
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-8 rounded bg-gradient-to-r from-emerald-500 to-teal-400" />
                  <div className="h-8 rounded bg-gradient-to-r from-indigo-500 to-blue-500" />
                  <div className="h-8 rounded bg-gradient-to-r from-rose-500 to-amber-500" />
                </div>
                <div className="flex gap-1.5">
                  <div className="flex-1 h-3 rounded-full bg-emerald-400" />
                  <div className="flex-1 h-3 rounded-full bg-indigo-400" />
                  <div className="flex-1 h-3 rounded-full bg-amber-400" />
                  <div className="flex-1 h-3 rounded-full bg-rose-400" />
                  <div className="flex-1 h-3 rounded-full bg-purple-400" />
                </div>
                <div className="grid grid-cols-4 gap-1.5 opacity-60">
                  <div className="h-6 rounded bg-slate-700" />
                  <div className="h-6 rounded bg-indigo-600" />
                  <div className="h-6 rounded bg-emerald-600" />
                  <div className="h-6 rounded bg-amber-600" />
                </div>
              </div>

              {/* グリッドガイド */}
              <div
                className="absolute inset-0 opacity-15"
                style={{
                  backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)`,
                  backgroundSize: '24px 24px',
                }}
              />
            </div>

            {/* ステージ内の透かしバッジ（左上） */}
            <div className="relative z-10 flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-slate-400 px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700/60 backdrop-blur-sm">
                STAGE_VIEWPORT
              </span>
              <span className="text-[10px] font-mono text-slate-400 px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700/60 backdrop-blur-sm">
                blur({snapshotConfig.backdropBlur}px)
              </span>
            </div>

            {/* 専用領域内でのみ絶対配置される通知カード */}
            <div className="absolute left-4 right-4 w-auto sm:left-auto sm:right-5 sm:w-full sm:max-w-sm top-4 z-20 space-y-2">
              {lifecycle !== 'dismissed' ? (
                <div
                  key={cycleKey}
                  id="live-notification-card"
                  className="relative transition-shadow duration-200"
                  style={{
                    ...cardAnimationStyle,
                    borderRadius: `${snapshotConfig.borderRadius}px`,
                    backgroundColor: themeStyle.backgroundColor,
                    color: themeStyle.textColor,
                    borderWidth: `${snapshotConfig.borderWidth}px`,
                    borderColor: themeStyle.borderColor,
                    borderTop: `2.5px solid ${accentDef.hex}`,
                    boxShadow: shadowValue,
                    backdropFilter: `blur(${snapshotConfig.backdropBlur}px)`,
                    WebkitBackdropFilter: `blur(${snapshotConfig.backdropBlur}px)`,
                    willChange: 'transform, opacity',
                  }}
                >
                  <div className="p-4 flex items-start gap-3.5">
                    {/* アイコン */}
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center flex-none ring-1 transition-all"
                      style={{
                        backgroundColor: accentDef.bgSubtle,
                        borderColor: accentDef.borderSubtle,
                        color: accentDef.hex,
                      }}
                    >
                      <NotificationIcon className="w-5 h-5" />
                    </div>

                    {/* 通知本文 */}
                    <div className="flex-1 min-w-0 pr-1">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className={`text-xs sm:text-sm font-bold leading-tight ${themeStyle.titleColor}`}>
                          {notification.title}
                        </h4>
                      </div>

                      <p className={`text-[11px] sm:text-xs mt-1 leading-relaxed ${themeStyle.bodyColor}`}>
                        {notification.message}
                      </p>

                      {/* アクションボタン */}
                      {notification.actionLabel && (
                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            id="notification-card-action-btn"
                            onClick={handleCardAction}
                            style={{
                              backgroundColor: accentDef.hex,
                            }}
                            className="px-2.5 py-1 rounded text-white text-[11px] font-semibold transition-all shadow-sm cursor-pointer flex items-center gap-1 hover:opacity-90 active:scale-95"
                          >
                            <Undo2 className="w-3 h-3" />
                            <span>{notification.actionLabel}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* 閉じるボタン（手動 Exit 発火） */}
                    <button
                      type="button"
                      id="close-notification-card-btn"
                      onClick={triggerExit}
                      aria-label="通知を閉じる"
                      className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-700/40 transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-400 flex-shrink-0 cursor-pointer"
                      title="通知を閉じる（退出アニメーションを実行）"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 表示維持時間（Hold Duration）プログレスバー */}
                  <div
                    className="h-1 bg-slate-700/40 rounded-b-full overflow-hidden relative"
                    title={
                      snapshotConfig.holdDuration > 0
                        ? `表示維持時間: ${snapshotConfig.holdDuration}ms（完了後に退出）`
                        : '手動で閉じる設定（自動退出なし）'
                    }
                  >
                    <div
                      className="h-full transition-all"
                      style={{
                        backgroundColor: accentDef.hex,
                        width: '100%',
                        animation:
                          lifecycle === 'holding' && snapshotConfig.holdDuration > 0 && !reducedMotion
                            ? `motionStageProgressBar ${snapshotConfig.holdDuration}ms linear 1 forwards`
                            : snapshotConfig.holdDuration === 0
                            ? '100%'
                            : '100%',
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div
                  id="notification-dismissed-hint"
                  className="border border-dashed border-slate-700/80 rounded-xl p-4 text-center bg-slate-900/90 backdrop-blur-sm space-y-2 animate-fadeIn"
                >
                  <div className="flex items-center justify-center gap-1.5 text-slate-400 text-xs">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>通知は退出アニメーション完了後に消去されました</span>
                  </div>
                  <button
                    type="button"
                    id="restore-notification-btn"
                    onClick={handleReplayClick}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>もう一度再生する</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* B. 通常のレイアウトに配置する操作パネル＆説明領域（通知に覆われない） */}
          <div className="space-y-3">
            {/* 1. 通知発火テストバー */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">通知発火テスト:</span>
                <span className="text-[11px] text-slate-400">
                  クリックして様々な通知文脈で動きを確認
                </span>
              </div>

              {/* リアルタイム操作ボタン群 */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  id="preview-trigger-save-btn"
                  onClick={() =>
                    triggerNotification(
                      'success',
                      '変更を保存しました',
                      '新しい設定がクラウド上に正常に保存されました。',
                      '元に戻す'
                    )
                  }
                  className="px-2.5 py-1 rounded-md bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-medium flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                >
                  <Save className="w-3 h-3 text-emerald-400" />
                  <span>保存 (Success)</span>
                </button>

                <button
                  type="button"
                  id="preview-trigger-cart-btn"
                  onClick={() =>
                    triggerNotification(
                      'cart',
                      'カートに追加しました',
                      '「CSS Motion Master Class」がカートに入りました。',
                      '購入手続きへ'
                    )
                  }
                  className="px-2.5 py-1 rounded-md bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/40 text-xs font-medium flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                >
                  <ShoppingCart className="w-3 h-3 text-sky-400" />
                  <span>カート追加</span>
                </button>

                <button
                  type="button"
                  id="preview-trigger-alert-btn"
                  onClick={() =>
                    triggerNotification(
                      'warning',
                      '接続が不安定です',
                      'ネットワークを確認して再試行してください。',
                      '再接続'
                    )
                  }
                  className="px-2.5 py-1 rounded-md bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 text-xs font-medium flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                >
                  <AlertCircle className="w-3 h-3 text-amber-400" />
                  <span>警告 (Warning)</span>
                </button>

                <button
                  type="button"
                  id="preview-trigger-msg-btn"
                  onClick={() =>
                    triggerNotification(
                      'info',
                      '新着メッセージ',
                      'デザインチームからアニメーションのレビューが届きました。',
                      '確認する'
                    )
                  }
                  className="px-2.5 py-1 rounded-md bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 text-xs font-medium flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                >
                  <Bell className="w-3 h-3 text-indigo-400" />
                  <span>新着 (Info)</span>
                </button>
              </div>
            </div>

            {/* 2. トースト即時フィードバック */}
            {activeFeedback && (
              <div className="p-2 rounded-lg bg-indigo-950/80 border border-indigo-500/40 text-xs text-indigo-200 flex items-center gap-2 animate-fadeIn shadow-lg">
                <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>{activeFeedback}</span>
              </div>
            )}

            {/* 3. パラメータ変更時のターゲット案内カード */}
            {activePropertyTip && (
              <div className="p-2.5 rounded-lg bg-slate-900/90 border border-indigo-500/30 text-xs text-slate-300 flex items-start gap-2 animate-fadeIn shadow-md">
                <Info className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-indigo-300">{activePropertyTip.title}:</span>
                  <span className="text-slate-200 ml-1 font-medium">{activePropertyTip.target}</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">{activePropertyTip.tip}</p>
                </div>
              </div>
            )}

            {/* 4. Backdrop Blur 効果と通知視認性の説明カード */}
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3 text-xs">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 flex-shrink-0 mt-0.5">
                <Eye className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <span className="font-bold text-slate-200 block">
                  視覚効果テスト（Backdrop Blur ＆ コントラスト）
                </span>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  通知カード背後にある幾何学図形とカラーブロックが、<code>backdrop-filter: blur({snapshotConfig.backdropBlur}px)</code> によってすりガラス状にぼやけます。通知が表示されている間も、本パネルの説明や発火ボタンを自由に確認・操作できます。
                </p>
              </div>
            </div>

            {/* 5. Reduced Motion ガイド表示 */}
            {reducedMotion && (
              <div className="bg-amber-950/70 border border-amber-600/60 rounded-lg p-2.5 text-xs text-amber-200 flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>
                  <strong>prefers-reduced-motion が有効です：</strong>
                  急激な移動・拡大・揺れを停止し、アクセシビリティに配慮した静止・簡易フェード表示になります。
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 画面下部：学習ガイドフッター */}
        <div className="flex-none p-3.5 bg-slate-900/80 border-t border-slate-700/60 z-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] text-slate-400">
            <div>
              <span className="text-indigo-400 font-bold font-mono mr-1">01</span>
              出現: 250〜400ms 推奨
            </div>
            <div>
              <span className="text-indigo-400 font-bold font-mono mr-1">02</span>
              維持: 読了時間を考慮
            </div>
            <div>
              <span className="text-indigo-400 font-bold font-mono mr-1">03</span>
              退出: 出現より少し速く
            </div>
            <div>
              <span className="text-indigo-400 font-bold font-mono mr-1">04</span>
              GPU負荷軽減 (transform/opacity)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
