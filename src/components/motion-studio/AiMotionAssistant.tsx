import React, { useState } from 'react';
import { MotionConfig, MotionPresetId } from '../../types';
import {
  Sparkles,
  Zap,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Cpu,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

interface AiMotionAssistantProps {
  config: MotionConfig;
  onApplyGeneratedConfig: (newConfig: Partial<MotionConfig>) => void;
  onSelectPreset: (presetId: MotionPresetId) => void;
}

interface AuditResult {
  score: number;
  verdict: string;
  highlights: string[];
  recommendations: string[];
  reducedMotionAdvice?: string;
}

export const AiMotionAssistant: React.FC<AiMotionAssistantProps> = ({
  config,
  onApplyGeneratedConfig,
  onSelectPreset,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);

  const samplePrompts = [
    'ふんわり浮き上がり、優しく消える控えめなトースト通知',
    'システムエラーを直感的に伝える激しい振動アラート',
    '決済完了を祝福する弾むようなスナップポップイン',
    '洗練されたApple風の滑らかな右からのスライドアラート',
  ];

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
          currentPreset: config.preset,
        }),
      });

      const json = await response.json();
      if (!response.ok || !json.success) {
        throw new Error(json.error || '生成に失敗しました。');
      }

      const data = json.data;
      if (data.preset && ['fadeUp', 'popIn', 'slideIn', 'gentleShake'].includes(data.preset)) {
        onSelectPreset(data.preset as MotionPresetId);
      }

      // Apply parameters
      onApplyGeneratedConfig({
        ...(data.duration ? { duration: Number(data.duration) } : {}),
        ...(data.delay !== undefined ? { delay: Number(data.delay) } : {}),
        ...(data.timingFunction ? { timingFunction: data.timingFunction } : {}),
        ...(data.translateY !== undefined ? { translateY: Number(data.translateY) } : {}),
        ...(data.translateX !== undefined ? { translateX: Number(data.translateX) } : {}),
        ...(data.initialScale !== undefined ? { initialScale: Number(data.initialScale) } : {}),
        ...(data.shakeDistance !== undefined ? { shakeDistance: Number(data.shakeDistance) } : {}),
        ...(data.shakeRotate !== undefined ? { shakeRotate: Number(data.shakeRotate) } : {}),
        ...(data.initialOpacity !== undefined ? { initialOpacity: Number(data.initialOpacity) } : {}),
        ...(data.theme ? { theme: data.theme } : {}),
        ...(data.accentColor ? { accentColor: data.accentColor } : {}),
        ...(data.borderRadius !== undefined ? { borderRadius: Number(data.borderRadius) } : {}),
        ...(data.shadowIntensity ? { shadowIntensity: data.shadowIntensity } : {}),
        ...(data.backdropBlur !== undefined ? { backdropBlur: Number(data.backdropBlur) } : {}),
      });

      setSuccessMessage(`【${data.title || '生成完了'}】${data.explanation || 'パラメータを適用しました。'}`);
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

  const handleAudit = async () => {
    setIsAuditing(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/ai/audit-motion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config }),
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
      {/* Model Badge */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-slate-900 border border-indigo-500/30 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
            <Cpu className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-white">Gemini 3.5 Flash Lite</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                gemini-3.1-flash-lite
              </span>
            </div>
            <span className="text-[11px] text-slate-400">高速・軽量なAIモデルでCSSモーションを最適化</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Active</span>
        </div>
      </div>

      {/* Input Prompt Section */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
        <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>自然言語プロンプトからモーションを自動設計</span>
        </label>

        <div className="relative">
          <textarea
            id="ai-motion-prompt-input"
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="例: ふわっと滑らかに浮き上がり、3秒後にそっと消える通知カード..."
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                handleGenerate();
              }
            }}
          />
        </div>

        {/* Quick Samples */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">クイック提案プリセット:</span>
          <div className="flex flex-wrap gap-1.5">
            {samplePrompts.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                id={`sample-prompt-btn-${idx}`}
                onClick={() => handleGenerate(sample)}
                disabled={isGenerating}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-indigo-950/60 hover:border-indigo-500/40 border border-slate-700/60 text-slate-300 transition-all text-left truncate max-w-full cursor-pointer disabled:opacity-50"
              >
                ⚡ {sample}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
          <button
            type="button"
            id="ai-audit-btn"
            onClick={handleAudit}
            disabled={isAuditing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-all cursor-pointer disabled:opacity-50"
            title="現在のスライダー設定をGemini Flash LiteでUX診断"
          >
            {isAuditing ? <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" /> : <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />}
            <span>設定をAI診断</span>
          </button>

          <button
            type="button"
            id="ai-generate-submit-btn"
            onClick={() => handleGenerate()}
            disabled={isGenerating || !prompt.trim()}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Gemini Flash Lite生成中...</span>
              </>
            ) : (
              <>
                <Zap className="w-3.5 h-3.5" />
                <span>AI生成＆適用</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Success / Explanation Message */}
      {successMessage && (
        <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/40 text-xs text-indigo-200 space-y-1 animate-fadeIn">
          <div className="flex items-center gap-2 font-semibold text-indigo-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>パラメータを適用しました (Powered by Gemini Flash Lite)</span>
          </div>
          <p className="text-slate-300 leading-relaxed text-[11px] pl-6">{successMessage}</p>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-600/40 text-xs text-rose-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Audit Result Display */}
      {auditResult && (
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/80 space-y-3 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-white">AI モーション診断結果</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400">UXスコア:</span>
              <span className={`text-sm font-bold font-mono px-2 py-0.5 rounded ${
                auditResult.score >= 80 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                auditResult.score >= 60 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}>
                {auditResult.score}/100
              </span>
            </div>
          </div>

          <p className="text-slate-200 font-medium leading-relaxed">{auditResult.verdict}</p>

          {auditResult.highlights && auditResult.highlights.length > 0 && (
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block">✓ 優れた点:</span>
              <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-0.5 pl-1">
                {auditResult.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}

          {auditResult.recommendations && auditResult.recommendations.length > 0 && (
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">⚡ 改善ポイント:</span>
              <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-0.5 pl-1">
                {auditResult.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {auditResult.reducedMotionAdvice && (
            <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400">
              <span className="font-semibold text-slate-300">減速配慮 (Reduced Motion):</span>{' '}
              {auditResult.reducedMotionAdvice}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
