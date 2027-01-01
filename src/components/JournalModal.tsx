import { useState } from 'react';
import { Backpack, BookOpen, Check, Compass, Hammer, Map as MapIcon, Save, ScrollText, Trash2, Users, X } from 'lucide-react';
import {
  DUNGEONS,
  DUNGEON_ORDER,
  ENEMIES,
  HEROES,
  HERO_ORDER,
  MISSIONS,
  RARITY_COLORS,
  RECIPES,
  REGIONS,
  REGION_ORDER,
  RESOURCES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../game/data/content';
import { getMissionProgress, hasResources } from '../game/engine/rules';
import { deleteSaveSlot, formatPlayTime, listSaveSlotSummaries } from '../game/engine/save';
import type {
  CombatSnapshot,
  EquipmentSlot,
  GraphicsQuality,
  HeroId,
  PlayerStatsAlloc,
  RegionId,
  ResourceKey,
} from '../game/types';
import { InventoryPanel } from './InventoryPanel';
import { SagaPanel } from './SagaPanel';

export type JournalTab = 'saga' | 'inventory' | 'crafting' | 'missions' | 'heroes' | 'map' | 'saves';

interface JournalModalProps {
  snap: CombatSnapshot;
  initialTab: JournalTab;
  onClose: () => void;
  onEquip: (uid: string) => string | null;
  onUnequip: (slot: EquipmentSlot) => void;
  onSalvage: (uid: string) => { ok: boolean; msg: string };
  onSellEquipment: (uid: string) => { ok: boolean; msg: string };
  onSellResource: (key: ResourceKey, qty: number) => { ok: boolean; msg: string };
  onUseConsumable: (key: ResourceKey) => { ok: boolean; msg: string };
  onCraft: (recipeId: string) => { ok: boolean; msg: string };
  onUpgrade: (uid: string) => { ok: boolean; msg: string };
  onExpandBag: () => { ok: boolean; msg: string };
  onAllocateStat: (stat: keyof PlayerStatsAlloc) => boolean;
  onClaimMission: (missionId: string) => { ok: boolean; msg: string };
  onSetCompanion: (heroId: HeroId) => void;
  onFastTravel: (regionId: RegionId) => { ok: boolean; msg: string };
  onSaveSlot: (slotIndex: number) => void;
  onLoadSlot: (slotIndex: number) => void;
  onSetQuality: (q: GraphicsQuality) => void;
  onToggleMobileControls: (show: boolean) => void;
}

const TABS: Array<{ id: JournalTab; label: string; icon: React.ReactNode }> = [
  { id: 'saga', label: 'Saga', icon: <BookOpen className="h-4 w-4" /> },
  { id: 'inventory', label: 'Inventory', icon: <Backpack className="h-4 w-4" /> },
  { id: 'crafting', label: 'Crafting', icon: <Hammer className="h-4 w-4" /> },
  { id: 'missions', label: 'Missions', icon: <ScrollText className="h-4 w-4" /> },
  { id: 'heroes', label: 'Heroes', icon: <Users className="h-4 w-4" /> },
  { id: 'map', label: 'World Map', icon: <MapIcon className="h-4 w-4" /> },
  { id: 'saves', label: 'Saves', icon: <Save className="h-4 w-4" /> },
];

export function JournalModal(props: JournalModalProps) {
  const { snap, initialTab, onClose } = props;
  const s = snap.saveState;
  const [tab, setTab] = useState<JournalTab>(initialTab);
  const [craftFilter, setCraftFilter] = useState<'all' | 'weapon' | 'armour' | 'charm' | 'consumable'>('all');
  const [message, setMessage] = useState<string | null>(null);
  const [slots, setSlots] = useState(() => listSaveSlotSummaries());

  const refreshSlots = () => setSlots(listSaveSlotSummaries());

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Realm Journal"
    >
      <div className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden border border-[#d4a24c]/45 bg-[#121a20] shadow-2xl">
        {/* Top Tab Navigation Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d4a24c]/25 bg-[#0e1418] px-4 py-3">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-lg font-bold tracking-wide text-[#f2c977]">
              Realm Journal
            </h2>
            <span className="hidden text-xs text-[#9ea7af] sm:inline tabular-nums">
              Lv. {s.level} · {s.discoveredRegions.length}/9 Regions · {s.clearedDungeons.length}/{DUNGEON_ORDER.length} Dungeons · {s.discoveredLore.length}/12 Lore · {s.resources.shards}/3 Shards
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setMessage(null);
                  if (t.id === 'saves') refreshSlots();
                }}
                className={`flex items-center gap-1.5 rounded-xs px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                  tab === t.id
                    ? 'bg-[#d4a24c] text-[#0e1418]'
                    : 'text-[#cfc9b8] hover:bg-[#1a252e] hover:text-white'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}

            <button
              type="button"
              aria-label="Close Journal"
              onClick={onClose}
              className="ml-2 flex h-8 w-8 items-center justify-center rounded-xs border border-[#f3ede0]/20 text-[#e5decb] hover:border-[#d4a24c]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {message && (
          <div className="border-b border-[#34d399]/35 bg-[#12261f] px-4 py-1.5 text-xs font-medium text-[#8ef0c5]">
            {message}
          </div>
        )}

        {/* Active Tab Body */}
        <div className="min-h-0 flex-1 overflow-y-auto journal-scroll p-4">
          {tab === 'saga' && <SagaPanel saveState={s} />}

          {tab === 'inventory' && (
            <InventoryPanel
              snap={snap}
              onEquip={props.onEquip}
              onUnequip={props.onUnequip}
              onSalvage={props.onSalvage}
              onSellEquipment={props.onSellEquipment}
              onSellResource={props.onSellResource}
              onUseConsumable={props.onUseConsumable}
              onUpgrade={props.onUpgrade}
              onExpandBag={props.onExpandBag}
              onAllocateStat={props.onAllocateStat}
            />
          )}

          {tab === 'crafting' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1 bg-[#0e1418] p-1">
                  {(['all', 'weapon', 'armour', 'charm', 'consumable'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setCraftFilter(f)}
                      className={`px-3 py-1 text-xs font-semibold capitalize ${
                        craftFilter === f ? 'bg-[#d4a24c] text-[#0e1418]' : 'text-[#b6b0a2] hover:text-white'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-[#9ea7af] tabular-nums">
                  Bag: {s.equipment.length}/{s.bagCapacity} · Crafted: {s.totalCrafted}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {RECIPES.filter((r) => craftFilter === 'all' || r.category === craftFilter).map((rec) => {
                  const canCraft = hasResources(s, rec.cost);
                  return (
                    <div
                      key={rec.id}
                      className="flex flex-col justify-between gap-3 border border-[#f3ede0]/12 bg-[#162028] p-4"
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-[#f3ede0]">{rec.name}</h3>
                          <span className="text-[10px] uppercase tracking-wider text-[#9ea7af]">
                            {rec.category}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#c5bfb0]">{rec.description}</p>
                        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-[#f3ede0]/10 pt-2 text-[11px] tabular-nums">
                          {Object.entries(rec.cost).map(([rk, req]) => {
                            const have = s.resources[rk as ResourceKey] ?? 0;
                            return (
                              <span
                                key={rk}
                                className={have >= (req ?? 0) ? 'text-[#8ef0c5]' : 'text-[#f87171]'}
                              >
                                {RESOURCES[rk as ResourceKey].name}: {have}/{req}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canCraft}
                        onClick={() => {
                          const res = props.onCraft(rec.id);
                          setMessage(res.msg);
                        }}
                        className="w-full rounded-xs bg-[#d4a24c] py-2 text-xs font-bold text-[#0e1418] hover:bg-[#f2c977] disabled:bg-[#222e36] disabled:text-[#78848e]"
                      >
                        {canCraft ? 'Craft Item' : 'Insufficient Materials'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'missions' && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {MISSIONS.map((m) => {
                const progress = getMissionProgress(s, m);
                const claimed = s.claimedMissions.includes(m.id);
                const complete = progress >= m.target;
                const pct = Math.min(100, (progress / m.target) * 100);
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col justify-between gap-3 border p-4 ${
                      claimed
                        ? 'border-[#34d399]/30 bg-[#12201d]/70'
                        : complete
                        ? 'border-[#f2c977]/65 bg-[#1b2428]'
                        : 'border-[#f3ede0]/12 bg-[#162028]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#f3ede0]">{m.title}</h3>
                        <span className="text-xs font-semibold tabular-nums text-[#7dd3fc]">
                          {progress}/{m.target}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#c5bfb0]">{m.summary}</p>
                      <div className="mt-2.5 h-2 w-full overflow-hidden bg-[#0e1418]">
                        <div
                          className={`h-full ${complete ? 'bg-[#34d399]' : 'bg-[#d4a24c]'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-2 text-[11px] text-[#9ea7af] tabular-nums">
                        Rewards: +{m.rewardXp} XP
                        {Object.entries(m.rewardResources).map(
                          ([k, amt]) => ` · +${amt} ${RESOURCES[k as ResourceKey].name}`,
                        )}
                      </div>
                    </div>

                    {claimed ? (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#34d399]">
                        <Check className="h-4 w-4" />
                        Completed &amp; Claimed
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!complete}
                        onClick={() => {
                          const res = props.onClaimMission(m.id);
                          setMessage(res.msg);
                        }}
                        className="w-full rounded-xs bg-[#f2c977] py-2 text-xs font-bold text-[#0e1418] hover:bg-[#ffe0a0] disabled:bg-[#222e36] disabled:text-[#78848e]"
                      >
                        {complete ? 'Claim Reward' : 'In Progress'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'heroes' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {HERO_ORDER.map((hId) => {
                const hero = HEROES[hId];
                const rescued = s.rescuedHeroes.includes(hId);
                const isActive = s.activeCompanion === hId;
                const bond = s.heroBonds[hId] ?? 0;
                const regionName = REGIONS[hero.regionId].name;

                return (
                  <div
                    key={hId}
                    className={`flex gap-4 border p-4 ${
                      isActive
                        ? 'border-[#f2c977]/75 bg-[#1b2832]'
                        : 'border-[#f3ede0]/12 bg-[#162028]'
                    }`}
                  >
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden border border-[#d4a24c]/50 bg-[#0e1418]">
                      <img
                        src={hero.portrait}
                        alt={hero.name}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover ${hId === 'kaelen' ? 'scale-[1.18]' : ''} ${
                          rescued ? '' : 'grayscale opacity-55'
                        }`}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-[#f3ede0]">{hero.name}</h3>
                          <span className={`text-[11px] font-semibold ${rescued ? 'text-[#34d399]' : 'text-[#d4a24c]'}`}>
                            {rescued ? `Rescued · Bond ${bond}` : 'Trapped'}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#7dd3fc]">{hero.title}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#c5bfb0]">
                          {rescued ? hero.reunionSummary : `Located in ${regionName}. ${hero.backstory}`}
                        </p>
                        <p className="mt-1 text-[11px] text-[#9ea7af]">
                          Companion Skill: <strong className="text-[#e5decb]">{hero.companionBonus}</strong>
                        </p>
                      </div>

                      {rescued && (
                        <button
                          type="button"
                          disabled={isActive}
                          onClick={() => props.onSetCompanion(hId)}
                          className={`rounded-xs py-1.5 text-xs font-bold ${
                            isActive
                              ? 'border border-[#34d399]/50 bg-[#142722] text-[#8ef0c5]'
                              : 'bg-[#d4a24c] text-[#0e1418] hover:bg-[#f2c977]'
                          }`}
                        >
                          {isActive ? 'Active Companion' : 'Travel with Hero'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'map' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
              {/* Schematic Interactive 9-Region Realm Map */}
              <div className="relative aspect-square max-h-[560px] w-full overflow-hidden border border-[#d4a24c]/35 bg-[#0e1820]">
                {/* Connecting realm trails */}
                <svg
                  viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {(
                    [
                      ['whispering_woods', 'enchanted_forest'],
                      ['whispering_woods', 'golden_desert'],
                      ['whispering_woods', 'ancient_ruins'],
                      ['whispering_woods', 'forgotten_castle'],
                      ['enchanted_forest', 'frozen_mountains'],
                      ['frozen_mountains', 'forgotten_castle'],
                      ['forgotten_castle', 'volcanic_kingdom'],
                      ['volcanic_kingdom', 'golden_desert'],
                      ['enchanted_forest', 'underground_caves'],
                      ['underground_caves', 'ancient_ruins'],
                    ] as Array<[RegionId, RegionId]>
                  ).map(([a, b]) => (
                    <line
                      key={`${a}-${b}`}
                      x1={REGIONS[a].center.tx}
                      y1={REGIONS[a].center.ty}
                      x2={REGIONS[b].center.tx}
                      y2={REGIONS[b].center.ty}
                      stroke="rgba(212, 162, 76, 0.28)"
                      strokeWidth="1.2"
                      strokeDasharray="2.5 2.5"
                    />
                  ))}
                  {/* Sky bridge dotted arc */}
                  <line
                    x1={REGIONS.ancient_ruins.center.tx}
                    y1={REGIONS.ancient_ruins.center.ty}
                    x2={REGIONS.sky_kingdom.center.tx}
                    y2={REGIONS.sky_kingdom.center.ty}
                    stroke="rgba(103, 232, 249, 0.35)"
                    strokeWidth="1.1"
                    strokeDasharray="2 3"
                  />
                </svg>

                {REGION_ORDER.map((rId) => {
                  const reg = REGIONS[rId];
                  const discovered = s.discoveredRegions.includes(rId);
                  const isCurrent = !s.inDungeon && s.currentRegion === rId;
                  const leftPct = (reg.center.tx / WORLD_WIDTH) * 100;
                  const topPct = (reg.center.ty / WORLD_HEIGHT) * 100;
                  return (
                    <button
                      key={rId}
                      type="button"
                      onClick={() => {
                        const res = props.onFastTravel(rId);
                        setMessage(res.msg);
                        if (res.ok) onClose();
                      }}
                      style={{
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                        backgroundColor: discovered ? `${reg.groundColors[0]}e6` : '#18222a',
                        borderColor: isCurrent ? '#f2c977' : discovered ? reg.accentColor : '#3a4650',
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-sm border-2 px-3 py-1.5 text-center shadow-lg transition hover:scale-105"
                    >
                      {isCurrent && (
                        <span
                          aria-label="Current location"
                          className="absolute -top-2.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[#0e1418] bg-[#f2c977] shadow"
                        />
                      )}
                      <div className="text-[11px] font-bold text-white whitespace-nowrap hud-text-shadow">
                        {reg.name}
                      </div>
                      <div className="text-[10px] text-[#e5decb] whitespace-nowrap">
                        {isCurrent ? 'You are here' : discovered ? 'Fast Travel' : reg.levelRange}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Dungeon & Region Progress List */}
              <div className="flex flex-col gap-3">
                <h3 className="font-display text-sm font-bold text-[#f2c977]">
                  Themed Dungeons ({s.clearedDungeons.length}/{DUNGEON_ORDER.length})
                </h3>
                {DUNGEON_ORDER.map((dId) => {
                  const d = DUNGEONS[dId];
                  const cleared = s.clearedDungeons.includes(dId);
                  return (
                    <div
                      key={dId}
                      className="border border-[#f3ede0]/12 bg-[#162028] p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold" style={{ color: d.accentColor }}>
                          {d.name}
                        </span>
                        <span className={cleared ? 'text-[#34d399]' : 'text-[#9ea7af]'}>
                          {cleared ? 'Cleared' : `Lv. ${d.recommendedLevel}+`}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[10px] text-[#9ea7af]">
                        {d.themeLabel} · {REGIONS[d.regionId].name}
                      </div>
                      <div className="mt-0.5 text-[10px] font-medium text-[#fca5a5]">
                        Boss: {ENEMIES[d.bossId].name}
                      </div>
                    </div>
                  );
                })}

                <div className="border-t border-[#f3ede0]/10 pt-3">
                  <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#f3ede0]">
                    <Compass className="h-4 w-4 text-[#d4a24c]" />
                    Discovered Regions ({s.discoveredRegions.length}/9)
                  </h4>
                  <div className="flex flex-col gap-1 text-xs">
                    {REGION_ORDER.map((rId) => {
                      const disc = s.discoveredRegions.includes(rId);
                      return (
                        <div key={rId} className="flex items-center justify-between">
                          <span className={disc ? 'text-[#e5decb]' : 'text-[#6c7780]'}>
                            {REGIONS[rId].name}
                          </span>
                          <span className="text-[11px]" style={{ color: disc ? RARITY_COLORS.uncommon : '#6c7780' }}>
                            {disc ? 'Unlocked' : 'Undiscovered'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'saves' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
              <div className="flex flex-col gap-3">
                <h3 className="font-display text-sm font-bold text-[#f2c977]">Persistent Save Slots</h3>
                {slots.map((slot) => (
                  <div
                    key={slot.slotIndex}
                    className="flex flex-wrap items-center justify-between gap-3 border border-[#f3ede0]/12 bg-[#162028] p-4"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#f3ede0]">
                        Slot {slot.slotIndex + 1} · {slot.empty ? 'Empty' : slot.regionName}
                        {s.slotIndex === slot.slotIndex && (
                          <span className="ml-2 text-[11px] text-[#34d399]">(Active)</span>
                        )}
                      </div>
                      {!slot.empty ? (
                        <div className="mt-1 text-xs text-[#9ea7af] tabular-nums">
                          Lv. {slot.level} · {slot.gold} Gold · {slot.shards}/3 Shards · {slot.rescuedCount}/4 Heroes · {formatPlayTime(slot.playTimeSec)}
                        </div>
                      ) : (
                        <div className="mt-1 text-xs text-[#737e86]">Ready to save current progress.</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          props.onSaveSlot(slot.slotIndex);
                          refreshSlots();
                          setMessage(`Saved game to Slot ${slot.slotIndex + 1}.`);
                        }}
                        className="rounded-xs bg-[#d4a24c] px-3 py-1.5 text-xs font-bold text-[#0e1418] hover:bg-[#f2c977]"
                      >
                        Save Here
                      </button>
                      {!slot.empty && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              props.onLoadSlot(slot.slotIndex);
                              onClose();
                            }}
                            className="rounded-xs border border-[#38bdf8]/50 bg-[#152530] px-3 py-1.5 text-xs font-semibold text-[#7dd3fc] hover:bg-[#1e3444]"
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
                            className="rounded-xs border border-[#d94a4a]/40 p-1.5 text-[#fca5a5] hover:bg-[#d94a4a]/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Performance & Controls Settings */}
              <div className="border border-[#f3ede0]/12 bg-[#162028] p-4">
                <h3 className="font-display text-sm font-bold text-[#f2c977]">Display &amp; Controls</h3>
                <div className="mt-3 flex flex-col gap-3 text-xs">
                  <div>
                    <div className="mb-1.5 text-[#cfc9b8]">Graphics Quality</div>
                    <div className="grid grid-cols-3 gap-1 bg-[#0e1418] p-1">
                      {(['high', 'balanced', 'low'] as GraphicsQuality[]).map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => props.onSetQuality(q)}
                          className={`py-1 text-[11px] font-semibold capitalize ${
                            snap.quality === q ? 'bg-[#38bdf8] text-[#0e1418]' : 'text-[#9ea7af]'
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center justify-between border-t border-[#f3ede0]/10 pt-3">
                    <span className="text-[#cfc9b8]">Touch Controls Overlay</span>
                    <input
                      type="checkbox"
                      checked={snap.showMobileControls}
                      onChange={(e) => props.onToggleMobileControls(e.target.checked)}
                      className="h-4 w-4 accent-[#d4a24c]"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
