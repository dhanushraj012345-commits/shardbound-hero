import { Monitor, Laptop, Smartphone, Tablet, Sparkles, Sliders, X, Volume2, VolumeX } from 'lucide-react';
import {
  getControlLabels,
  resolveEffectiveProfile,
  type DeviceProfile,
  type GameSettings,
  type KeyScheme,
  type TouchLayout,
  type TouchVisibility,
} from '../game/engine/settings';
import type { GraphicsQuality } from '../game/types';

interface SettingsModalProps {
  settings: GameSettings;
  muted: boolean;
  onUpdate: (patch: Partial<GameSettings>) => void;
  onToggleMute: () => void;
  onClose: () => void;
}

const PROFILE_OPTIONS: Array<{
  id: DeviceProfile;
  label: string;
  sub: string;
  icon: React.ReactNode;
}> = [
  { id: 'auto', label: 'Auto', sub: 'Detect device', icon: <Sparkles className="h-4 w-4" /> },
  { id: 'pc', label: 'PC', sub: 'Win / Linux', icon: <Monitor className="h-4 w-4" /> },
  { id: 'mac', label: 'Mac', sub: 'Trackpad / ⌘', icon: <Laptop className="h-4 w-4" /> },
  { id: 'mobile', label: 'Mobile', sub: 'Play Store Phone', icon: <Smartphone className="h-4 w-4" /> },
  { id: 'tablet', label: 'Tablet', sub: 'Play Tab / iPad', icon: <Tablet className="h-4 w-4" /> },
];

