import { Flame, Heart, Shield, Sparkles, Swords, Wind, Zap } from 'lucide-react';
import type { BoonDef, BoonId } from '../game/types';

interface BoonPickerModalProps {
  boons: BoonDef[];
  wave: number;
  modeLabel: string;
  onSelect: (boonId: BoonId) => void;
}

function BoonIcon({ kind, color }: { kind: BoonDef['iconKey']; color: string }) {
  const cls = 'h-6 w-6';
  const style = { color };
  switch (kind) {
    case 'wind':
      return <Wind className={cls} style={style} />;
    case 'spark':
      return <Sparkles className={cls} style={style} />;
    case 'shield':
      return <Shield className={cls} style={style} />;
    case 'crit':
      return <Zap className={cls} style={style} />;
    case 'storm':
      return <Swords className={cls} style={style} />;
    case 'heal':
      return <Heart className={cls} style={style} />;
    case 'power':
    case 'blade':
    default:
      return <Flame className={cls} style={style} />;
  }
}

export function BoonPickerModal({ boons, wave, modeLabel, onSelect }: BoonPickerModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Choose a Power Boon"
    >
      <div className="w-full max-w-3xl border border-[#f2c977]/50 bg-[#111920] p-6 shadow-2xl">
        <div className="text-center">
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#67e8f9]">
            {modeLabel} · Cleared Round {wave}
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#f2c977]">
            Choose a Power Boon
          </h2>
          <p className="mt-1 text-xs text-[#b6b0a2]">
            Tap a card or press <strong className="text-[#f3ede0]">1</strong>,{' '}
            <strong className="text-[#f3ede0]">2</strong>, or{' '}
            <strong className="text-[#f3ede0]">3</strong> to continue stronger.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {boons.map((boon, idx) => (
            <button
              key={boon.id}
              type="button"
              onClick={() => onSelect(boon.id)}
              className="group flex flex-col items-start justify-between gap-4 border bg-[#16212a] p-4 text-left transition hover:-translate-y-0.5 hover:bg-[#1d2c38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c977]"
              style={{ borderColor: `${boon.accentColor}70` }}
            >
              <div className="w-full">
                <div className="flex items-center justify-between">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-sm border bg-[#0e1418]"
                    style={{ borderColor: `${boon.accentColor}66` }}
                  >
                    <BoonIcon kind={boon.iconKey} color={boon.accentColor} />
                  </div>
                  <span className="rounded-xs bg-[#0e1418] px-2 py-0.5 text-[11px] font-bold text-[#f2c977] tabular-nums">
                    [{idx + 1}]
                  </span>
                </div>
                <div
                  className="mt-3 text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: boon.accentColor }}
                >
                  {boon.tag}
                </div>
                <h3 className="mt-0.5 font-display text-base font-bold text-[#f3ede0]">
                  {boon.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#cfc9b8]">
                  {boon.description}
                </p>
              </div>
              <div
                className="w-full border-t border-[#f3ede0]/10 pt-2.5 text-center text-xs font-bold tracking-wide uppercase"
                style={{ color: boon.accentColor }}
              >
                Claim Boon
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
