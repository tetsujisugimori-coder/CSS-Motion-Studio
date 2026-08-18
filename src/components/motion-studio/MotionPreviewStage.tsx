import React, { useState, useEffect, useRef } from 'react';
import { MotionConfig, MotionPresetDetail, AccentColor } from '../../types';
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
  Clock,
  ArrowRight,
  ShieldAlert,
  LogOut,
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

  // ライフサイクルの状態更新ヘルパー（常に ref と state を同期）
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

  // フィードバックメッセージ表示ヘルパー（重複を防止し自動消去）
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

  // 退出アニメーションの発火（常に最新の lifecycleRef を参照）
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

    const exitDuration = reducedMotion ? 80 : config.exitDuration;

    exitTimerRef.current = setTimeout(() => {
      updateLifecycle('dismissed');
      exitTimerRef.current = null;
    }, exitDuration);
  };

  // ライフサイクルサイクルの開始（出現 → 維持 → 退出）
  const startLifecycle = () => {
    clearAllLifecycleTimers();
    updateLifecycle('entering');

    if (reducedMotion) {
      // Reduced Motion の場合は即座または最短時間で Hold へ
      enterTimerRef.current = setTimeout(() => {
        updateLifecycle('holding');
        enterTimerRef.current = null;
        if (config.holdDuration > 0) {
          holdTimerRef.current = setTimeout(() => {
            triggerExit();
            holdTimerRef.current = null;
          }, config.holdDuration);
        }
      }, 100);
      return;
    }

    // infinite（無限ループ）の場合は出現が永遠に繰り返されるため、自動で Hold / Exit に遷移しない
    if (config.iterationCount === 'infinite') {
      return;
    }

    const repeatCount = parseInt(config.iterationCount, 10) || 1;
    const enterTotalTime = config.delay + config.duration * repeatCount;

    // 出現アニメーション完了後に Hold 状態へ移行
    enterTimerRef.current = setTimeout(() => {
      updateLifecycle('holding');
      enterTimerRef.current = null;

      // holdDuration が 0 より大きい場合、維持時間完了後に Exit アニメーションへ移行
      if (config.holdDuration > 0) {
        holdTimerRef.current = setTimeout(() => {
          triggerExit();
          holdTimerRef.current = null;
        }, config.holdDuration);
      }
    }, enterTotalTime);
  };

  // Phase 3 の「退出をテスト」要求を監視
  useEffect(() => {
    if (exitPreviewRequestKey > 0 && exitPreviewRequestKey !== prevExitPreviewKeyRef.current) {
      prevExitPreviewKeyRef.current = exitPreviewRequestKey;
      clearAllLifecycleTimers();

      // 通知を表示（holding）にしてから、250ms後に退出アニメーションを実行
      updateLifecycle('holding');
      showFeedback(`退出スタイル「${config.exitPreset}」(${config.exitDuration}ms) をテスト中...`);

      exitTestTimerRef.current = setTimeout(() => {
        updateLifecycle('exiting');
        const exitDuration = reducedMotion ? 80 : config.exitDuration;
        exitTimerRef.current = setTimeout(() => {
          updateLifecycle('dismissed');
          exitTimerRef.current = null;
        }, exitDuration);
        exitTestTimerRef.current = null;
      }, 250);
    }
  }, [exitPreviewRequestKey, config.exitPreset, config.exitDuration, reducedMotion]);

  // 設定変更または手動リプレイ時のトリガー
  useEffect(() => {
    startLifecycle();
    return () => clearAllLifecycleTimers();
  }, [
    cycleKey,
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
    config.holdDuration,
    config.exitPreset,
    config.exitDuration,
    config.exitTimingFunction,
    config.accentColor,
    config.theme,
    reducedMotion,
  ]);

  // 手動リプレイ
  const handleReplayClick = () => {
    setCycleKey((prev) => prev + 1);
    onReplay();
    showFeedback('最初から再生テストを開始しました（出現 → 維持 → 退出）');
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
    showFeedback(`通知「${title}」を発火しました`);
  };

  // カード内アクションボタン押下
  const handleCardAction = () => {
    showFeedback(`「${notification.actionLabel || 'アクション'}」を実行しました`);
    triggerExit();
  };

  // アクセントカラーの定義取得
  const accentDef = ACCENT_COLOR_DEFINITIONS[config.accentColor] || ACCENT_COLOR_DEFINITIONS.indigo;

  // テーマスタイル
  const getThemeStyle = () => {
    switch (config.theme) {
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

  const themeStyle = getThemeStyle();
  const shadowValue = getShadowCssValue(config.shadowIntensity);
  const dynamicKeyframes = generateAllKeyframesCss(config);

  const enterKeyframeName = getEnterKeyframeName(config.preset);
  const exitKeyframeName = getExitKeyframeName(config.exitPreset);

  // アニメーションスタイルの計算
  let cardAnimationStyle: React.CSSProperties = {};
  if (reducedMotion) {
    if (lifecycle === 'entering') {
      cardAnimationStyle = { animation: 'notifyEnterFadeUp 80ms ease-out 1 forwards' };
    } else if (lifecycle === 'exiting') {
      cardAnimationStyle = { animation: 'notifyExitFadeOut 80ms ease-in 1 forwards' };
    }
  } else {
    if (lifecycle === 'entering') {
      cardAnimationStyle = {
        animation: `${enterKeyframeName} ${config.duration}ms ${config.timingFunction} ${config.delay}ms ${config.iterationCount} ${config.direction} ${config.fillMode}`,
      };
    } else if (lifecycle === 'exiting') {
      cardAnimationStyle = {
        animation: `${exitKeyframeName} ${config.exitDuration}ms ${config.exitTimingFunction} 0ms 1 normal forwards`,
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
      {/* 動的 Keyframes を挿入 */}
      <style>{dynamicKeyframes}</style>

      {/* プレビューステージ */}
      <div className="bg-[#182234] rounded-2xl border border-slate-700/60 relative overflow-hidden flex flex-col shadow-2xl">
        {/* 背景ドットマトリクスグラフィック */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(${accentDef.hex} 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        {/* 疑似ブラウザヘッダーバー */}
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
              title="出現 → 維持 → 退出 の一連のライフサイクルを最初から再生"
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

        {/* ライフサイクル進捗バー（学習者向けインジケーター） */}
        <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-2 flex items-center justify-between text-xs z-20">
          <div className="flex items-center gap-2 sm:gap-3 font-mono text-[11px] flex-wrap">
            <span className="text-slate-400">現在フェーズ:</span>
            <span
              className={`px-2 py-0.5 rounded font-bold uppercase transition-all ${
                lifecycle === 'entering'
                  ? 'bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/40'
                  : 'text-slate-500'
              }`}
            >
              1. Enter (
              {config.iterationCount === 'infinite'
                ? '⚠️ infinite: 無限再生中'
                : `${config.duration * (parseInt(config.iterationCount, 10) || 1)}ms`}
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
              2. Hold ({config.holdDuration === 0 ? '手動' : `${config.holdDuration}ms`})
            </span>
            <span className="text-slate-600">→</span>
            <span
              className={`px-2 py-0.5 rounded font-bold uppercase transition-all ${
                lifecycle === 'exiting'
                  ? 'bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40'
                  : 'text-slate-500'
              }`}
            >
              3. Exit ({config.exitDuration}ms)
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: accentDef.hex }}
            />
            <span>Accent: {accentDef.label.split(' ')[0]}</span>
          </div>
        </div>

        {/* メインステージ（通知が表示されるキャンバスエリア） */}
        <div className="relative min-h-[400px] p-5 sm:p-6 flex flex-col justify-between select-none">
          {/* ブラー確認用の背景層 (Backdrop Blur Verification Layer) */}
          <div
            className="absolute top-16 right-4 sm:right-6 w-80 sm:w-96 h-64 pointer-events-none z-0 rounded-2xl overflow-hidden border border-slate-700/40 bg-gradient-to-br from-slate-900/90 via-slate-800/80 to-slate-950/90 p-4"
            aria-hidden="true"
          >
            {/* 鮮やかな幾何学カラーブロック群 */}
            <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-indigo-500/30 blur-sm" />
            <div className="absolute top-20 -left-6 w-28 h-28 rounded-full bg-emerald-500/25 blur-sm" />
            <div className="absolute bottom-2 right-12 w-24 h-24 rounded-full bg-amber-500/20 blur-sm" />

            {/* 高コントラストな幾何学ライン＆チェッカー */}
            <div className="space-y-3 relative z-0">
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-wider">
                  BACKDROP_BLUR_STAGE //
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                  blur({config.backdropBlur}px)
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="h-10 rounded bg-gradient-to-r from-emerald-500 to-teal-400 opacity-80 flex items-center justify-center text-[10px] font-bold text-slate-950">
                  #EMERALD
                </div>
                <div className="h-10 rounded bg-gradient-to-r from-indigo-500 to-blue-500 opacity-80 flex items-center justify-center text-[10px] font-bold text-white">
                  #INDIGO
                </div>
                <div className="h-10 rounded bg-gradient-to-r from-rose-500 to-amber-500 opacity-80 flex items-center justify-center text-[10px] font-bold text-white">
                  #ACCENT
                </div>
              </div>

              {/* 幾何学ストライプ＆テキスト */}
              <div className="p-2 rounded bg-slate-950/60 border border-slate-700/50 space-y-1">
                <p className="text-[11px] font-mono text-emerald-400 font-bold tracking-tight">
                  ▶ CONTRAST_SAMPLE: TEXTURE_LINE_01
                </p>
                <p className="text-[10px] font-mono text-slate-400 leading-snug">
                  カード背後が透けてぼやける効果を確認するためのテスト背景層です。
                </p>
              </div>

              <div className="flex gap-1">
                <div className="flex-1 h-2 rounded-full bg-emerald-500/60" />
                <div className="flex-1 h-2 rounded-full bg-indigo-500/60" />
                <div className="flex-1 h-2 rounded-full bg-amber-500/60" />
                <div className="flex-1 h-2 rounded-full bg-rose-500/60" />
              </div>
            </div>
          </div>

          {/* トリガー操作バー */}
          <div className="space-y-3 z-10">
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

            {/* トースト即時フィードバック */}
            {activeFeedback && (
              <div className="p-2 rounded-lg bg-indigo-950/80 border border-indigo-500/40 text-xs text-indigo-200 flex items-center gap-2 animate-fadeIn shadow-lg">
                <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>{activeFeedback}</span>
              </div>
            )}

            {/* パラメータ変更時のターゲット案内カード */}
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
          </div>

          {/* 右上付近に現れる通知カード本体 */}
          <div className="absolute top-24 right-5 z-20 max-w-[calc(100%-2.5rem)] sm:max-w-sm w-full">
            {lifecycle !== 'dismissed' ? (
              <div
                key={`${cycleKey}-${lifecycle}`}
                id="live-notification-card"
                className="relative transition-shadow duration-200"
                style={{
                  ...cardAnimationStyle,
                  borderRadius: `${config.borderRadius}px`,
                  backgroundColor: themeStyle.backgroundColor,
                  color: themeStyle.textColor,
                  borderWidth: `${config.borderWidth}px`,
                  borderColor: themeStyle.borderColor,
                  borderTop: `2.5px solid ${accentDef.hex}`, // 上部アクセントラインに accentColor を反映
                  boxShadow: shadowValue,
                  backdropFilter: `blur(${config.backdropBlur}px)`,
                  WebkitBackdropFilter: `blur(${config.backdropBlur}px)`,
                  willChange: 'transform, opacity',
                }}
              >
                <div className="p-4 flex items-start gap-3.5">
                  {/* アイコン（accentColor に応じた背景と枠線） */}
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

                    {/* アクションボタン（accentColor を背景に反映） */}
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

                {/* 表示維持時間（Hold Duration）を表すプログレスバー */}
                <div
                  className="h-1 bg-slate-700/40 rounded-b-full overflow-hidden relative"
                  title={
                    config.holdDuration > 0
                      ? `表示維持時間: ${config.holdDuration}ms（完了後に退出）`
                      : '手動で閉じる設定（自動退出なし）'
                  }
                >
                  <div
                    className="h-full transition-all"
                    style={{
                      backgroundColor: accentDef.hex,
                      width: '100%',
                      animation:
                        lifecycle === 'holding' && config.holdDuration > 0 && !reducedMotion
                          ? `notifyProgressBar ${config.holdDuration}ms linear 1 forwards`
                          : config.holdDuration === 0
                          ? '100%'
                          : '100%',
                    }}
                  />
                </div>
              </div>
            ) : (
              <div
                id="notification-dismissed-hint"
                className="border border-dashed border-slate-700/80 rounded-xl p-4 text-center bg-slate-900/80 backdrop-blur-sm space-y-2 animate-fadeIn"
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

          {/* Reduced Motion ガイド表示 */}
          {reducedMotion && (
            <div className="mt-4 bg-amber-950/70 border border-amber-600/60 rounded-lg p-2.5 text-xs text-amber-200 flex items-center gap-2 z-10">
              <Info className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>
                <strong>prefers-reduced-motion が有効です：</strong>
                急激な移動・拡大・揺れを停止し、アクセシビリティに配慮した静止・簡易フェード表示になります。
              </span>
            </div>
          )}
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
