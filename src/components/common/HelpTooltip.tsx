import React, { useState } from 'react';
import { HelpCircle, Info } from 'lucide-react';

interface HelpTooltipProps {
  title: string;
  description: string;
  cssProperty?: string;
  guideline?: string;
}

export const HelpTooltip: React.FC<HelpTooltipProps> = ({
  title,
  description,
  cssProperty,
  guideline,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        aria-label={`${title} の解説を表示`}
        className="text-slate-400 hover:text-indigo-300 transition-colors p-0.5 rounded focus:outline-none focus:ring-1 focus:ring-indigo-400"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <div className="absolute z-50 left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 p-3 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-lg shadow-xl text-left text-xs pointer-events-none animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold text-slate-100">{title}</span>
            {cssProperty && (
              <span className="text-[10px] font-mono px-1 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-800/40">
                {cssProperty}
              </span>
            )}
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed mb-1.5">{description}</p>
          {guideline && (
            <div className="pt-1.5 border-t border-slate-800 text-[10px] text-amber-300/90 flex items-start gap-1">
              <Info className="w-3 h-3 flex-shrink-0 mt-0.5 text-amber-400" />
              <span>{guideline}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
