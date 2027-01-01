import { RotateCcw, Settings, Trophy } from 'lucide-react';
import { MODE_MAP } from '../game/data/modes';
import { formatPlayTime, formatRunClock } from '../game/engine/save';
import type { CombatSnapshot } from '../game/types';

interface PauseModalProps {
  snap: CombatSnapshot;
  onResume: () => void;
  onQuickSave: () => void;
  onOpenJournal: () => void;
  onOpenSettings: () => void;
  onRestartDefeat: () => void;
  onContinueVictory: () => void;
  onReplayMode: () => void;
  onRewardedRevive?: () => void;
  onReturnTitle: () => void;
}

const GRADE_COLORS: Record<'S' | 'A' | 'B' | 'C', string> = {
  S: '#facc15',
  A: '#67e8f9',
  B: '#34d399',
  C: '#cfc9b8',
};

export function PauseModal({
  snap,
  onResume,
  onQuickSave,
  onOpenJournal,
  onOpenSettings,
  onRestartDefeat,
  onContinueVictory,
  onReplayMode,
  onRewardedRevive,
  onReturnTitle,
}: PauseModalProps) {
  const s = snap.saveState;
  const sum = snap.runSummary;
  const isArcade = snap.mode !== 'story';
  const modeDef = MODE_MAP[snap.mode];

  // Arcade Victory / Defeat Summary Screen
  if (snap.screen === 'gameover' && isArcade && sum) {
    const gColor = GRADE_COLORS[sum.grade];
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Run Summary"
      >
        <div className="w-full max-w-lg border border-[#d4a24c]/55 bg-[#121a20] p-7 text-center shadow-2xl">
          <div className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: modeDef.accentColor }}>
            {modeDef.name} · {sum.difficulty}
          </div>
          <h2 className="mt-1 font-display text-3xl font-bold text-[#f3ede0]">
            {sum.victory ? 'Run Complete!' : 'Challenge Ended'}
          </h2>

          {sum.isNewBest && (
            <div className="mt-2 inline-flex items-center gap-1.5 border border-[#facc15]/50 bg-[#272210] px-3 py-1 text-xs font-bold text-[#facc15]">
              <Trophy className="h-3.5 w-3.5" />
              {sum.bestLabel ?? 'New Personal Best!'}
            </div>
          )}

          {/* Big Rank Grade */}
          <div className="my-5 flex items-center justify-center gap-6">
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#9ea7af]">Rank</span>
              <span
                className="font-display text-6xl font-bold leading-none drop-shadow-lg"
                style={{ color: gColor }}
              >
                {sum.grade}
              </span>
            </div>
            <div className="h-14 w-px bg-[#f3ede0]/14" />
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-left text-xs tabular-nums">
              <div>
                <div className="text-[#9ea7af]">Score</div>
                <div className="text-base font-bold text-[#f2c977]">{sum.score}</div>
              </div>
              <div>
                <div className="text-[#9ea7af]">Time</div>
                <div className="text-base font-bold text-[#67e8f9]">{formatRunClock(sum.runTimeSec)}</div>
              </div>
              <div>
                <div className="text-[#9ea7af]">Max Combo</div>
                <div className="text-sm font-bold text-[#f3ede0]">x{sum.maxCombo}</div>
              </div>
              <div>
                <div className="text-[#9ea7af]">
                  {sum.mode === 'speedrun' ? 'Evades' : 'Reached'}
                </div>
                <div className="text-sm font-bold text-[#34d399]">
                  {sum.mode === 'speedrun'
                    ? `${sum.evades}`
                    : sum.totalWaves > 0
                    ? `${sum.waveReached}/${sum.totalWaves}`
                    : `Wave ${sum.waveReached}`}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {!sum.victory && snap.pokiSdkAvailable && onRewardedRevive && (
              <button
                type="button"
                onClick={onRewardedRevive}
                className="rounded-xs bg-[#34d399] px-5 py-2.5 text-sm font-bold text-[#0e1418] hover:bg-[#6ee7b7]"
              >
                Watch Ad · Revive
              </button>
            )}
            <button
              type="button"
              data-start="true"
              onClick={onReplayMode}
              className="flex items-center gap-2 rounded-xs bg-[#d4a24c] px-6 py-2.5 text-sm font-bold text-[#0e1418] hover:bg-[#f2c977]"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="rounded-xs border border-[#f3ede0]/25 px-5 py-2.5 text-sm font-semibold text-[#e5decb] hover:border-[#d4a24c]"
            >
              Change Mode
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Story Saga Victory Ending
  if (snap.screen === 'gameover' && snap.outcome === 'victory' && snap.ending) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Victory Ending"
      >
        <div className="w-full max-w-xl border border-[#f2c977]/65 bg-[#121a20] p-7 text-center shadow-2xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#7dd3fc]">
            {snap.ending.subtitle}
          </div>
          <h2
            className="mt-1 font-display text-3xl font-bold"
            style={{ color: snap.ending.accent }}
          >
            {snap.ending.title}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#e5decb]">{snap.ending.epilogue}</p>

          <div className="mt-6 grid grid-cols-4 gap-3 border-y border-[#f3ede0]/12 py-4 text-xs tabular-nums">
            <div>
              <div className="text-[#9ea7af]">Time</div>
              <div className="mt-0.5 text-base font-bold text-[#f3ede0]">
                {formatPlayTime(s.playTimeSec)}
              </div>
            </div>
            <div>
              <div className="text-[#9ea7af]">Heroes</div>
              <div className="mt-0.5 text-base font-bold text-[#f2c977]">
                {s.rescuedHeroes.length}/4
              </div>
            </div>
            <div>
              <div className="text-[#9ea7af]">Regions</div>
              <div className="mt-0.5 text-base font-bold text-[#7dd3fc]">
                {s.discoveredRegions.length}/9
              </div>
            </div>
            <div>
              <div className="text-[#9ea7af]">Grade</div>
              <div
                className="mt-0.5 text-base font-bold"
                style={{ color: sum ? GRADE_COLORS[sum.grade] : '#facc15' }}
              >
                {sum?.grade ?? 'S'}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onContinueVictory}
              className="rounded-xs bg-[#d4a24c] px-6 py-2.5 text-sm font-bold text-[#0e1418] hover:bg-[#f2c977]"
            >
              Continue Exploring
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="rounded-xs border border-[#f3ede0]/25 px-5 py-2.5 text-sm font-semibold text-[#e5decb] hover:border-[#d4a24c]"
            >
              Return to Title
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Story Saga Defeat Screen
  if (snap.screen === 'gameover' && snap.outcome === 'defeat') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Defeated"
      >
        <div className="w-full max-w-md border border-[#d94a4a]/60 bg-[#14181d] p-7 text-center shadow-2xl">
          <h2 className="font-display text-3xl font-bold text-[#f08b8b]">Fallen in Battle</h2>
          <p className="mt-2 text-xs text-[#cfc9b8]">
            Your gear, inventory, rescued heroes, and discovered regions remain safely preserved.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3 border-y border-[#f3ede0]/12 py-3.5 text-xs tabular-nums">
            <div>
              <div className="text-[#9ea7af]">Level</div>
              <div className="mt-0.5 text-base font-bold text-[#f3ede0]">{s.level}</div>
            </div>
            <div>
              <div className="text-[#9ea7af]">Shards</div>
              <div className="mt-0.5 text-base font-bold text-[#7dd3fc]">
                {s.resources.shards}/3
              </div>
            </div>
            <div>
              <div className="text-[#9ea7af]">Max Combo</div>
              <div className="mt-0.5 text-base font-bold text-[#f2c977]">x{snap.maxCombo}</div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onRestartDefeat}
              className="rounded-xs bg-[#d4a24c] px-6 py-2.5 text-sm font-bold text-[#0e1418] hover:bg-[#f2c977]"
            >
              Revive at Camp
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="rounded-xs border border-[#f3ede0]/25 px-5 py-2.5 text-sm font-semibold text-[#e5decb] hover:border-[#d4a24c]"
            >
              Title Screen
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Pause Menu
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Game Paused"
    >
      <div className="w-full max-w-sm border border-[#d4a24c]/45 bg-[#121a20] p-6 shadow-2xl">
        <div className="text-center">
          <div className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: modeDef.accentColor }}>
            {modeDef.name} · {snap.difficulty}
          </div>
          <h2 className="font-display text-2xl font-bold text-[#f2c977]">Paused</h2>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-[#f3ede0]/12 py-3 text-center text-xs tabular-nums">
          <div>
            <div className="text-[#9ea7af]">{isArcade ? 'Score' : 'Lv.'}</div>
            <div className="font-bold text-[#f2c977]">{isArcade ? snap.score : s.level}</div>
          </div>
          <div>
            <div className="text-[#9ea7af]">{isArcade ? 'Combo' : 'Gold'}</div>
            <div className="font-bold text-[#f3ede0]">{isArcade ? `x${snap.maxCombo}` : s.resources.gold}</div>
          </div>
          <div>
            <div className="text-[#9ea7af]">{isArcade ? 'Clock' : 'Playtime'}</div>
            <div className="font-bold text-[#7dd3fc]">
              {isArcade ? formatRunClock(snap.runTimeSec) : formatPlayTime(s.playTimeSec)}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onResume}
            className="w-full rounded-xs bg-[#d4a24c] py-2.5 text-sm font-bold text-[#0e1418] hover:bg-[#f2c977]"
          >
            Resume {isArcade ? modeDef.shortLabel : 'Adventure'}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex w-full items-center justify-center gap-2 rounded-xs border border-[#67e8f9]/45 bg-[#15242d] py-2 text-xs font-semibold text-[#93e0ff] hover:border-[#67e8f9]"
          >
            <Settings className="h-3.5 w-3.5" />
            Controls &amp; Settings (PC / Mac / Touch)
          </button>
          <button
            type="button"
            onClick={onOpenJournal}
            className="w-full rounded-xs border border-[#f3ede0]/25 bg-[#19242c] py-2 text-xs font-semibold text-[#f3ede0] hover:border-[#d4a24c]"
          >
            Open Inventory &amp; Journal
          </button>
          {isArcade ? (
            <button
              type="button"
              onClick={onReplayMode}
              className="flex w-full items-center justify-center gap-1.5 rounded-xs border border-[#f2c977]/35 bg-[#231d12] py-2 text-xs font-semibold text-[#f2c977] hover:border-[#f2c977]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart Run
            </button>
          ) : (
            <button
              type="button"
              onClick={onQuickSave}
              className="w-full rounded-xs border border-[#34d399]/40 bg-[#142620] py-2 text-xs font-semibold text-[#8ef0c5] hover:bg-[#1b342b]"
            >
              Save Progress (Slot {s.slotIndex + 1})
            </button>
          )}
          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full rounded-xs border border-[#f3ede0]/18 py-2 text-xs font-semibold text-[#cfc9b8] hover:border-[#d4a24c] hover:text-white"
          >
            {isArcade ? 'Return to Mode Select' : 'Save & Return to Title'}
          </button>
        </div>
      </div>
    </div>
  );
}
