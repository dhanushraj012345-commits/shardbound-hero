import { useState } from 'react';
import { FolderOpen, Play, Settings, Shield, Skull, Timer, Trash2, Trophy, Zap } from 'lucide-react';
import { PORTRAITS } from '../game/data/content';
import { DIFFICULTIES, GAME_MODES } from '../game/data/modes';
import { deleteSaveSlot, formatPlayTime, formatRunClock, listSaveSlotSummaries, loadRecords } from '../game/engine/save';
import { getControlLabels, resolveEffectiveProfile, type GameSettings } from '../game/engine/settings';
import type { DifficultyId, GameModeId, ModeRecords, SaveSlotSummary } from '../game/types';
import { ShardboundEmblem } from './GameIcons';

interface TitleScreenProps {
  settings: GameSettings;
  onStartMode: (mode: GameModeId, difficulty: DifficultyId, slotIndex: number) => void;
  onLoadSlot: (slotIndex: number) => void;
  onOpenSettings: () => void;
}

function ModeIcon({ id, color }: { id: GameModeId; color: string }) {
  const cls = 'h-4 w-4 shrink-0';
  switch (id) {
    case 'boss_rush':
      return <Skull className={cls} style={{ color }} />;
    case 'endless':
      return <Zap className={cls} style={{ color }} />;
    case 'speedrun':
      return <Timer className={cls} style={{ color }} />;
    case 'story':
    default:
      return <Shield className={cls} style={{ color }} />;
  }
}

function getModeRecordBadge(id: GameModeId, rec: ModeRecords): string | null {
  if (id === 'boss_rush') {
    if (rec.bossRushBestSec !== null) return `Best ${formatRunClock(rec.bossRushBestSec)}`;
    if (rec.bossRushBestWave > 0) return `Best ${rec.bossRushBestWave}/9`;
    return null;
  }
  if (id === 'endless') {
    if (rec.endlessBestWave > 0) return `Wave ${rec.endlessBestWave} · ${rec.endlessBestScore}`;
    return null;
  }
  if (id === 'speedrun') {
    return rec.speedrunBestSec !== null ? `Best ${formatRunClock(rec.speedrunBestSec)}` : null;
  }
  if (rec.bestScore > 0) return `High ${rec.bestScore}`;
  return null;
}

