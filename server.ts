import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize GoogleGenAI client with standard User-Agent header
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is missing.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Flash Lite model identifier as specified in guidelines
const MODEL_NAME = 'gemini-3.1-flash-lite';

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    model: MODEL_NAME,
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

// API: Generate Custom Motion / CSS with Gemini Flash Lite
app.post('/api/ai/generate-motion', async (req, res) => {
  try {
    const { prompt, currentPreset } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      res.status(400).json({ error: 'プロンプト（指示内容）を入力してください。' });
      return;
    }

    const ai = getGenAI();
    const systemInstruction = `あなたはWebアニメーションとCSS設計のスペシャリストAIです。
ユーザーの自然言語によるリクエスト（例：「心地よくふわっと現れる通知」「緊急停止を知らせる激しいアラート」「高級感のあるスローイン」）に基づいて、最適なCSSアニメーションパラメータと@keyframes、およびプロの設計アドバイスを生成してください。
使用モデル: Gemini Flash Lite (${MODEL_NAME})
必ず指定されたJSONスキーマに従って日本語で回答してください。`;

    const userPrompt = `リクエスト: "${prompt}"
${currentPreset ? `現在のベースプリセット: ${currentPreset}` : ''}

以下の通知カード用モーションパラメータを生成してください：
1. preset: 'fadeUp' | 'popIn' | 'slideIn' | 'gentleShake' のいずれか最も適したもの
2. duration: 再生時間 (ms, 150〜1200)
3. delay: 開始遅延 (ms, 0〜500)
4. timingFunction: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear'
5. translateY, translateX, initialScale, shakeDistance, shakeRotate の適切な値
6. initialOpacity (0〜1)
7. theme ('slate' | 'light' | 'midnight' | 'emerald' | 'indigo')
8. accentColor ('emerald' | 'blue' | 'amber' | 'rose' | 'violet')
9. title: モーションの名称
10. explanation: 設計意図とUX上のメリットの説明 (2〜3文)
11. customCss: 追加のカスタムCSSクラスやキーフレームコード`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'モーションの日本語タイトル' },
            preset: { type: Type.STRING, description: 'ベースプリセット (fadeUp/popIn/slideIn/gentleShake)' },
            duration: { type: Type.NUMBER, description: 'duration in ms' },
            delay: { type: Type.NUMBER, description: 'delay in ms' },
            timingFunction: { type: Type.STRING, description: 'timing-function' },
            translateY: { type: Type.NUMBER, description: 'translateY in px' },
            translateX: { type: Type.NUMBER, description: 'translateX in px' },
            initialScale: { type: Type.NUMBER, description: 'initial scale factor' },
            shakeDistance: { type: Type.NUMBER, description: 'shake distance in px' },
            shakeRotate: { type: Type.NUMBER, description: 'shake rotate in deg' },
            initialOpacity: { type: Type.NUMBER, description: 'initial opacity 0-1' },
            theme: { type: Type.STRING, description: 'theme name' },
            accentColor: { type: Type.STRING, description: 'accent color name' },
            borderRadius: { type: Type.NUMBER, description: 'border radius in px' },
            shadowIntensity: { type: Type.STRING, description: 'shadow intensity' },
            backdropBlur: { type: Type.NUMBER, description: 'backdrop blur in px' },
            explanation: { type: Type.STRING, description: 'UX意図と解説' },
            customCss: { type: Type.STRING, description: '生成されたCSSスニペット' },
          },
          required: ['title', 'preset', 'duration', 'timingFunction', 'explanation'],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('AIからの応答が空でした。');
    }

    const parsed = JSON.parse(text);
    res.json({
      success: true,
      model: MODEL_NAME,
      data: parsed,
    });
  } catch (error: any) {
    console.error('Error in /api/ai/generate-motion:', error);
    res.status(500).json({
      error: error.message || 'モーション生成中にエラーが発生しました。',
    });
  }
});

// API: AI CSS / Motion Audit & Advice with Gemini Flash Lite
app.post('/api/ai/audit-motion', async (req, res) => {
  try {
    const { config } = req.body;
    const ai = getGenAI();

    const systemInstruction = `あなたはWebアクセシビリティとCSSアニメーションパフォーマンスの診断エキスパートです。
与えられたCSSアニメーション設定をGemini Flash Lite (${MODEL_NAME})で高速診断し、UX上の利点・注意点・アクセシビリティ（prefers-reduced-motion対応など）の改善提案を日本語で簡潔にアドバイスしてください。`;

    const prompt = `現在のCSSモーション設定:
${JSON.stringify(config, null, 2)}

このモーション設定の診断（パフォーマンス、認知負荷、自然さ、改善推奨値）をJSONで提供してください。`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER, description: 'UX・パフォーマンス評価スコア (0-100)' },
            verdict: { type: Type.STRING, description: '総評サマリー (1行)' },
            highlights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '優れたポイントのリスト',
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '改善提案のリスト',
            },
            reducedMotionAdvice: { type: Type.STRING, description: '減速設定時の推奨代替表現' },
          },
          required: ['score', 'verdict', 'highlights', 'recommendations'],
        },
      },
    });

    const text = response.text;
    const parsed = JSON.parse(text || '{}');
    res.json({
      success: true,
      model: MODEL_NAME,
      data: parsed,
    });
  } catch (error: any) {
    console.error('Error in /api/ai/audit-motion:', error);
    res.status(500).json({
      error: error.message || 'モーション診断中にエラーが発生しました。',
    });
  }
});

// Start Express + Vite Server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[CSS-LAB Server] Running on http://0.0.0.0:${PORT} with Gemini Flash Lite (${MODEL_NAME})`);
  });
}

startServer();
