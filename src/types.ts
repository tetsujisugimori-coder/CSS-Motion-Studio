export type LabVolume = 'vol1' | 'vol2' | 'vol3';

export type MotionPresetId = 'fadeUp' | 'popIn' | 'slideIn' | 'gentleShake';

export type TimingFunction =
  | 'ease'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  | 'linear';

export type AnimationDirection = 'normal' | 'reverse' | 'alternate';

export type AnimationFillMode = 'none' | 'forwards' | 'backwards' | 'both';

export type AnimationIterationCount = '1' | '2' | '3' | 'infinite';

export interface MotionConfig {
  preset: MotionPresetId;
  // 共通設定
  duration: number; // ms (100 - 2000)
  delay: number; // ms (0 - 1000)
  timingFunction: TimingFunction;
  iterationCount: AnimationIterationCount;
  direction: AnimationDirection;
  fillMode: AnimationFillMode;

  // プリセット固有設定
  // Fade Up
  translateY: number; // px (4 - 60)
  // Pop In
  initialScale: number; // (0.5 - 1.5)
  // Slide In
  translateX: number; // px (8 - 120)
  // Gentle Shake
  shakeDistance: number; // px (2 - 16)
  shakeRotate: number; // deg (0.5 - 6)

  // 開始時透明度 (共通・プリセット固有)
  initialOpacity: number; // 0 - 1

  // 見た目設定 (第1弾との接続)
  theme: 'slate' | 'light' | 'midnight' | 'emerald' | 'indigo';
  accentColor: 'emerald' | 'blue' | 'amber' | 'rose' | 'violet' | 'indigo';
  borderRadius: number; // px (0 - 24)
  shadowIntensity: 'none' | 'subtle' | 'medium' | 'strong' | 'glow';
  borderWidth: number; // px (0 - 2)
  backdropBlur: number; // px (0 - 16)
}

export interface MotionPresetDetail {
  id: MotionPresetId;
  name: string;
  jpName: string;
  shortDesc: string;
  propertiesUsed: string[];
  purpose: string;
  caution: string;
  defaultConfig: MotionConfig;
}

export interface DecorConfig {
  borderRadius: number;
  boxShadow: string;
  gradientAngle: number;
  gradientFrom: string;
  gradientTo: string;
  blur: number;
  brightness: number;
  contrast: number;
}

export interface LayoutConfig {
  display: 'flex' | 'grid';
  justifyContent: string;
  alignItems: string;
  gap: number;
  gridColumns: number;
  transformRotate: number;
  transformScale: number;
  transformSkew: number;
}