export function TitleScreen({
  settings,
  onStartMode,
  onLoadSlot,
  onOpenSettings,
}: TitleScreenProps) {
  const [selectedMode, setSelectedMode] = useState<GameModeId>('story');
  const [difficulty, setDifficulty] = useState<DifficultyId>('normal');
  const [showSlots, setShowSlots] = useState(false);
  const [slots, setSlots] = useState<SaveSlotSummary[]>(() => listSaveSlotSummaries());
  const records = loadRecords();

  const latestSlot = [...slots]
    .filter((s) => !s.empty)
    .sort((a, b) => b.lastSavedAt - a.lastSavedAt)[0];

  const effectiveProfile = resolveEffectiveProfile(settings);
  const labels = getControlLabels(effectiveProfile, settings.keyScheme);
  const activeModeDef = GAME_MODES.find((m) => m.id === selectedMode) ?? GAME_MODES[0];

  const refreshSlots = () => setSlots(listSaveSlotSummaries());

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between overflow-hidden bg-[#0e1418]">
      {/* Illustrated Key-Art Backdrop */}
      <img
        src={PORTRAITS.titleBg}
        alt="Shardbound Hero gazing over the floating sky kingdom, ancient ruins, and valley"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Twilight scrim for crisp contrast across desktop & mobile */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(100deg, rgba(10,16,22,0.88) 0%, rgba(10,16,22,0.68) 46%, rgba(10,16,22,0.28) 78%, rgba(10,16,22,0.45) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
        style={{ background: 'linear-gradient(to top, rgba(9,14,19,0.92), transparent)' }}
      />

      {/* Top-right Controls & Platform Badge */}
      <div className="relative z-10 flex items-center justify-end gap-2 px-4 pt-3 sm:px-10 sm:pt-4">
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open Controls and Settings"
          className="flex items-center gap-1.5 rounded-sm border border-[#f3ede0]/25 bg-[#121a20]/88 px-3 py-1.5 text-xs font-semibold text-[#f3ede0] shadow-md transition hover:border-[#f2c977]"
        >
          <Settings className="h-3.5 w-3.5 text-[#f2c977]" />
          <span>Controls · {effectiveProfile.toUpperCase()}</span>
        </button>
      </div>

      {/* Main Content */}
      <main className="relative z-10 flex flex-1 items-center overflow-y-auto px-5 py-2 sm:px-12 lg:px-16">
        <div className="grid w-full max-w-5xl grid-cols-1 items-center gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* Left Column: Emblem, Difficulty, Primary Actions */}
          <div className="flex flex-col items-start gap-4">
            <ShardboundEmblem className="w-[270px] sm:w-[390px] -ml-1" />

            {/* Difficulty selector */}
            <div className="flex flex-col gap-1.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b6b0a2]">
                Difficulty
              </div>
              <div className="flex items-center gap-1 rounded-xs border border-[#f3ede0]/16 bg-[#0e1418]/85 p-1">
                {DIFFICULTIES.map((d) => {
                  const active = difficulty === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDifficulty(d.id)}
                      className={`px-3.5 py-1 text-xs font-bold tracking-wide transition ${
                        active
                          ? 'text-[#0e1418]'
                          : 'text-[#cfc9b8] hover:text-white'
                      }`}
                      style={active ? { backgroundColor: d.accentColor } : undefined}
                    >
                      {d.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex w-full max-w-[300px] flex-col gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={() => onStartMode(selectedMode, difficulty, latestSlot ? latestSlot.slotIndex : 0)}
                className="group flex items-center justify-center gap-2.5 rounded-sm border border-[#f2c977]/85 bg-[#d4a24c] px-6 py-3 text-sm font-bold tracking-wider text-[#0e1418] uppercase shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition hover:bg-[#f2c977] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c977]"
              >
                <Play className="h-4 w-4 fill-current" />
                Play {activeModeDef.shortLabel}
              </button>

              {latestSlot && selectedMode === 'story' && (
                <button
                  type="button"
                  onClick={() => onLoadSlot(latestSlot.slotIndex)}
                  className="flex items-center justify-between rounded-sm border border-[#67e8f9]/45 bg-[#121c24]/90 px-4 py-2.5 text-left text-xs font-semibold text-[#f3ede0] shadow-[0_6px_18px_rgba(0,0,0,0.4)] transition hover:border-[#67e8f9] hover:bg-[#182834]"
                >
                  <span>Continue Journey</span>
                  <span className="text-[11px] font-medium text-[#7dd3fc] tabular-nums">
                    Lv. {latestSlot.level} · {latestSlot.shards}/3 Shards
                  </span>
                </button>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    refreshSlots();
                    setShowSlots(true);
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-sm border border-[#f3ede0]/25 bg-[#11191f]/82 px-3 py-2 text-xs font-semibold text-[#e5decb] transition hover:border-[#d4a24c]/70 hover:text-white"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Save Slots
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-sm border border-[#f3ede0]/25 bg-[#11191f]/82 px-3 py-2 text-xs font-semibold text-[#e5decb] transition hover:border-[#d4a24c]/70 hover:text-white"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Controls
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: 4 Mode Selector Cards */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f2c977]">
                Select Game Mode
              </span>
              {records.bestCombo > 1 && (
                <span className="flex items-center gap-1 text-[11px] font-semibold text-[#67e8f9] tabular-nums">
                  <Trophy className="h-3 w-3" /> Max Combo x{records.bestCombo}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {GAME_MODES.map((m) => {
                const selected = selectedMode === m.id;
                const rec = getModeRecordBadge(m.id, records);
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-mode={m.id}
                    onClick={() => setSelectedMode(m.id)}
                    className={`flex flex-col items-start justify-between gap-1.5 border p-2.5 sm:p-3.5 text-left transition ${
                      selected
                        ? 'bg-[#192631]/95 shadow-[0_8px_22px_rgba(0,0,0,0.45)]'
                        : 'border-[#f3ede0]/16 bg-[#10181f]/82 hover:bg-[#16222c]/90'
                    }`}
                    style={{
                      borderColor: selected ? m.accentColor : undefined,
                    }}
                  >
                    <div className="w-full">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.12em] truncate"
                          style={{ color: m.accentColor }}
                        >
                          {m.badgeText}
                        </span>
                        <ModeIcon id={m.id} color={m.accentColor} />
                      </div>
                      <h3 className="mt-1 font-display text-sm sm:text-base font-bold text-[#f3ede0] leading-tight">
                        {m.name}
                      </h3>
                      <p className="mt-0.5 text-[10px] sm:text-[11px] leading-snug text-[#c5bfb0] line-clamp-2">
                        {m.tagline}
                      </p>
                    </div>
                    {rec ? (
                      <div className="flex items-center gap-1 text-[10px] font-semibold text-[#f2c977] tabular-nums">
                        <Trophy className="h-3 w-3" /> {rec}
                      </div>
                    ) : (
                      <div className="text-[10px] font-medium text-[#7e8b95]">
                        {selected ? 'Selected' : 'Tap to choose'}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom control hint line adapted to PC / Mac / Mobile / Tablet */}
      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-5 pb-3.5 pt-1 sm:px-12 lg:px-16 text-[10px] sm:text-[11px] text-[#d6cfbe] hud-text-shadow">
        <p className="tracking-wide truncate max-w-full">{labels.hintLine}</p>
        <span className="hidden md:inline text-[#b6b0a2]">
          9 Regions · 9 Dungeons · 6 Story Acts · 4 Modes
        </span>
      </footer>

      {/* Save Slots Modal */}
      {showSlots && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Save Slots"
        >
          <div className="w-full max-w-lg border border-[#d4a24c]/40 bg-[#141d23] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-[#f3ede0]/12 pb-3">
              <h2 className="font-display text-xl font-bold text-[#f2c977]">Save Slots</h2>
              <button
                type="button"
                onClick={() => setShowSlots(false)}
                className="rounded-sm border border-[#f3ede0]/20 px-3 py-1 text-xs font-medium text-[#e5decb] hover:border-[#d4a24c]"
              >
                Close
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {slots.map((slot) => (
                <div
                  key={slot.slotIndex}
                  className="flex flex-wrap items-center justify-between gap-3 border border-[#f3ede0]/12 bg-[#1b2730] px-4 py-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#f3ede0]">
                      Slot {slot.slotIndex + 1} · {slot.empty ? 'Empty' : slot.regionName}
                    </div>
                    {slot.empty ? (
                      <div className="text-xs text-[#9aa4ad]">Begin a fresh journey in Whispering Woods.</div>
                    ) : (
                      <div className="mt-0.5 text-xs text-[#b6b0a2] tabular-nums">
                        Lv. {slot.level} · {slot.gold} Gold · {slot.shards}/3 Shards · {slot.rescuedCount}/4 Heroes · {formatPlayTime(slot.playTimeSec)}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {!slot.empty ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onLoadSlot(slot.slotIndex)}
                          className="rounded-sm bg-[#38bdf8] px-3.5 py-1.5 text-xs font-bold text-[#0e1418] hover:bg-[#7dd3fc]"
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete Save Slot ${slot.slotIndex + 1}`}
                          onClick={() => {
                            deleteSaveSlot(slot.slotIndex);
                            refreshSlots();
                          }}
                          className="rounded-sm border border-[#d94a4a]/40 p-1.5 text-[#f08b8b] hover:bg-[#d94a4a]/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onStartMode('story', difficulty, slot.slotIndex)}
                        className="rounded-sm bg-[#d4a24c] px-3.5 py-1.5 text-xs font-bold text-[#0e1418] hover:bg-[#f2c977]"
                      >
                        Start Here
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
