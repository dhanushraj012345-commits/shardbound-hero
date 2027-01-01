import { useState } from 'react';
import { BookOpen, Check, Lock, ScrollText, Shield, Skull, Sparkles, Trophy, Users } from 'lucide-react';
import { ACHIEVEMENTS } from '../game/data/achievements';
import {
  DUNGEONS,
  DUNGEON_ORDER,
  ENDINGS,
  ENEMIES,
  EQUIPMENT,
  HEROES,
  REGIONS,
} from '../game/data/content';
import { HERO_TALES } from '../game/data/modes';
import { LORE_ENTRIES, STORY_CHAPTERS } from '../game/data/story';
import { getActiveStoryChapter, getChapterStatus, resolveEnding } from '../game/engine/rules';
import { loadRecords } from '../game/engine/save';
import type { EndingId, PersistentWorldState } from '../game/types';

type SagaSection = 'acts' | 'dungeons' | 'tales' | 'codex' | 'achievements' | 'endings';

interface SagaPanelProps {
  saveState: PersistentWorldState;
}

const ENDING_ORDER: EndingId[] = [
  'dawn_of_reunion',
  'crown_of_embers',
  'breaker_of_chains',
  'keeper_of_echoes',
  'lone_shardbearer',
];

export function SagaPanel({ saveState: s }: SagaPanelProps) {
  const [section, setSection] = useState<SagaSection>('acts');
  const [codexFilter, setCodexFilter] = useState<'all' | 'unlocked' | 'break' | 'fallen'>('all');
  const [selectedLoreId, setSelectedLoreId] = useState<string | null>(
    s.discoveredLore[0] ?? null,
  );

  const activeChapter = getActiveStoryChapter(s);
  const predictedEnding = resolveEnding(s);
  const totalBond = Object.values(s.heroBonds).reduce((a, b) => a + b, 0);

  const filteredLore = LORE_ENTRIES.filter((entry) => {
    const read = s.discoveredLore.includes(entry.id);
    if (codexFilter === 'unlocked') return read;
    if (codexFilter === 'break') return entry.themeTag === 'The Break';
    if (codexFilter === 'fallen') return entry.themeTag === 'The Fallen One' || entry.themeTag === 'Ash & Betrayal';
    return true;
  });

  const selectedLore =
    LORE_ENTRIES.find((l) => l.id === selectedLoreId && s.discoveredLore.includes(l.id)) ??
    LORE_ENTRIES.find((l) => s.discoveredLore.includes(l.id)) ??
    null;

  return (
    <div className="flex flex-col gap-4">
      {/* Saga Banner Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#d4a24c]/35 bg-[#0e151a] p-4">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d4a24c]">
            The Shardbound Saga
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[#f3ede0]">
            {activeChapter.chapter.title}
          </h3>
          <p className="mt-0.5 text-xs text-[#b6b0a2] max-w-2xl">
            {activeChapter.chapter.summary}
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs tabular-nums">
          <div className="text-right">
            <div className="text-[#9ea7af]">Chapters</div>
            <div className="font-display text-base font-bold text-[#f2c977]">
              {STORY_CHAPTERS.filter((c) => getChapterStatus(s, c).completed).length}/{STORY_CHAPTERS.length}
            </div>
          </div>
          <div className="h-8 w-px bg-[#f3ede0]/12" />
          <div className="text-right">
            <div className="text-[#9ea7af]">Dungeons</div>
            <div className="font-display text-base font-bold text-[#67e8f9]">
              {s.clearedDungeons.length}/{DUNGEON_ORDER.length}
            </div>
          </div>
          <div className="h-8 w-px bg-[#f3ede0]/12" />
          <div className="text-right">
            <div className="text-[#9ea7af]">Chronicles</div>
            <div className="font-display text-base font-bold text-[#a78bfa]">
              {s.discoveredLore.length}/{LORE_ENTRIES.length}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-1 bg-[#0e1418] p-1">
        {(
          [
            { id: 'acts', label: 'Story Acts (6)', icon: <ScrollText className="h-3.5 w-3.5" /> },
            { id: 'dungeons', label: 'Themed Dungeons (9)', icon: <Skull className="h-3.5 w-3.5" /> },
            { id: 'tales', label: 'Hero Tales (4)', icon: <Users className="h-3.5 w-3.5" /> },
            { id: 'codex', label: 'Lore Codex (12)', icon: <BookOpen className="h-3.5 w-3.5" /> },
            { id: 'achievements', label: 'Achievements (10)', icon: <Trophy className="h-3.5 w-3.5" /> },
            { id: 'endings', label: 'Endings & Alignment', icon: <Sparkles className="h-3.5 w-3.5" /> },
          ] as Array<{ id: SagaSection; label: string; icon: React.ReactNode }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold ${
              section === item.id
                ? 'bg-[#d4a24c] text-[#0e1418]'
                : 'text-[#b6b0a2] hover:bg-[#1a252e] hover:text-white'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* 1. STORY ACTS */}
      {section === 'acts' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {STORY_CHAPTERS.map((ch) => {
            const st = getChapterStatus(s, ch);
            const pct = Math.min(100, (st.progress / Math.max(1, st.total)) * 100);
            const hero = ch.heroId ? HEROES[ch.heroId] : null;
            return (
              <div
                key={ch.id}
                className={`flex flex-col justify-between gap-3 border p-4 ${
                  st.completed
                    ? 'border-[#34d399]/40 bg-[#12201d]/80'
                    : st.unlocked
                    ? 'bg-[#162028]'
                    : 'border-[#f3ede0]/10 bg-[#11181e] opacity-80'
                }`}
                style={{
                  borderColor: !st.completed && st.unlocked ? `${ch.accentColor}66` : undefined,
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: ch.accentColor }}
                      >
                        {ch.themeTag}
                      </span>
                      <h4 className="font-display text-base font-bold text-[#f3ede0]">{ch.title}</h4>
                    </div>
                    <span
                      className={`flex items-center gap-1 text-[11px] font-semibold ${
                        st.completed
                          ? 'text-[#34d399]'
                          : st.unlocked
                          ? 'text-[#f2c977]'
                          : 'text-[#73808a]'
                      }`}
                    >
                      {st.completed ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Complete
                        </>
                      ) : st.unlocked ? (
                        `Active · ${st.progress}/${st.total}`
                      ) : (
                        <>
                          <Lock className="h-3 w-3" /> Uncharted
                        </>
                      )}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#d4cebe]">
                    {st.unlocked ? ch.chronicle : ch.summary}
                  </p>

                  <div className="mt-3 h-1.5 w-full overflow-hidden bg-[#0e1418]">
                    <div
                      className="h-full"
                      style={{ width: `${pct}%`, backgroundColor: st.completed ? '#34d399' : ch.accentColor }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-[#f3ede0]/10 pt-2.5 text-[11px] text-[#9ea7af]">
                  <span>
                    Regions:{' '}
                    <strong className="text-[#e5decb]">
                      {ch.regions.map((r) => REGIONS[r].name).join(', ')}
                    </strong>
                  </span>
                  <span>
                    Dungeons:{' '}
                    <strong style={{ color: ch.accentColor }}>
                      {ch.dungeons.map((d) => DUNGEONS[d].name).join(', ')}
                    </strong>
                  </span>
                  {hero && (
                    <span>
                      Hero:{' '}
                      <strong className={s.rescuedHeroes.includes(hero.id) ? 'text-[#34d399]' : 'text-[#e5decb]'}>
                        {hero.name}
                      </strong>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. THEMED DUNGEONS ATLAS */}
      {section === 'dungeons' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {DUNGEON_ORDER.map((dId) => {
            const d = DUNGEONS[dId];
            const boss = ENEMIES[d.bossId];
            const cleared = s.clearedDungeons.includes(dId);
            const region = REGIONS[d.regionId];
            const relic = d.rewardEquipmentId ? EQUIPMENT[d.rewardEquipmentId] : null;
            return (
              <div
                key={dId}
                className="flex flex-col justify-between gap-3 border bg-[#162028] p-4"
                style={{ borderColor: cleared ? 'rgba(52, 211, 153, 0.45)' : `${d.accentColor}44` }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: d.accentColor }}
                      >
                        {d.themeLabel} · {d.layoutStyle}
                      </span>
                      <h4 className="font-display text-sm font-bold text-[#f3ede0]">{d.name}</h4>
                      <p className="text-[11px] text-[#9ea7af]">{d.subtitle}</p>
                    </div>
                    <span
                      className={`shrink-0 text-[11px] font-semibold ${
                        cleared ? 'text-[#34d399]' : 'text-[#f2c977]'
                      }`}
                    >
                      {cleared ? 'Cleared' : `Lv. ${d.recommendedLevel}+`}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#c5bfb0]">{d.loreSummary}</p>

                  <div className="mt-3 flex flex-col gap-1 border-t border-[#f3ede0]/10 pt-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#9ea7af]">Region</span>
                      <span className="text-[#e5decb]">{region.name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#9ea7af]">Boss</span>
                      <span className="font-semibold text-[#fca5a5]">{boss.name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#9ea7af]">Key Reward</span>
                      <span className="font-semibold" style={{ color: d.rewardShard ? '#67e8f9' : '#f2c977' }}>
                        {d.rewardShard ? 'Realm Shard' : relic ? relic.name : 'Treasure Hoard'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2b. HERO SIDE TALES */}
      {section === 'tales' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {HERO_TALES.map((tale) => {
            const hero = HEROES[tale.heroId];
            const rescued = s.rescuedHeroes.includes(tale.heroId);
            const bond = s.heroBonds[tale.heroId] ?? 0;
            return (
              <article
                key={tale.id}
                className="flex flex-col gap-3 border bg-[#162028] p-4"
                style={{ borderColor: rescued ? `${tale.accentColor}88` : 'rgba(243,237,224,0.14)' }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="h-14 w-14 shrink-0 overflow-hidden rounded-sm border bg-[#0e1418]"
                    style={{ borderColor: `${tale.accentColor}80` }}
                  >
                    <img
                      src={hero.portrait}
                      alt={hero.name}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover ${tale.heroId === 'kaelen' ? 'scale-[1.18]' : ''}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: tale.accentColor }}
                      >
                        {tale.themeTag}
                      </span>
                      <span className={`text-[11px] font-semibold ${rescued ? 'text-[#34d399]' : 'text-[#9ea7af]'}`}>
                        {rescued ? `Rescued · Bond ${bond}` : 'Awaiting Rescue'}
                      </span>
                    </div>
                    <h4 className="font-display text-base font-bold text-[#f3ede0]">{tale.title}</h4>
                    <div className="text-[11px] text-[#b6b0a2]">{hero.name} · {hero.title}</div>
                  </div>
                </div>

                <blockquote
                  className="border-l-2 pl-3 text-xs italic text-[#f2c977]"
                  style={{ borderColor: tale.accentColor }}
                >
                  “{tale.excerpt}”
                </blockquote>

                <div className="space-y-2 text-xs leading-relaxed text-[#d4cebe]">
                  {tale.chapters.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="border-t border-[#f3ede0]/10 pt-2 text-[11px] text-[#9ea7af]">
                  Companion Boon: <strong className="text-[#e5decb]">{tale.bondBonusLabel}</strong>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 3. LORE CODEX */}
      {section === 'codex' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-1 bg-[#0e1418] p-1">
              {(
                [
                  { id: 'all', label: 'All Chronicles' },
                  { id: 'unlocked', label: 'Unlocked' },
                  { id: 'break', label: 'The Break' },
                  { id: 'fallen', label: 'The Fallen One' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCodexFilter(f.id)}
                  className={`px-2.5 py-1 text-xs font-semibold ${
                    codexFilter === f.id ? 'bg-[#d4a24c] text-[#0e1418]' : 'text-[#b6b0a2] hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredLore.map((entry) => {
                const read = s.discoveredLore.includes(entry.id);
                const selected = selectedLore?.id === entry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setSelectedLoreId(entry.id)}
                    className={`flex flex-col items-start gap-1 border p-3 text-left transition ${
                      selected
                        ? 'border-[#f2c977] bg-[#1d2b35]'
                        : read
                        ? 'border-[#f3ede0]/16 bg-[#162028] hover:border-[#d4a24c]/60'
                        : 'border-[#f3ede0]/8 bg-[#11181e] opacity-75'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
                      <span style={{ color: read ? entry.accentColor : '#6e7a84' }}>
                        {entry.themeTag}
                      </span>
                      <span className={read ? 'text-[#34d399]' : 'text-[#6e7a84]'}>
                        {read ? 'Read' : 'Hidden'}
                      </span>
                    </div>
                    <div className="font-display text-xs font-bold text-[#f3ede0]">
                      {read ? entry.title : 'Unclaimed Monolith'}
                    </div>
                    <div className="text-[11px] text-[#9ea7af]">{entry.locationLabel}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border border-[#d4a24c]/35 bg-[#111920] p-4">
            {selectedLore ? (
              <div className="flex flex-col gap-3">
                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: selectedLore.accentColor }}>
                  {selectedLore.themeTag}
                </div>
                <h4 className="font-display text-base font-bold text-[#f3ede0]">
                  {selectedLore.title}
                </h4>
                <blockquote
                  className="border-l-2 pl-3 text-xs italic text-[#f2c977]"
                  style={{ borderColor: selectedLore.accentColor }}
                >
                  “{selectedLore.excerpt}”
                </blockquote>
                <p className="text-xs leading-relaxed text-[#d6d0c0]">{selectedLore.body}</p>
                <div className="border-t border-[#f3ede0]/10 pt-2 text-[11px] text-[#9ea7af]">
                  Found at: {selectedLore.locationLabel}
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[180px] flex-col items-center justify-center gap-2 text-center text-xs text-[#9ea7af]">
                <BookOpen className="h-6 w-6 text-[#d4a24c]/60" />
                <p>Seek glowing stone monoliths across Whispering Woods, dungeons, and ruins to unlock Lore Chronicles.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3b. ACHIEVEMENTS */}
      {section === 'achievements' && (() => {
        const recs = loadRecords();
        const unlockedSet = new Set(s.unlockedAchievements ?? []);
        const unlockedCount = ACHIEVEMENTS.filter((a) => unlockedSet.has(a.id) || a.check(s, recs).unlocked).length;
        return (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between border border-[#d4a24c]/30 bg-[#0e151a] px-4 py-2.5 text-xs">
              <span className="font-semibold text-[#f3ede0]">Realm Achievements</span>
              <span className="font-bold text-[#f2c977] tabular-nums">
                {unlockedCount}/{ACHIEVEMENTS.length} Unlocked
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ACHIEVEMENTS.map((ach) => {
                const status = ach.check(s, recs);
                const done = unlockedSet.has(ach.id) || status.unlocked;
                const pct = Math.min(100, (status.progress / Math.max(1, status.target)) * 100);
                return (
                  <div
                    key={ach.id}
                    className={`flex flex-col gap-2 border p-3.5 ${
                      done ? 'border-[#34d399]/50 bg-[#12201d]/85' : 'border-[#f3ede0]/12 bg-[#162028]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Trophy
                          className="h-4 w-4 shrink-0"
                          style={{ color: done ? '#facc15' : '#6e7a84' }}
                        />
                        <h4 className="font-display text-sm font-bold text-[#f3ede0]">{ach.title}</h4>
                      </div>
                      <span className={`text-[11px] font-semibold tabular-nums ${done ? 'text-[#34d399]' : 'text-[#9ea7af]'}`}>
                        {done ? 'Unlocked' : `${status.progress}/${status.target}`}
                      </span>
                    </div>
                    <p className="text-xs text-[#c5bfb0]">{ach.description}</p>
                    <div className="h-1.5 w-full overflow-hidden bg-[#0e1418]">
                      <div
                        className="h-full"
                        style={{ width: `${done ? 100 : pct}%`, backgroundColor: done ? '#34d399' : ach.accentColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* 4. ENDINGS & ALIGNMENT */}
      {section === 'endings' && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="border border-[#f3ede0]/12 bg-[#162028] p-3 text-center">
              <div className="text-[11px] text-[#9ea7af]">Compassionate</div>
              <div className="font-display text-lg font-bold text-[#34d399] tabular-nums">
                {s.choiceTones.compassionate}
              </div>
            </div>
            <div className="border border-[#f3ede0]/12 bg-[#162028] p-3 text-center">
              <div className="text-[11px] text-[#9ea7af]">Determined</div>
              <div className="font-display text-lg font-bold text-[#fb923c] tabular-nums">
                {s.choiceTones.determined}
              </div>
            </div>
            <div className="border border-[#f3ede0]/12 bg-[#162028] p-3 text-center">
              <div className="text-[11px] text-[#9ea7af]">Pragmatic</div>
              <div className="font-display text-lg font-bold text-[#7dd3fc] tabular-nums">
                {s.choiceTones.pragmatic}
              </div>
            </div>
            <div className="border border-[#f3ede0]/12 bg-[#162028] p-3 text-center">
              <div className="text-[11px] text-[#9ea7af]">Hero Bond Total</div>
              <div className="font-display text-lg font-bold text-[#f2c977] tabular-nums">
                {totalBond}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {ENDING_ORDER.map((eId) => {
              const e = ENDINGS[eId];
              const achieved = s.achievedEnding === eId;
              const projected = !s.achievedEnding && predictedEnding === eId;
              return (
                <div
                  key={eId}
                  className="border bg-[#162028] p-4"
                  style={{
                    borderColor: achieved
                      ? '#34d399'
                      : projected
                      ? e.accent
                      : 'rgba(243,237,224,0.12)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-sm font-bold" style={{ color: e.accent }}>
                        {e.title}
                      </h4>
                      <div className="text-[11px] text-[#9ea7af]">{e.subtitle}</div>
                    </div>
                    <span
                      className={`flex items-center gap-1 text-[10px] font-bold uppercase ${
                        achieved
                          ? 'text-[#34d399]'
                          : projected
                          ? 'text-[#f2c977]'
                          : 'text-[#6e7a84]'
                      }`}
                    >
                      <Shield className="h-3 w-3" />
                      {achieved ? 'Achieved' : projected ? 'Current Path' : 'Locked'}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#c5bfb0]">{e.epilogue}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