export function SettingsModal({
  settings,
  muted,
  onUpdate,
  onToggleMute,
  onClose,
}: SettingsModalProps) {
  const effectiveProfile = resolveEffectiveProfile(settings);
  const labels = getControlLabels(effectiveProfile, settings.keyScheme);
  const isTouchProfile = effectiveProfile === 'mobile' || effectiveProfile === 'tablet';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Controls and Settings"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden border border-[#d4a24c]/50 bg-[#121a20] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#f3ede0]/12 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-[#f2c977]" />
            <h2 className="font-display text-lg font-bold text-[#f2c977]">
              Controls &amp; Display Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#f3ede0]/20 text-[#e5decb] hover:border-[#d4a24c]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Device Profile */}
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#f3ede0]">Device Control Profile</h3>
              <span className="text-[11px] text-[#7dd3fc] uppercase tracking-wider font-semibold">
                Active: {effectiveProfile}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {PROFILE_OPTIONS.map((opt) => {
                const active = settings.deviceProfile === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate({ deviceProfile: opt.id })}
                    className={`flex flex-col items-center gap-1 border px-2 py-2.5 text-center transition ${
                      active
                        ? 'border-[#f2c977] bg-[#252014] text-[#f2c977]'
                        : 'border-[#f3ede0]/14 bg-[#162028] text-[#cfc9b8] hover:border-[#d4a24c]/60'
                    }`}
                  >
                    {opt.icon}
                    <span className="font-bold">{opt.label}</span>
                    <span className="text-[10px] text-[#9ea7af] leading-tight">{opt.sub}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Desktop / Mac Key Scheme */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="border border-[#f3ede0]/12 bg-[#162028] p-3.5">
              <h4 className="font-semibold text-[#f3ede0] mb-2">PC / Mac Key Layout</h4>
              <div className="grid grid-cols-2 gap-1.5 bg-[#0e1418] p-1">
                {(
                  [
                    { id: 'classic', label: 'Classic (J / Q / H)' },
                    { id: 'action', label: 'Action (Z / X / C)' },
                  ] as Array<{ id: KeyScheme; label: string }>
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onUpdate({ keyScheme: s.id })}
                    className={`py-1.5 px-2 text-[11px] font-semibold ${
                      settings.keyScheme === s.id
                        ? 'bg-[#d4a24c] text-[#0e1418]'
                        : 'text-[#b6b0a2] hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-[#9ea7af] leading-relaxed">
                Both <strong className="text-[#e5decb]">J/Z/Click</strong> (Hit),{' '}
                <strong className="text-[#e5decb]">Q/X</strong> (Skill — trackpad friendly for Mac), and{' '}
                <strong className="text-[#e5decb]">E/F</strong> (Use) work automatically.
              </p>
            </div>

            {/* Active Keybinding Summary */}
            <div className="border border-[#f3ede0]/12 bg-[#162028] p-3.5">
              <h4 className="font-semibold text-[#f3ede0] mb-2">
                {isTouchProfile ? 'Touch Controls Preview' : `${effectiveProfile === 'mac' ? 'Mac' : 'PC'} Controls Legend`}
              </h4>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#9ea7af]">Move</span>
                  <span className="font-semibold text-[#f3ede0]">{labels.move}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9ea7af]">Hit</span>
                  <span className="font-semibold text-[#f2c977]">{labels.hit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9ea7af]">Dash</span>
                  <span className="font-semibold text-[#7dd3fc]">{labels.dash}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9ea7af]">Skill</span>
                  <span className="font-semibold text-[#a78bfa]">{labels.skill}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9ea7af]">Heal</span>
                  <span className="font-semibold text-[#34d399]">{labels.heal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9ea7af]">Use</span>
                  <span className="font-semibold text-[#f2c977]">{labels.use}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Touch Controls Customization (Play Store Phone & Tablet) */}
          <section className="border border-[#f3ede0]/12 bg-[#162028] p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-sm font-bold text-[#f3ede0]">
                Mobile &amp; Tablet Touch Controls
              </h4>
              <div className="flex gap-1 bg-[#0e1418] p-1">
                {(['auto', 'on', 'off'] as TouchVisibility[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => onUpdate({ touchVisibility: v })}
                    className={`px-2.5 py-1 text-[10px] font-bold uppercase ${
                      settings.touchVisibility === v
                        ? 'bg-[#38bdf8] text-[#0e1418]'
                        : 'text-[#9ea7af] hover:text-white'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <div className="mb-1 text-[11px] text-[#9ea7af]">Handedness &amp; Layout</div>
                <div className="grid grid-cols-3 gap-1 bg-[#0e1418] p-1">
                  {(
                    [
                      { id: 'standard', label: 'Std' },
                      { id: 'compact', label: 'Small' },
                      { id: 'left_handed', label: 'Lefty' },
                    ] as Array<{ id: TouchLayout; label: string }>
                  ).map((lay) => (
                    <button
                      key={lay.id}
                      type="button"
                      onClick={() => onUpdate({ touchLayout: lay.id })}
                      className={`py-1 text-[11px] font-semibold ${
                        settings.touchLayout === lay.id
                          ? 'bg-[#d4a24c] text-[#0e1418]'
                          : 'text-[#9ea7af] hover:text-white'
                      }`}
                    >
                      {lay.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px] text-[#9ea7af]">
                  <span>Button Size</span>
                  <span className="tabular-nums text-[#f3ede0]">{Math.round(settings.touchScale * 100)}%</span>
                </div>
                <div className="grid grid-cols-3 gap-1 bg-[#0e1418] p-1">
                  {[0.85, 1, 1.18].map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => onUpdate({ touchScale: sc })}
                      className={`py-1 text-[11px] font-semibold tabular-nums ${
                        Math.abs(settings.touchScale - sc) < 0.03
                          ? 'bg-[#d4a24c] text-[#0e1418]'
                          : 'text-[#9ea7af] hover:text-white'
                      }`}
                    >
                      {Math.round(sc * 100)}%
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px] text-[#9ea7af]">
                  <span>Opacity</span>
                  <span className="tabular-nums text-[#f3ede0]">{Math.round(settings.touchOpacity * 100)}%</span>
                </div>
                <div className="grid grid-cols-3 gap-1 bg-[#0e1418] p-1">
                  {[0.58, 0.78, 0.94].map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => onUpdate({ touchOpacity: op })}
                      className={`py-1 text-[11px] font-semibold tabular-nums ${
                        Math.abs(settings.touchOpacity - op) < 0.04
                          ? 'bg-[#d4a24c] text-[#0e1418]'
                          : 'text-[#9ea7af] hover:text-white'
                      }`}
                    >
                      {Math.round(op * 100)}%
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Graphics, Audio & Publishing Comfort */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="border border-[#f3ede0]/12 bg-[#162028] p-3.5 space-y-2.5">
              <div className="text-[#f3ede0] font-semibold">Graphics Quality</div>
              <div className="grid grid-cols-3 gap-1 bg-[#0e1418] p-1">
                {(['high', 'balanced', 'low'] as GraphicsQuality[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onUpdate({ quality: q })}
                    className={`py-1.5 text-[11px] font-semibold capitalize ${
                      settings.quality === q ? 'bg-[#38bdf8] text-[#0e1418]' : 'text-[#9ea7af] hover:text-white'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onToggleMute}
                className="flex w-full items-center justify-between border border-[#f3ede0]/14 bg-[#0e1418] px-3 py-2 text-[11px] font-semibold text-[#e5decb] hover:border-[#d4a24c]"
              >
                <span className="flex items-center gap-2">
                  {muted ? <VolumeX className="h-3.5 w-3.5 text-[#f08b8b]" /> : <Volume2 className="h-3.5 w-3.5 text-[#34d399]" />}
                  Master Audio
                </span>
                <span className={muted ? 'text-[#f08b8b]' : 'text-[#34d399]'}>
                  {muted ? 'Muted' : `${Math.round(settings.volume * 100)}%`}
                </span>
              </button>
              <label className="flex flex-col gap-1 text-[10px] text-[#9ea7af]">
                <span className="flex justify-between">
                  <span>Sound Volume</span>
                  <span className="tabular-nums text-[#e5decb]">{Math.round(settings.volume * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={Math.round(settings.volume * 100)}
                  onChange={(e) => onUpdate({ volume: Number(e.target.value) / 100 })}
                  className="h-1.5 w-full cursor-pointer accent-[#d4a24c]"
                />
              </label>
            </div>

            <div className="border border-[#f3ede0]/12 bg-[#162028] p-3.5 flex flex-col justify-center gap-3">
              <label className="flex cursor-pointer items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[#f3ede0]">Camera Screen Shake</div>
                  <div className="text-[10px] text-[#9ea7af]">Impact punch on heavy hits &amp; bosses</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.screenShake}
                  onChange={(e) => onUpdate({ screenShake: e.target.checked })}
                  className="h-4 w-4 accent-[#d4a24c]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-2 border-t border-[#f3ede0]/10 pt-2.5">
                <div>
                  <div className="font-semibold text-[#f3ede0]">Auto-Pause on Switch Tab</div>
                  <div className="text-[10px] text-[#9ea7af]">Ideal for Poki, mobile &amp; Mac multitasking</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoPauseOnBlur}
                  onChange={(e) => onUpdate({ autoPauseOnBlur: e.target.checked })}
                  className="h-4 w-4 accent-[#d4a24c]"
                />
              </label>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#f3ede0]/12 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xs bg-[#d4a24c] px-5 py-2 text-xs font-bold text-[#0e1418] hover:bg-[#f2c977]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
