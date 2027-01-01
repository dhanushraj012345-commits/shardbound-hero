import { useRef, useState } from 'react';
import { Hand, Heart, Sparkles, Wind, Zap } from 'lucide-react';
import type { TouchLayout } from '../game/engine/settings';
import { SwordGlyph } from './GameIcons';

interface MobileControlsProps {
  onMove: (x: number, y: number) => void;
  onRunChange: (running: boolean) => void;
  onAction: (action: 'hit' | 'dash' | 'skill' | 'heal' | 'use') => void;
  healCount: number;
  dashCooldown: number;
  skillCooldown: number;
  forceVisible?: boolean;
  layout?: TouchLayout;
  scale?: number;
  opacity?: number;
  isTablet?: boolean;
}

export function MobileControls({
  onMove,
  onRunChange,
  onAction,
  healCount,
  dashCooldown,
  skillCooldown,
  forceVisible = false,
  layout = 'standard',
  scale = 1,
  opacity = 0.9,
  isTablet = false,
}: MobileControlsProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [running, setRunning] = useState(false);

  const handleTouch = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxR, dy / maxR);
  };

  const resetStick = () => {
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const isCompact = layout === 'compact';
  const isLeftHanded = layout === 'left_handed';
  const padSize = isCompact ? 'h-24 w-24' : isTablet ? 'h-32 w-32' : 'h-28 w-28';
  const knobSize = isCompact ? 'h-10 w-10' : isTablet ? 'h-14 w-14' : 'h-12 w-12';
  const btnSize = isCompact ? 'h-11 w-11' : isTablet ? 'h-14 w-14' : 'h-12 w-12';
  const hitSize = isCompact ? 'h-12 w-12' : isTablet ? 'h-16 w-16' : 'h-14 w-14';

  const stickOrigin = isLeftHanded ? 'bottom right' : 'bottom left';
  const clusterOrigin = isLeftHanded ? 'bottom left' : 'bottom right';

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-3 z-25 flex items-end justify-between px-4 sm:px-6 ${
        isLeftHanded ? 'flex-row-reverse' : 'flex-row'
      } ${forceVisible ? '' : 'lg:hidden'}`}
      style={{ opacity }}
    >
      {/* Virtual Thumb Joystick */}
      <div
        ref={padRef}
        aria-label="Movement Joystick"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          handleTouch(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === 'touch') {
            handleTouch(e.clientX, e.clientY);
          }
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
        className={`pointer-events-auto relative flex ${padSize} touch-none items-center justify-center rounded-full border-2 border-[#d4a24c]/45 bg-[#0e1418]/70 shadow-xl`}
        style={{ transform: `scale(${scale})`, transformOrigin: stickOrigin }}
      >
        <div
          className={`${knobSize} rounded-full border border-[#f2c977]/80 bg-[#253540]/92 shadow-md`}
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Action Cluster */}
      <div
        className={`pointer-events-auto grid grid-cols-3 ${isCompact ? 'gap-1.5' : isTablet ? 'gap-3' : 'gap-2'}`}
        style={{ transform: `scale(${scale})`, transformOrigin: clusterOrigin }}
      >
        <button
          type="button"
          aria-label="Run Toggle"
          onClick={() => {
            const next = !running;
            setRunning(next);
            onRunChange(next);
          }}
          className={`flex ${btnSize} flex-col items-center justify-center rounded-full border text-[10px] font-bold shadow-lg ${
            running
              ? 'border-[#f2c977] bg-[#d4a24c] text-[#0e1418]'
              : 'border-[#f3ede0]/30 bg-[#141d23]/88 text-[#e5decb]'
          }`}
        >
          <Zap className="h-4 w-4" />
          RUN
        </button>

        <button
          type="button"
          aria-label="Heal"
          onClick={() => onAction('heal')}
          className={`flex ${btnSize} flex-col items-center justify-center rounded-full border border-[#34d399]/60 bg-[#142522]/90 text-[10px] font-bold text-[#a7f3d0] shadow-lg`}
        >
          <Heart className="h-4 w-4" />
          <span className="tabular-nums">{healCount}</span>
        </button>

        <button
          type="button"
          aria-label="Use / Interact"
          onClick={() => onAction('use')}
          className={`flex ${btnSize} flex-col items-center justify-center rounded-full border border-[#f2c977]/65 bg-[#232016]/90 text-[10px] font-bold text-[#f2c977] shadow-lg`}
        >
          <Hand className="h-4 w-4" />
          USE
        </button>

        <button
          type="button"
          aria-label="Dash"
          onClick={() => onAction('dash')}
          className={`flex ${btnSize} flex-col items-center justify-center rounded-full border border-[#7dd3fc]/55 bg-[#12222d]/90 text-[10px] font-bold text-[#bae6fd] shadow-lg`}
        >
          <Wind className="h-4 w-4" />
          {dashCooldown > 0.05 ? dashCooldown.toFixed(1) : 'DASH'}
        </button>

        <button
          type="button"
          aria-label="Skill"
          onClick={() => onAction('skill')}
          className={`flex ${btnSize} flex-col items-center justify-center rounded-full border border-[#38bdf8]/70 bg-[#122536]/90 text-[10px] font-bold text-[#7dd3fc] shadow-lg`}
        >
          <Sparkles className="h-4 w-4" />
          {skillCooldown > 0.05 ? skillCooldown.toFixed(1) : 'SKL'}
        </button>

        <button
          type="button"
          aria-label="Hit Attack"
          onClick={() => onAction('hit')}
          className={`flex ${hitSize} flex-col items-center justify-center rounded-full border-2 border-[#f2c977] bg-[#8f3b32]/92 text-[10px] font-bold text-white shadow-xl active:scale-95`}
        >
          <SwordGlyph className="h-5 w-5" />
          HIT
        </button>
      </div>
    </div>
  );
}
