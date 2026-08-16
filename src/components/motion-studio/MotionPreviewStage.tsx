import React, { useState } from 'react';
import { MotionConfig, MotionPresetDetail } from '../../types';
import { generateKeyframesCss, getShadowCssValue } from '../../utils/motionCssGenerator';
import {
  Play,
  RotateCcw,
  X,
  CheckCircle,
  AlertCircle,
  Bell,
  Sparkles,
  Info,
  ShieldCheck,
  Save,
  ShoppingCart,
  Send,
  Trash2,
  RefreshCw,
  Zap,
  Check,
  Undo2,
  ExternalLink,
} from 'lucide-react';

interface MotionPreviewStageProps {
  config: MotionConfig;
  currentPreset: MotionPresetDetail;
  isVisible: boolean;
  onClose: () => void;
  onReplay: () => void;
  onReset: () => void;
  animationKey: number;
  reducedMotion: boolean;
}

interface NotificationState {
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error' | 'cart';
  actionLabel?: string;
}

export const MotionPreviewStage: React.FC<MotionPreviewStageProps> = ({
  config,
  currentPreset,
  isVisible,
  onClose,
  onReplay,
  onReset,
  animationKey,
  reducedMotion,
}) => {
  // カスタム通知内容の状態
  const [notification, setNotification] = useState<NotificationState>({
    title: '保存が完了しました',
    message: '変更内容を安全にクラウドへ保存しました。',
    type: 'success',
    actionLabel: '元に戻す',
  });

  const [activeFeedback, setActiveFeedback] = useState<string | null>(null);
  const [localKey, setLocalKey] = useState<number>(0);

  // 動的キーフレーム CSS 生成
  const dynamicKeyframes = generateKeyframesCss(config);

  // 通知を特定のタイプでトリガー
  const triggerNotification = (
    type: 'success' | 'info' | 'warning' | 'error' | 'cart',
    title: string,
    message: string,
    actionLabel?: string
  ) => {
    setNotification({ type, title, message, actionLabel });
    setLocalKey((prev) => prev + 1);
    onReplay();
    setActiveFeedback(`「${title}」を発火しました`);
    setTimeout(() => setActiveFeedback(null), 2500);
  };

  // 通知カード内の「元に戻す」やアクションボタン押下時
  const handleCardAction = () => {
    setActiveFeedback(`「${notification.actionLabel || 'アクション'}」を実行しました`);
    setTimeout(() => setActiveFeedback(null), 2500);
    onClose();
  };

  // アクセントカラー＆通知タイプに応じたアイコンとカラースタイル
  const getNotificationIconDetails = () => {
    switch (notification.type) {
      case 'warning':
        return {
          icon: AlertCircle,
          iconColor: 'text-amber-400',
          iconBg: 'bg-amber-500/20 ring-amber-500/30',
        };
      case 'error':
        return {
          icon: AlertCircle,
          iconColor: 'text-rose-400',
          iconBg: 'bg-rose-500/20 ring-rose-500/30',
        };
      case 'cart':
        return {
          icon: ShoppingCart,
          iconColor: 'text-sky-400',
          iconBg: 'bg-sky-500/20 ring-sky-500/30',
        };
      case 'info':
        return {
          icon: Bell,
          iconColor: 'text-indigo-400',
          iconBg: 'bg-indigo-500/20 ring-indigo-500/30',
        };
      case 'success':
      default:
        return {
          icon: CheckCircle,
          iconColor: 'text-emerald-400',
          iconBg: 'bg-emerald-500/20 ring-emerald-500/30',
        };
    }
  };

  const { icon: AccentIcon, iconColor, iconBg } = getNotificationIconDetails();

  // テーマに応じた背景設定
  const getThemeBackgroundStyle = () => {
    switch (config.theme) {
      case 'light':
        return {
          backgroundColor: 'rgba(248, 250, 252, 0.94)',
          color: '#0f172a',
          borderColor: 'rgba(203, 213, 225, 0.9)',
          titleColor: 'text-slate-900',
          bodyColor: 'text-slate-600',
          cardInnerBg: 'bg-slate-100/80',
        };
      case 'midnight':
        return {
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          color: '#f8fafc',
          borderColor: 'rgba(51, 65, 85, 0.8)',
          titleColor: 'text-white',
          bodyColor: 'text-slate-300',
          cardInnerBg: 'bg-slate-800/40',
        };
      case 'emerald':
        return {
          backgroundColor: 'rgba(6, 44, 33, 0.92)',
          color: '#f8fafc',
          borderColor: 'rgba(16, 185, 129, 0.35)',
          titleColor: 'text-emerald-100',
          bodyColor: 'text-emerald-200/80',
          cardInnerBg: 'bg-emerald-950/40',
        };
      case 'indigo':
        return {
          backgroundColor: 'rgba(30, 27, 75, 0.92)',
          color: '#f8fafc',
          borderColor: 'rgba(99, 102, 241, 0.4)',
          titleColor: 'text-indigo-100',
          bodyColor: 'text-indigo-200/80',
          cardInnerBg: 'bg-indigo-950/40',
        };
      case 'slate':
      default:
        return {
          backgroundColor: 'rgba(30, 41, 59, 0.9)',
          color: '#f8fafc',
          borderColor: 'rgba(255, 255, 255, 0.14)',
          titleColor: 'text-white',
          bodyColor: 'text-slate-300',
          cardInnerBg: 'bg-slate-800/40',
        };
    }
  };

  const themeStyle = getThemeBackgroundStyle();
  const shadowCss = getShadowCssValue(config.shadowIntensity);

  // animation-name の決定
  const animationName =
    config.preset === 'fadeUp'
      ? 'notifyFadeUp'
      : config.preset === 'popIn'
      ? 'notifyPopIn'
      : config.preset === 'slideIn'
      ? 'notifySlideIn'
      : 'notifyGentleShake';

  // インライン CSS アニメーション定義
  const animationStyleString = reducedMotion
    ? 'none'
    : `${animationName} ${config.duration}ms ${config.timingFunction} ${config.delay}ms ${config.iterationCount} ${config.direction} ${config.fillMode}`;

  return (
    <div className="space-y-4" id="live-preview-area">
      {/* 動的 Keyframes を挿入 */}
      <style>{dynamicKeyframes}</style>

      {/* プレビューステージ（アプリ画面風 Sleek Stage） */}
      <div className="bg-[#1e293b] rounded-2xl border border-slate-700/50 relative overflow-hidden flex flex-col shadow-2xl">
        {/* 背景ドットマトリクスグラフィック */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#6366f1 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* アプリ画面の疑似ヘッダーバー */}
        <div className="flex-none p-3.5 sm:p-4 border-b border-slate-700/50 flex justify-between items-center bg-[#1e293b]/70 backdrop-blur-sm z-30">
          <div className="flex gap-2 items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="ml-2 text-[11px] font-mono text-slate-400 font-medium">
              PREVIEW_STAGE.app
            </span>
          </div>

          {/* プレビュー操作コントロール */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="replay-animation-btn"
              onClick={() => {
                setLocalKey((prev) => prev + 1);
                onReplay();
              }}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-all shadow-md shadow-indigo-600/30 flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 active:scale-95 cursor-pointer"
              title="アニメーションを最初から再生"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>再生テスト</span>
            </button>

            <button
              type="button"
              id="reset-preset-btn"
              onClick={onReset}
              className="px-2.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-slate-400 cursor-pointer"
              title="推奨される初期設定へ戻す"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">リセット</span>
            </button>
          </div>
        </div>

        {/* アプリ画面のメインコンテンツ（インタラクティブ操作可能な模擬アプリ） */}
        <div className="relative min-h-[380px] p-5 sm:p-6 flex flex-col justify-between select-none">
          {/* インタラクティブ・ダッシュボード要素 */}
          <div className="space-y-4">
            {/* 疑似アプリ内ツールバー＆アクションボタン */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">アプリ内トリガー:</span>
                <span className="text-[11px] text-slate-400">
                  下のボタンを押して通知モーションをテスト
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
                      '保存が完了しました',
                      '変更内容をクラウドへ正常に保存しました。',
                      '元に戻す'
                    )
                  }
                  className="px-2.5 py-1 rounded-md bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-medium flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                >
                  <Save className="w-3 h-3 text-emerald-400" />
                  <span>保存</span>
                </button>

                <button
                  type="button"
                  id="preview-trigger-cart-btn"
                  onClick={() =>
                    triggerNotification(
                      'cart',
                      'カートに追加しました',
                      'アイテム「CSS Motion Pro」がカートに入りました。',
                      'カートを見る'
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
                  <span>警告</span>
                </button>

                <button
                  type="button"
                  id="preview-trigger-msg-btn"
                  onClick={() =>
                    triggerNotification(
                      'info',
                      '新着メッセージ',
                      'チームメンバーからレビュー依頼が届きました。',
                      '確認する'
                    )
                  }
                  className="px-2.5 py-1 rounded-md bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 text-xs font-medium flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                >
                  <Bell className="w-3 h-3 text-indigo-400" />
                  <span>新着</span>
                </button>
              </div>
            </div>

            {/* 模擬アプリのコンテンツカード群 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 bg-slate-800/50 rounded-xl border border-slate-700/40 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>タスク進捗</span>
                  <span className="font-mono text-emerald-400 font-bold">85%</span>
                </div>
                <div className="w-full bg-slate-700/60 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[85%]" />
                </div>
                <button
                  type="button"
                  id="preview-task-complete-btn"
                  onClick={() =>
                    triggerNotification(
                      'success',
                      'タスクを完了しました',
                      '「アニメーション設計」のステータスを更新しました。',
                      '元に戻す'
                    )
                  }
                  className="w-full mt-1 py-1 text-[11px] bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded transition-colors cursor-pointer text-center font-medium"
                >
                  タスクを完了する
                </button>
              </div>

              <div className="p-3.5 bg-slate-800/50 rounded-xl border border-slate-700/40 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>ファイル同期</span>
                  <span className="font-mono text-indigo-400 font-bold">Active</span>
                </div>
                <p className="text-[11px] text-slate-400">最終同期: たった今</p>
                <button
                  type="button"
                  id="preview-sync-btn"
                  onClick={() =>
                    triggerNotification(
                      'info',
                      '手動同期を実行しました',
                      'すべてのローカルファイルを最新に更新しました。'
                    )
                  }
                  className="w-full mt-1 py-1 text-[11px] bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded transition-colors cursor-pointer text-center font-medium"
                >
                  今すぐ同期
                </button>
              </div>

              <div className="p-3.5 bg-slate-800/50 rounded-xl border border-slate-700/40 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>セキュリティ</span>
                  <span className="font-mono text-emerald-400 font-bold">良好</span>
                </div>
                <p className="text-[11px] text-slate-400">保護状態: 有効</p>
                <button
                  type="button"
                  id="preview-scan-btn"
                  onClick={() =>
                    triggerNotification(
                      'warning',
                      'セキュリティスキャン完了',
                      '脅威は検出されませんでした。'
                    )
                  }
                  className="w-full mt-1 py-1 text-[11px] bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded transition-colors cursor-pointer text-center font-medium"
                >
                  スキャン実行
                </button>
              </div>
            </div>

            {/* フィードバックトースト通知（ボタン押下時の即時フィードバック） */}
            {activeFeedback && (
              <div className="p-2 rounded-lg bg-indigo-950/80 border border-indigo-500/40 text-xs text-indigo-200 flex items-center gap-2 animate-fadeIn">
                <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>{activeFeedback}</span>
              </div>
            )}
          </div>

          {/* 右上付近に現れる通知カード（ライブステージの主役） */}
          <div className="absolute top-20 right-5 z-20 max-w-[calc(100%-2.5rem)] sm:max-w-sm w-full">
            {isVisible ? (
              <div
                key={`${animationKey}-${localKey}`}
                id="live-notification-card"
                className="relative transition-shadow duration-200"
                style={{
                  animation: animationStyleString,
                  borderRadius: `${config.borderRadius}px`,
                  backgroundColor: themeStyle.backgroundColor,
                  color: themeStyle.color,
                  borderWidth: `${config.borderWidth}px`,
                  borderColor: themeStyle.borderColor,
                  boxShadow: shadowCss,
                  backdropFilter: `blur(${config.backdropBlur}px)`,
                  WebkitBackdropFilter: `blur(${config.backdropBlur}px)`,
                  willChange: 'transform, opacity',
                }}
              >
                <div className="p-4 flex items-start gap-3.5">
                  {/* アイコン */}
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center flex-none ring-1 ${iconBg}`}
                  >
                    <AccentIcon className={`w-5 h-5 ${iconColor}`} />
                  </div>

                  {/* 通知メッセージ本文 */}
                  <div className="flex-1 min-w-0 pr-1">
                    <h4 className={`text-xs sm:text-sm font-bold leading-tight ${themeStyle.titleColor}`}>
                      {notification.title}
                    </h4>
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
                          className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold transition-all shadow-sm cursor-pointer flex items-center gap-1"
                        >
                          <Undo2 className="w-3 h-3" />
                          <span>{notification.actionLabel}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 閉じるボタン */}
                  <button
                    type="button"
                    id="close-notification-card-btn"
                    onClick={onClose}
                    aria-label="通知を閉じる"
                    className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-700/40 transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-400 flex-shrink-0 cursor-pointer"
                    title="通知を閉じる"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* タイムライン目安ライン */}
                <div
                  className="h-0.5 bg-indigo-500/40 rounded-b-full overflow-hidden"
                  title={`表示時間: ${config.duration}ms`}
                >
                  <div
                    className="h-full bg-indigo-400"
                    style={{
                      width: '100%',
                      animation: `shrinkWidth ${config.duration}ms linear 1 forwards`,
                    }}
                  />
                </div>
              </div>
            ) : (
              <div
                id="notification-dismissed-hint"
                className="border border-dashed border-slate-700/80 rounded-xl p-4 text-center bg-slate-900/80 backdrop-blur-sm"
              >
                <p className="text-xs text-slate-400 mb-2">通知は閉じられました</p>
                <button
                  type="button"
                  id="restore-notification-btn"
                  onClick={() => {
                    setLocalKey((prev) => prev + 1);
                    onReplay();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>「再生テスト」で再表示する</span>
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
                急激な移動や揺れを停止し、アクセシビリティに配慮した静止表示になります。
              </span>
            </div>
          )}
        </div>

        {/* 画面下部：判断基準ポイントバー */}
        <div className="flex-none p-3.5 bg-slate-900/60 border-t border-slate-700/50 z-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] text-slate-400">
            <div>
              <span className="text-indigo-400 font-bold font-mono mr-1">01</span>
              可読性最優先
            </div>
            <div>
              <span className="text-indigo-400 font-bold font-mono mr-1">02</span>
              通常は短く静かに
            </div>
            <div>
              <span className="text-indigo-400 font-bold font-mono mr-1">03</span>
              警告は揺れで視線集中
            </div>
            <div>
              <span className="text-indigo-400 font-bold font-mono mr-1">04</span>
              GPU最適化
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
