import React, { useState, useEffect } from 'react';
import {
  MotionConfig,
  MotionPresetId,
  ExitPresetId,
  TimingFunction,
  ThemeType,
  AccentColor,
  ShadowIntensity,
} from '../../types';
import { MOTION_PRESETS } from '../../data/motionPresets';
import {
  Sparkles,
  Zap,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Cpu,
  RefreshCw,
  ShieldCheck,
  Check,
  FileCode2,
} from 'lucide-react';

interface AiMotionAssistantProps {
  currentConfig: MotionConfig;
  onApplyGeneratedConfig: (newConfig: MotionConfig) => void;
}

interface AuditResult {
  score: number;
  verdict: string;
  highlights: string[];
  recommendations: string[];
  reducedMotionAdvice?: string;
}

function clamp(val: number, min: number, max: number): number {
  if (isNaN(val)) return min;
  return Math.min(Math.max(val, min), max);
}

export const AiMotionAssistant: React.FC<AiMotionAssistantProps> = ({
  currentConfig,
  onApplyGeneratedConfig,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [activeModel, setActiveModel] = useState<string>('gemini-3.1-flash-lite');

  // ヘルスチェックからモデル情報を確認
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.model) setActiveModel(data.model);
      })
      .catch(() => {});
  }, []);

  const samplePrompts = [
    'ふんわり浮き上がり、3秒後に優しく消える日常トースト通知',
    'システムエラーを直感的に伝える激しい振動アラート（警告アンバー）',
    '決済完了を祝福する弾むようなスナップポップイン（エメラルド）',
    '洗練されたApple風の滑らかな右スライドイン＆スライドアウト',
  ];

  // AI 生成結果のバリデーションと一括適用（競合防止）
  const handleGenerate = async (targetPrompt?: string) => {
    const textToSubmit = targetPrompt || prompt;
    if (!textToSubmit.trim()) return;

    setIsGenerating(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await fetch('/api/ai/generate-motion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSubmit,
          currentPreset: currentConfig.preset,
        }),
      });

      const json = await response.json();
      if (!response.ok || !json.success) {
        throw new Error(json.error || 'AIモーション生成に失敗しました。');
      }

      const raw = json.data || {};

      // 1. プリセットの検証とフォールバック
      const validPresets: MotionPresetId[] = ['fadeUp', 'popIn', 'slideIn', 'gentleShake'];
      const targetPreset: MotionPresetId = validPresets.includes(raw.preset)
        ? raw.preset
        : currentConfig.preset;

      const baseDefault = MOTION_PRESETS[targetPreset].defaultConfig;

      // 2. タイミング関数の検証
      const validTimings: TimingFunction[] = ['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear'];
      const targetTiming: TimingFunction = validTimings.includes(raw.timingFunction)
        ? raw.timingFunction
        : baseDefault.timingFunction;

      // 3. 退出プリセットの検証
      const validExits: ExitPresetId[] = ['fadeOut', 'slideOutRight', 'fadeDown', 'scaleDown'];
      const targetExit: ExitPresetId = validExits.includes(raw.exitPreset)
        ? raw.exitPreset
        : baseDefault.exitPreset;

      // 4. テーマ・アクセント・シャドウの検証
      const validThemes: ThemeType[] = ['slate', 'light', 'midnight', 'emerald', 'indigo'];
      const targetTheme: ThemeType = validThemes.includes(raw.theme)
        ? raw.theme
        : currentConfig.theme;

      const validAccents: AccentColor[] = ['indigo', 'emerald', 'blue', 'amber', 'rose', 'violet'];
      const targetAccent: AccentColor = validAccents.includes(raw.accentColor)
        ? raw.accentColor
        : baseDefault.accentColor;

      const validShadows: ShadowIntensity[] = ['none', 'subtle', 'medium', 'strong', 'glow'];
      const targetShadow: ShadowIntensity = validShadows.includes(raw.shadowIntensity)
        ? raw.shadowIntensity
        : baseDefault.shadowIntensity;

      // 5. 数値のクランプと安全なマージ
      const mergedConfig: MotionConfig = {
        ...baseDefault,
        preset: targetPreset,
        duration: raw.duration !== undefined ? clamp(Number(raw.duration), 100, 1200) : baseDefault.duration,
        delay: raw.delay !== undefined ? clamp(Number(raw.delay), 0, 800) : baseDefault.delay,
        timingFunction: targetTiming,
        iterationCount: '1',
        direction: 'normal',
        fillMode: 'forwards',
        translateY: raw.translateY !== undefined ? clamp(Number(raw.translateY), 4, 60) : baseDefault.translateY,
        initialScale: raw.initialScale !== undefined ? clamp(Number(raw.initialScale), 0.6, 1.4) : baseDefault.initialScale,
        translateX: raw.translateX !== undefined ? clamp(Number(raw.translateX), 8, 100) : baseDefault.translateX,
        shakeDistance: raw.shakeDistance !== undefined ? clamp(Number(raw.shakeDistance), 2, 16) : baseDefault.shakeDistance,
        shakeRotate: raw.shakeRotate !== undefined ? clamp(Number(raw.shakeRotate), 0.5, 5) : baseDefault.shakeRotate,
        initialOpacity: raw.initialOpacity !== undefined ? clamp(Number(raw.initialOpacity), 0, 1) : 0,
        holdDuration: raw.holdDuration !== undefined ? clamp(Number(raw.holdDuration), 0, 8000) : 3000,
        exitPreset: targetExit,
        exitDuration: raw.exitDuration !== undefined ? clamp(Number(raw.exitDuration), 100, 600) : baseDefault.exitDuration,
        exitTimingFunction: 'ease-in',
        theme: targetTheme,
        accentColor: targetAccent,
        borderRadius: raw.borderRadius !== undefined ? clamp(Number(raw.borderRadius), 0, 24) : baseDefault.borderRadius,
        shadowIntensity: targetShadow,
        borderWidth: 1,
        backdropBlur: raw.backdropBlur !== undefined ? clamp(Number(raw.backdropBlur), 0, 16) : baseDefault.backdropBlur,
      };

      // 1回でアトミックに適用（状態競合を完全防止）
      onApplyGeneratedConfig(mergedConfig);

      setSuccessMessage(
        `【${raw.title || '生成完了'}】${raw.explanation || 'パラメータとライフサイクル設定を適用しました。'}`
      );
      if (targetPrompt) {
        setPrompt(targetPrompt);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || '通信エラーが発生しました。');
    } finally {
      setIsGenerating(false);
    }
  };

  // 現在の設定の診断
  const handleAudit = async () => {
    setIsAuditing(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/ai/audit-motion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: currentConfig }),
      });

      const json = await response.json();
      if (!response.ok || !json.success) {
        throw new Error(json.error || '診断に失敗しました。');
      }
      setAuditResult(json.data);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || '診断中にエラーが発生しました。');
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div className="space-y-4" id="ai-motion-assistant">
      {/* モデルバッジ */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-slate-900 border border-indigo-500/30 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
            <Cpu className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-white">Gemini Flash Lite</span>
              <span className="font-mono text-[10px] text-purple-300">({activeModel})</span>
            </div>
            <p className="text-[10px] text-slate-400">高速・高精度なCSSモーション自動生成＆UX診断</p>
          </div>
        </div>

        <button
          type="button"
          id="ai-audit-btn"
          onClick={handleAudit}
          disabled={isAuditing}
          className="px-2.5 py-1.5 bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 border border-purple-500/40 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {isAuditing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5" />
          )}
          <span>{isAuditing ? '診断中...' : '現在の設定を診断'}</span>
        </button>
      </div>

      {/* エラー表示 */}
      {errorMessage && (
        <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/50 text-xs text-rose-200 flex items-start gap-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">エラー：</span>
            <span className="ml-1">{errorMessage}</span>
          </div>
        </div>
      )}

      {/* 成功表示 */}
      {successMessage && (
        <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-xs text-emerald-200 flex items-start gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">適用完了：</span>
            <span className="ml-1 leading-relaxed">{successMessage}</span>
          </div>
        </div>
      )}

      {/* 診断結果表示 */}
      {auditResult && (
        <div className="p-4 rounded-xl bg-slate-900/90 border border-purple-500/40 space-y-3 animate-fadeIn shadow-lg">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-purple-300">UX & パフォーマンス診断結果</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400">Score:</span>
              <span className="text-sm font-bold font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                {auditResult.score}/100
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-200 font-medium leading-relaxed">
            {auditResult.verdict}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-800/60 border border-emerald-500/20 space-y-1">
              <span className="text-[10px] font-bold text-emerald-400 uppercase font-mono block">
                ✨ 優れたポイント
              </span>
              <ul className="space-y-1 text-slate-300 text-[11px]">
                {auditResult.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-400">•</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-800/60 border border-amber-500/20 space-y-1">
              <span className="text-[10px] font-bold text-amber-400 uppercase font-mono block">
                💡 改善のヒント
              </span>
              <ul className="space-y-1 text-slate-300 text-[11px]">
                {auditResult.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-amber-400">•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 自然言語プロンプト入力エリア */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
          <span>自然言語でモーションを生成</span>
          <span className="text-[10px] text-slate-400">出現・維持・退出を一括設計</span>
        </label>

        <div className="relative">
          <textarea
            id="ai-prompt-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="例: 「穏やかに下から浮き上がり、3秒後に自然に消える日常通知を作って」"
            className="w-full h-20 p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none font-sans"
            disabled={isGenerating}
          />

          <button
            type="button"
            id="submit-ai-prompt-btn"
            onClick={() => handleGenerate()}
            disabled={isGenerating || !prompt.trim()}
            className="absolute bottom-2.5 right-2.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 shadow-md shadow-purple-600/30 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>生成中...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3" />
                <span>AI生成</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* サンプルプロンプト一覧 */}
      <div className="space-y-1.5">
        <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">
          ワンクリック試行プロンプト：
        </span>
        <div className="flex flex-wrap gap-1.5">
          {samplePrompts.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleGenerate(s)}
              disabled={isGenerating}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-purple-950/60 hover:text-purple-200 hover:border-purple-500/40 border border-slate-700/60 text-slate-300 transition-all text-left cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
