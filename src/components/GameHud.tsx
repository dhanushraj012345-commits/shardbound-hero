import { useEffect, useRef } from 'react';
import { Backpack, BookOpen, Flame, Hand, Heart, Pause, Sparkles, Timer, Trophy, Volume2, VolumeX, Wind, Zap } from 'lucide-react';
import { EQUIPMENT, HEROES } from '../game/data/content';
import { MODE_MAP } from '../game/data/modes';
import { formatRunClock } from '../game/engine/save';
import { getControlLabels, resolveEffectiveProfile } from '../game/engine/settings';
import type { CombatSnapshot } from '../game/types';
import { ResourceSvg, SwordGlyph } from './GameIcons';

interface GameHudProps {
  snap: CombatSnapshot;
  onOpenJournal: (tab?: 'saga' | 'inventory' | 'crafting' | 'missions' | 'heroes' | 'map' | 'saves') => void;
  onToggleMute: () => void;
  onPause: () => void;
  onTriggerAction: (action: 'hit' | 'dash' | 'skill' | 'heal' | 'use') => void;
  onBindMinimap: (canvas: HTMLCanvasElement | null) => void;
}

export function GameHud({
  snap,
  onOpenJournal,
  onToggleMute,
  onPause,
  onTriggerAction,
  onBindMinimap,
}: GameHudProps) {
  const miniRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    onBindMinimap(miniRef.current);
    return () => onBindMinimap(null);
  }, [onBindMinimap]);

  const hpPct = Math.max(0, Math.min(100, (snap.hp / Math.max(1, snap.maxHp)) * 100));
  const ghostPct = Math.max(0, Math.min(100, (snap.ghostHp / Math.max(1, snap.maxHp)) * 100));
  const stamPct = Math.max(0, Math.min(100, (snap.stamina / Math.max(1, snap.maxStamina)) * 100));
  const xpPct = Math.max(0, Math.min(100, (snap.xp / Math.max(1, snap.xpToNext)) * 100));

  const eqWpn = snap.saveState.equipment.find((e) => e.uid === snap.saveState.equippedWeaponUid);
  const wpnName = eqWpn ? EQUIPMENT[eqWpn.defId]?.name ?? 'Blade' : 'Fists';
  const healStock = snap.saveState.resources.potions + snap.saveState.resources.herbs + snap.saveState.resources.elixirs;
  const companion = snap.activeCompanion ? HEROES[snap.activeCompanion] : null;
  const effProfile = resolveEffectiveProfile(snap.settings);
  const labels = getControlLabels(effProfile, snap.settings.keyScheme);
  const isArcade = snap.mode !== 'story';
  const modeDef = MODE_MAP[snap.mode];

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4"
      data-region={snap.regionId}
      data-hp={snap.hp}
      data-level={snap.level}
      data-gold={snap.saveState.resources.gold}
      data-shards={snap.saveState.resources.shards}
    >
      {/* Top Perimeter Row */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left: Character Vitality, Stamina, XP & Companion */}
        <div className="flex items-start gap-2.5">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-sm border border-[#d4a24c]/65 bg-[#121a20] shadow-lg">
            <img
              src="/src/assets/images/portrait_player_1798784220695.jpg"
              alt="Hero"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <span className="absolute bottom-0 right-0 bg-[#0e1418]/92 px-1.5 text-[11px] font-bold text-[#f2c977] tabular-nums">
              {snap.level}
            </span>
          </div>

          <div className="flex flex-col gap-1 min-w-[168px] sm:min-w-[205px]">
            {/* HP bar with delayed damage ghost bar */}
            <div className="relative h-4 w-full overflow-hidden rounded-xs border border-[#0e1418] bg-[#141d23]/92 shadow-md">
              <div
                className="absolute inset-y-0 left-0 bg-[#f6c478]/65 transition-all duration-150"
                style={{ width: `${ghostPct}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-[#d94a4a] transition-[width] duration-75"
                style={{ width: `${hpPct}%` }}
              />
              <div className="relative flex h-full items-center justify-between px-1.5 text-[11px] font-bold text-white hud-text-shadow tabular-nums">
                <span>HP</span>
                <span>
                  {snap.hp}/{snap.maxHp}
                </span>
              </div>
            </div>

            {/* Stamina bar */}
            <div className="relative h-2.5 w-full overflow-hidden rounded-xs border border-[#0e1418] bg-[#141d23]/92">
              <div
                className="h-full bg-[#34d399]"
                style={{ width: `${stamPct}%` }}
              />
            </div>

            {/* XP micro bar */}
            <div className="flex items-center gap-2 text-[11px] text-[#e5decb] hud-text-shadow tabular-nums">
              <div className="h-1.5 flex-1 overflow-hidden bg-[#141d23]/90">
                <div className="h-full bg-[#f2c977]" style={{ width: `${xpPct}%` }} />
              </div>
              <span className="truncate max-w-[105px]">
                {wpnName}
                {eqWpn && eqWpn.upgradeLevel > 0 ? ` +${eqWpn.upgradeLevel}` : ''}
              </span>
            </div>

            {companion && (
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#d6e9e0] hud-text-shadow">
                <img
                  src={companion.portrait}
                  alt={companion.name}
                  referrerPolicy="no-referrer"
                  className="h-5 w-5 rounded-full border border-[#d4a24c]/60 object-cover"
                />
                <span>{companion.name.split(' ')[0]} · {companion.companionRole}</span>
              </div>
            )}

            {/* Live Arcade Mode Strip */}
            {isArcade && (
              <div
                className="mt-1 flex flex-wrap items-center gap-2 border bg-[#111920]/92 px-2.5 py-1 text-[11px] font-bold tabular-nums shadow-md"
                style={{ borderColor: `${modeDef.accentColor}66` }}
              >
                <span style={{ color: modeDef.accentColor }}>
                  {snap.mode === 'boss_rush'
                    ? `Boss ${snap.wave}/${snap.totalWaves}`
                    : snap.mode === 'endless'
                    ? `Wave ${snap.wave}`
                    : 'Speedrun'}
                </span>
                <span className="text-[#f3ede0] flex items-center gap-1">
                  <Timer className="h-3 w-3 text-[#67e8f9]" />
                  {formatRunClock(snap.runTimeSec)}
                </span>
                <span className="text-[#f2c977] flex items-center gap-1">
                  <Trophy className="h-3 w-3" />
                  {snap.score}
                </span>
              </div>
            )}

            {/* Live Combo Counter */}
            {snap.combo >= 2 && (
              <div className="mt-1 flex items-center gap-1.5 text-sm font-black tracking-wide text-[#facc15] hud-text-shadow tabular-nums">
                <Flame className="h-4 w-4 text-[#fb923c]" />
                <span>x{snap.combo} COMBO</span>
              </div>
            )}
          </div>
        </div>

        {/* Top-Center: Boss Bar OR Region Discovery Banner */}
        <div className="flex flex-1 flex-col items-center gap-2 pt-0.5">
          {snap.boss && (
            <div className="w-full max-w-md border border-[#d4a24c]/55 bg-[#12191e]/94 px-3 py-2 shadow-xl">
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <span className="font-display text-xs sm:text-sm font-bold tracking-wide text-[#f6efe0]">
                  {snap.boss.name}
                </span>
                <span className="text-[11px] font-semibold text-[#f2c977] tabular-nums">
                  {snap.boss.hp}/{snap.boss.maxHp}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden bg-[#0a0f13]">
                <div
                  className="h-full transition-[width] duration-100"
                  style={{
                    width: `${(snap.boss.hp / Math.max(1, snap.boss.maxHp)) * 100}%`,
                    backgroundColor: '#d94a4a',
                  }}
                />
              </div>
            </div>
          )}

          {snap.regionBanner && !snap.boss && (
            <div className="flex flex-col items-center text-center transition-opacity">
              <h2
                className="font-display text-lg sm:text-2xl font-bold tracking-wider hud-text-shadow"
                style={{ color: snap.regionBanner.color }}
              >
                {snap.regionBanner.name}
              </h2>
              <p className="text-xs text-[#e5decb] hud-text-shadow">{snap.regionBanner.subtitle}</p>
            </div>
          )}

          {snap.toast && (
            <div
              className="mt-1 rounded-sm border bg-[#111920]/94 px-3.5 py-1.5 text-xs font-semibold shadow-lg"
              style={{
                borderColor:
                  snap.toast.tone === 'gold'
                    ? 'rgba(242,201,119,0.55)'
                    : snap.toast.tone === 'teal'
                    ? 'rgba(56,189,248,0.55)'
                    : snap.toast.tone === 'emerald'
                    ? 'rgba(52,211,153,0.55)'
                    : 'rgba(217,74,74,0.6)',
                color:
                  snap.toast.tone === 'gold'
                    ? '#f7dca1'
                    : snap.toast.tone === 'teal'
                    ? '#93e0ff'
                    : snap.toast.tone === 'emerald'
                    ? '#8ef0c5'
                    : '#fca5a5',
              }}
            >
              {snap.toast.text}
            </div>
          )}
        </div>

        {/* Top-Right: Currencies, Utility Buttons, Minimap & Tracked Mission */}
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5">
            {/* Compact currency readout strip */}
            <div className="hidden md:flex items-center gap-3 border border-[#d4a24c]/30 bg-[#121a20]/90 px-3 py-1.5 text-xs font-semibold text-[#f3ede0] tabular-nums shadow-md">
              <span className="flex items-center gap-1" title="Gold Coins">
                <ResourceSvg type="gold" className="h-3.5 w-3.5" />
                {snap.saveState.resources.gold}
              </span>
              <span className="flex items-center gap-1" title="Iron Scrap">
                <ResourceSvg type="scrap" className="h-3.5 w-3.5" />
                {snap.saveState.resources.scrap}
              </span>
              <span className="flex items-center gap-1" title="Aether Crystals">
                <ResourceSvg type="crystals" className="h-3.5 w-3.5" />
                {snap.saveState.resources.crystals}
              </span>
              <span className="flex items-center gap-1" title="Spirit Essence">
                <ResourceSvg type="essence" className="h-3.5 w-3.5" />
                {snap.saveState.resources.essence}
              </span>
              <span className="flex items-center gap-1 text-[#7dd3fc]" title="Realm Shards">
                <ResourceSvg type="shards" className="h-3.5 w-3.5" />
                {snap.saveState.resources.shards}/3
              </span>
            </div>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Open Story Saga and Lore Codex"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenJournal('saga');
              }}
              className="pointer-events-auto relative flex h-9 items-center gap-1.5 rounded-sm border border-[#a78bfa]/50 bg-[#162028]/95 px-2.5 text-xs font-semibold text-[#ddd6fe] shadow-md hover:bg-[#232033]"
            >
              <BookOpen className="h-4 w-4 text-[#a78bfa]" />
              <span className="hidden sm:inline">Saga</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Open Inventory and Journal (I)"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenJournal('inventory');
              }}
              className="pointer-events-auto relative flex h-9 items-center gap-1.5 rounded-sm border border-[#d4a24c]/55 bg-[#162028]/95 px-2.5 text-xs font-semibold text-[#f2c977] shadow-md hover:bg-[#1f2e39]"
            >
              <Backpack className="h-4 w-4" />
              <span className="hidden sm:inline">Bag</span>
              {snap.statPoints > 0 && (
                <span className="ml-0.5 text-[10px] font-bold text-[#38bdf8]">+{snap.statPoints}</span>
              )}
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label={snap.muted ? 'Unmute Audio (M)' : 'Mute Audio (M)'}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-sm border border-[#f3ede0]/25 bg-[#162028]/95 text-[#e5decb] shadow-md hover:border-[#d4a24c]"
            >
              {snap.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Pause Game (Esc)"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-sm border border-[#f3ede0]/25 bg-[#162028]/95 text-[#e5decb] shadow-md hover:border-[#d4a24c]"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>

          {/* Minimap + Tracked Objective (hidden on very small widths so canvas stays open) */}
          <div className="hidden sm:flex flex-col items-end gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Open Full World Map"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenJournal('map');
              }}
              className="pointer-events-auto overflow-hidden rounded-sm border border-[#d4a24c]/45 bg-[#0e1418] shadow-lg transition hover:border-[#f2c977]"
            >
              <canvas ref={miniRef} width={128} height={128} className="block h-28 w-28" />
              <div className="border-t border-[#d4a24c]/25 bg-[#141d23] px-1.5 py-0.5 text-[10px] font-medium text-[#e5decb] truncate max-w-[128px]">
                {snap.dungeonName ?? snap.regionName}
              </div>
            </button>

            {snap.trackedMission && (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenJournal('missions');
                }}
                className="pointer-events-auto max-w-[205px] border border-[#f3ede0]/18 bg-[#121a20]/90 px-2.5 py-1.5 text-right shadow-md hover:border-[#d4a24c]"
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#d4a24c]">
                  {snap.trackedMission.complete ? 'Ready to Claim' : 'Active Mission'}
                </div>
                <div className="text-xs font-medium text-[#f3ede0] leading-tight">
                  {snap.trackedMission.title}
                </div>
                <div className="text-[11px] text-[#7dd3fc] tabular-nums">
                  {snap.trackedMission.progress}/{snap.trackedMission.target}
                </div>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Contextual Interact Prompt + Action Strip */}
      <div className="flex flex-col items-center gap-2">
        {snap.nearbyPrompt && (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onTriggerAction('use');
            }}
            className="pointer-events-auto flex items-center gap-2 rounded-sm border border-[#f2c977]/80 bg-[#141e25]/96 px-4 py-1.5 text-xs font-semibold text-[#f3ede0] shadow-xl hover:bg-[#1e2d38]"
          >
            <span className="rounded-xs bg-[#d4a24c] px-1.5 py-0.5 text-[10px] font-bold text-[#0e1418]">E</span>
            <span>{snap.nearbyPrompt.label}</span>
            {snap.nearbyPrompt.sublabel && (
              <span className="text-[#fca5a5]">· {snap.nearbyPrompt.sublabel}</span>
            )}
          </button>
        )}

        {/* Desktop Compact Action Bar (labels adapt to PC vs Mac key scheme) */}
        <div className={`${effProfile === 'mobile' || effProfile === 'tablet' ? 'hidden' : 'hidden lg:flex'} items-center gap-1.5 border border-[#d4a24c]/30 bg-[#121a20]/90 px-2.5 py-1.5 shadow-lg`}>
          <ActionSlot
            hotkey={labels.hit.split(' / ')[0]}
            label="Hit"
            icon={<SwordGlyph className="h-4 w-4" />}
            onClick={() => onTriggerAction('hit')}
          />
          <ActionSlot
            hotkey={labels.dash}
            label="Dash"
            icon={<Wind className="h-4 w-4 text-[#7dd3fc]" />}
            cooldown={snap.dashCooldown}
            maxCooldown={snap.dashMaxCooldown}
            onClick={() => onTriggerAction('dash')}
          />
          <ActionSlot
            hotkey={labels.skill.split(' / ')[0]}
            label="Skill"
            icon={<Sparkles className="h-4 w-4 text-[#38bdf8]" />}
            cooldown={snap.skillCooldown}
            maxCooldown={snap.skillMaxCooldown}
            onClick={() => onTriggerAction('skill')}
          />
          <ActionSlot
            hotkey={labels.heal}
            label="Heal"
            count={healStock}
            icon={<Heart className="h-4 w-4 text-[#34d399]" />}
            onClick={() => onTriggerAction('heal')}
          />
          <ActionSlot
            hotkey={labels.use}
            label="Use"
            icon={<Hand className="h-4 w-4 text-[#f2c977]" />}
            onClick={() => onTriggerAction('use')}
          />
          <div className="flex h-10 items-center gap-1.5 rounded-xs border border-[#f3ede0]/12 bg-[#1a252d] px-2.5 text-[11px] text-[#d6cfbe]">
            <Zap className={`h-3.5 w-3.5 ${snap.isSprinting ? 'text-[#f2c977]' : 'text-[#8e98a1]'}`} />
            <span>{labels.run}</span>
            <span className="text-[#9aa4ad]">Run</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionSlot({
  hotkey,
  label,
  icon,
  count,
  cooldown = 0,
  maxCooldown = 1,
  onClick,
}: {
  hotkey: string;
  label: string;
  icon: React.ReactNode;
  count?: number;
  cooldown?: number;
  maxCooldown?: number;
  onClick: () => void;
}) {
  const cooling = cooldown > 0.05;
  const pct = cooling ? Math.min(100, (cooldown / maxCooldown) * 100) : 0;

  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={(e) => {
        e.currentTarget.blur();
        onClick();
      }}
      className="pointer-events-auto relative flex h-10 min-w-[66px] items-center justify-center gap-1.5 overflow-hidden rounded-xs border border-[#f3ede0]/18 bg-[#1a252d] px-2 text-xs font-semibold text-[#f3ede0] transition hover:border-[#d4a24c]"
    >
      {cooling && (
        <div
          className="absolute inset-x-0 bottom-0 bg-[#0e1418]/75"
          style={{ height: `${pct}%` }}
        />
      )}
      <span className="relative z-10">{icon}</span>
      <span className="relative z-10 flex flex-col items-start leading-none">
        <span className="text-[11px] font-semibold">
          {cooling ? `${cooldown.toFixed(1)}s` : label}
        </span>
        <span className="text-[9px] text-[#b6b0a2] tabular-nums">
          {hotkey}
          {count !== undefined ? ` · ${count}` : ''}
        </span>
      </span>
    </button>
  );
}
