import React from 'react';
import { HelpCircle } from 'lucide-react';

interface AccessibleSliderProps {
  id: string;
  label: string;
  value: number;
  defaultValue: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
  cssProp?: string;
  helpText?: string;
  note?: string;
}

export const AccessibleSlider: React.FC<AccessibleSliderProps> = ({
  id,
  label,
  value,
  defaultValue,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  cssProp,
  helpText,
  note,
}) => {
  const isModified = value !== defaultValue;

  return (
    <div className="space-y-1.5" id={`container-${id}`}>
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <label htmlFor={id} className="font-medium text-slate-200 cursor-pointer">
            {label}
          </label>
          {cssProp && (
            <code className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300 font-mono">
              {cssProp}
            </code>
          )}
          {isModified && (
            <span
              className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30"
              title={`初期推奨値: ${defaultValue}${unit}`}
            >
              変更中
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-indigo-200">
            {value}
            {unit}
          </span>
          {isModified && (
            <button
              type="button"
              id={`reset-btn-${id}`}
              onClick={() => onChange(defaultValue)}
              className="text-[10px] text-slate-400 hover:text-slate-200 underline focus:outline-none focus:ring-1 focus:ring-indigo-400 rounded"
              title="この項目を推奨値に戻す"
            >
              初期値
            </button>
          )}
        </div>
      </div>

      <div className="relative flex items-center">
        <input
          type="range"
          id={id}
          aria-label={`${label} (${cssProp || ''})`}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />
      </div>

      {helpText && (
        <p className="text-[11px] text-slate-400 leading-tight">{helpText}</p>
      )}
      {note && (
        <p className="text-[10px] text-indigo-400/90 leading-tight italic">{note}</p>
      )}
    </div>
  );
};
