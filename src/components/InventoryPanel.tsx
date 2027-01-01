import { useMemo, useState } from 'react';
import { ArrowUpRight, Hammer, Plus, Search, Trash2 } from 'lucide-react';
import { EQUIPMENT, RARITY_COLORS, RESOURCES } from '../game/data/content';
import {
  buildUnifiedInventory,
  getEquipmentEffectiveStats,
  getEquippedItem,
  getItemPowerScore,
  getStatComparisonDelta,
  getUpgradeCost,
  hasResources,
} from '../game/engine/rules';
import type {
  CombatSnapshot,
  EquipmentSlot,
  ItemCategory,
  PlayerStatsAlloc,
  ResourceKey,
} from '../game/types';
import { CharmGlyph, ResourceSvg, ShieldGlyph, SwordGlyph } from './GameIcons';

interface InventoryPanelProps {
  snap: CombatSnapshot;
  onEquip: (uid: string) => string | null;
  onUnequip: (slot: EquipmentSlot) => void;
  onSalvage: (uid: string) => { ok: boolean; msg: string };
  onSellEquipment: (uid: string) => { ok: boolean; msg: string };
  onSellResource: (key: ResourceKey, qty: number) => { ok: boolean; msg: string };
  onUseConsumable: (key: ResourceKey) => { ok: boolean; msg: string };
  onUpgrade: (uid: string) => { ok: boolean; msg: string };
  onExpandBag: () => { ok: boolean; msg: string };
  onAllocateStat: (stat: keyof PlayerStatsAlloc) => boolean;
}

const CATEGORIES: Array<{ id: 'all' | ItemCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'weapon', label: 'Weapons' },
  { id: 'armour', label: 'Armour' },
  { id: 'charm', label: 'Charms' },
  { id: 'resource', label: 'Resources' },
  { id: 'consumable', label: 'Consumables' },
];

export function InventoryPanel({
  snap,
  onEquip,
  onUnequip,
  onSalvage,
  onSellEquipment,
  onSellResource,
  onUseConsumable,
  onUpgrade,
  onExpandBag,
  onAllocateStat,
}: InventoryPanelProps) {
  const s = snap.saveState;
  const [category, setCategory] = useState<'all' | ItemCategory>('all');
  const [sortBy, setSortBy] = useState<'rarity' | 'power' | 'name' | 'qty'>('rarity');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(s.equippedWeaponUid ?? s.equipment[0]?.uid ?? null);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  const items = useMemo(
    () => buildUnifiedInventory(s, { category, sortBy, search }),
    [s, category, sortBy, search],
  );

  const activeEntry = useMemo(
    () => items.find((i) => i.id === selectedId) ?? items[0] ?? null,
    [items, selectedId],
  );

  const eqWpn = getEquippedItem(s, 'weapon');
  const eqArm = getEquippedItem(s, 'armour');
  const eqChm = getEquippedItem(s, 'charm');

  const showNotice = (text: string, ok: boolean) => {
    setFeedback({ text, ok });
  };

  return (
    <div className="flex h-full flex-col gap-4 overflow-hidden">
      {/* Currency Ledger Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 border border-[#d4a24c]/25 bg-[#10171c] p-3">
        {(
          [
            { key: 'gold', label: 'Gold' },
            { key: 'scrap', label: 'Scrap' },
            { key: 'crystals', label: 'Crystals' },
            { key: 'essence', label: 'Essence' },
            { key: 'shards', label: 'Realm Shards' },
          ] as Array<{ key: ResourceKey; label: string }>
        ).map(({ key, label }) => (
          <div key={key} className="flex items-center gap-2.5 px-2">
            <ResourceSvg type={key} className="h-6 w-6 shrink-0" />
            <div className="min-w-0 leading-tight">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#9ea7af]">
                {label}
              </div>
              <div className="text-base font-bold text-[#f3ede0] tabular-nums">
                {key === 'shards' ? `${s.resources[key]}/3` : s.resources[key]}
              </div>
            </div>
          </div>
        ))}
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between border px-3 py-1.5 text-xs font-medium ${
            feedback.ok
              ? 'border-[#34d399]/40 bg-[#132620] text-[#8ef0c5]'
              : 'border-[#d94a4a]/45 bg-[#261517] text-[#fca5a5]'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main 3-Column Split: Loadout & Stats | Bag Grid | Inspector */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto journal-scroll lg:grid-cols-[240px_1fr_290px]">
        {/* Left: Equipped Loadout & Attributes */}
        <div className="flex flex-col gap-3">
          <div className="border border-[#f3ede0]/12 bg-[#141d23] p-3">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="font-display text-xs font-bold tracking-wider text-[#f2c977]">
                EQUIPPED GEAR
              </h3>
              <span className="text-[11px] text-[#9ea7af] tabular-nums">
                {s.equipment.length}/{s.bagCapacity} Bag
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {(
                [
                  { slot: 'weapon' as const, label: 'Weapon', item: eqWpn, icon: <SwordGlyph className="h-5 w-5" /> },
                  { slot: 'armour' as const, label: 'Armour', item: eqArm, icon: <ShieldGlyph className="h-5 w-5" /> },
                  { slot: 'charm' as const, label: 'Charm', item: eqChm, icon: <CharmGlyph className="h-5 w-5" /> },
                ]
              ).map(({ slot, label, item, icon }) => {
                const def = item ? EQUIPMENT[item.defId] : null;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => item && setSelectedId(item.uid)}
                    className={`flex items-center gap-2.5 border p-2 text-left transition ${
                      item && activeEntry?.id === item.uid
                        ? 'border-[#f2c977] bg-[#1e2c36]'
                        : 'border-[#f3ede0]/12 bg-[#19242c] hover:border-[#d4a24c]/60'
                    }`}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#f3ede0]/12 bg-[#0e1418]">
                      {icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase tracking-wider text-[#9ea7af]">{label}</div>
                      <div
                        className="truncate text-xs font-semibold"
                        style={{ color: def ? RARITY_COLORS[def.rarity] : '#77838c' }}
                      >
                        {def ? `${def.name}${item && item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}` : 'Empty Slot'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                const res = onExpandBag();
                showNotice(res.msg, res.ok);
              }}
              className="mt-3 flex w-full items-center justify-center gap-1.5 border border-[#d4a24c]/35 bg-[#1b2730] px-3 py-1.5 text-[11px] font-semibold text-[#f2c977] hover:bg-[#23323e]"
            >
              <Plus className="h-3.5 w-3.5" />
              Expand Bag (+8 Slots · 80g)
            </button>
          </div>

          {/* Character Stats & Point Allocation */}
          <div className="border border-[#f3ede0]/12 bg-[#141d23] p-3">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-display text-xs font-bold tracking-wider text-[#f2c977]">
                ATTRIBUTES
              </h3>
              {s.statPoints > 0 && (
                <span className="text-[11px] font-bold text-[#38bdf8] tabular-nums">
                  {s.statPoints} pts
                </span>
              )}
            </div>

            <div className="mb-2.5 grid grid-cols-2 gap-x-3 gap-y-1 border-b border-[#f3ede0]/10 pb-2 text-xs tabular-nums">
              <span className="text-[#9ea7af]">ATK <strong className="text-[#f3ede0]">{snap.atk}</strong></span>
              <span className="text-[#9ea7af]">DEF <strong className="text-[#f3ede0]">{snap.def}</strong></span>
              <span className="text-[#9ea7af]">HP <strong className="text-[#f3ede0]">{snap.maxHp}</strong></span>
              <span className="text-[#9ea7af]">SKL <strong className="text-[#f3ede0]">{snap.skillPower}</strong></span>
              <span className="text-[#9ea7af]">SPD <strong className="text-[#f3ede0]">{snap.moveSpeed}</strong></span>
              <span className="text-[#9ea7af]">HEAL <strong className="text-[#f3ede0]">{snap.healPower}</strong></span>
            </div>

            <div className="flex flex-col gap-1.5">
              {(
                [
                  { key: 'strength', label: 'Strength', hint: '+ATK' },
                  { key: 'vitality', label: 'Vitality', hint: '+HP/+DEF' },
                  { key: 'agility', label: 'Agility', hint: '+SPD/+STM' },
                  { key: 'arcana', label: 'Arcana', hint: '+SKL/+HEAL' },
                ] as Array<{ key: keyof PlayerStatsAlloc; label: string; hint: string }>
              ).map((row) => (
                <div key={row.key} className="flex items-center justify-between text-xs">
                  <span className="text-[#d6cfbe]">
                    {row.label} <span className="text-[10px] text-[#8f99a1]">{row.hint}</span>
                  </span>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="font-bold text-[#f3ede0]">{s.stats[row.key]}</span>
                    <button
                      type="button"
                      disabled={s.statPoints <= 0}
                      aria-label={`Increase ${row.label}`}
                      onClick={() => {
                        if (onAllocateStat(row.key)) showNotice(`Increased ${row.label}.`, true);
                      }}
                      className="flex h-6 w-6 items-center justify-center rounded-xs border border-[#38bdf8]/50 bg-[#182936] text-[#7dd3fc] hover:bg-[#213a4d] disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center: Filter Bar + Bag Grid */}
        <div className="flex min-h-[260px] flex-col gap-3 border border-[#f3ede0]/12 bg-[#141d23] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1 bg-[#0e1418] p-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-semibold transition ${
                    category === c.id
                      ? 'bg-[#d4a24c] text-[#0e1418]'
                      : 'text-[#b6b0a2] hover:text-white'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8e98a1]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search items..."
                  aria-label="Search inventory"
                  className="w-36 rounded-xs border border-[#f3ede0]/15 bg-[#0e1418] py-1 pl-7 pr-2 text-xs text-[#f3ede0] placeholder:text-[#707a82] focus:border-[#d4a24c] focus:outline-none"
                />
              </div>

              <select
                value={sortBy}
                aria-label="Sort inventory"
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-xs border border-[#f3ede0]/15 bg-[#0e1418] px-2 py-1 text-xs text-[#f3ede0] focus:border-[#d4a24c] focus:outline-none"
              >
                <option value="rarity">Sort: Rarity</option>
                <option value="power">Sort: Power</option>
                <option value="qty">Sort: Quantity</option>
                <option value="name">Sort: Name</option>
              </select>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-10 text-xs text-[#8f99a1]">
              No items match this filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 overflow-y-auto journal-scroll pr-1 sm:grid-cols-2">
              {items.map((entry) => {
                const isSelected = activeEntry?.id === entry.id;
                const rCol = RARITY_COLORS[entry.rarity];
                return (
                  <button
                    key={`${entry.kind}_${entry.id}`}
                    type="button"
                    onClick={() => setSelectedId(entry.id)}
                    className={`flex items-center gap-2.5 border p-2.5 text-left transition ${
                      isSelected
                        ? 'border-[#f2c977] bg-[#1f2f3b]'
                        : 'border-[#f3ede0]/12 bg-[#18222a] hover:border-[#d4a24c]/55'
                    }`}
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center border bg-[#0e1418]"
                      style={{ borderColor: `${rCol}66` }}
                    >
                      {entry.kind === 'resource' && entry.resourceKey ? (
                        <ResourceSvg type={entry.resourceKey} className="h-6 w-6" />
                      ) : entry.category === 'weapon' ? (
                        <SwordGlyph className="h-5 w-5" />
                      ) : entry.category === 'armour' ? (
                        <ShieldGlyph className="h-5 w-5" />
                      ) : (
                        <CharmGlyph className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold" style={{ color: rCol }}>
                        {entry.name}
                      </div>
                      <div className="mt-0.5 text-[10px] text-[#9ea7af] tabular-nums">
                        {entry.equipped
                          ? 'Equipped'
                          : entry.kind === 'resource'
                          ? `Qty ${entry.quantity}`
                          : `PWR ${entry.power}`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Detailed Item Inspector & Working Actions */}
        <div className="flex flex-col border border-[#f3ede0]/12 bg-[#141d23] p-4">
          {!activeEntry ? (
            <div className="flex flex-1 items-center justify-center text-xs text-[#8f99a1]">
              Select an item to inspect details.
            </div>
          ) : activeEntry.kind === 'equipment' && activeEntry.owned ? (
            (() => {
              const item = activeEntry.owned;
              const def = EQUIPMENT[item.defId];
              const stats = getEquipmentEffectiveStats(item);
              const delta = getStatComparisonDelta(s, item.uid);
              const upgradeCost = getUpgradeCost(item);
              const canUpgrade = item.upgradeLevel < 5 && hasResources(s, upgradeCost);
              const rCol = RARITY_COLORS[def.rarity];

              return (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start gap-3 border-b border-[#f3ede0]/12 pb-3">
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center border bg-[#0e1418]"
                        style={{ borderColor: rCol }}
                      >
                        {def.slot === 'weapon' ? (
                          <SwordGlyph className="h-6 w-6" />
                        ) : def.slot === 'armour' ? (
                          <ShieldGlyph className="h-6 w-6" />
                        ) : (
                          <CharmGlyph className="h-6 w-6" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-bold leading-snug" style={{ color: rCol }}>
                          {def.name}
                          {item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}
                        </h3>
                        <p className="text-[11px] capitalize text-[#9ea7af]">
                          {def.rarity} · {def.slot} · PWR {getItemPowerScore(item)}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-[#cfc9b8]">{def.description}</p>

                    <div className="flex flex-col gap-1 border-y border-[#f3ede0]/10 py-2.5 text-xs tabular-nums">
                      {(
                        [
                          { k: 'atk', label: 'Attack' },
                          { k: 'def', label: 'Defense' },
                          { k: 'maxHp', label: 'Max HP' },
                          { k: 'maxStamina', label: 'Max Stamina' },
                          { k: 'skillPower', label: 'Skill Power' },
                          { k: 'moveSpeed', label: 'Move Speed' },
                          { k: 'healBonus', label: 'Heal Power' },
                        ] as const
                      )
                        .filter(({ k }) => stats[k] > 0 || (!activeEntry.equipped && delta[k] !== 0))
                        .map(({ k, label }) => (
                          <div key={k} className="flex items-center justify-between">
                            <span className="text-[#9ea7af]">{label}</span>
                            <span className="font-semibold text-[#f3ede0]">
                              +{stats[k]}
                              {!activeEntry.equipped && delta[k] !== 0 && (
                                <span
                                  className={`ml-1.5 text-[10px] font-bold ${
                                    delta[k] > 0 ? 'text-[#34d399]' : 'text-[#f87171]'
                                  }`}
                                >
                                  ({delta[k] > 0 ? `+${delta[k]}` : delta[k]})
                                </span>
                              )}
                            </span>
                          </div>
                        ))}
                      {(stats.critChance > 0 || (!activeEntry.equipped && delta.critChance !== 0)) && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#9ea7af]">Crit Chance</span>
                          <span className="font-semibold text-[#f3ede0]">
                            +{Math.round(stats.critChance * 100)}%
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Upgrade box */}
                    {item.upgradeLevel < 5 && (
                      <div className="border border-[#d4a24c]/25 bg-[#10171c] p-2.5">
                        <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-[#f2c977]">
                          <span className="flex items-center gap-1">
                            <Hammer className="h-3.5 w-3.5" />
                            Upgrade to +{item.upgradeLevel + 1}
                          </span>
                          <span>+16% Stats</span>
                        </div>
                        <div className="mb-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] tabular-nums">
                          {Object.entries(upgradeCost).map(([rk, amt]) => {
                            const have = s.resources[rk as ResourceKey] ?? 0;
                            return (
                              <span
                                key={rk}
                                className={have >= (amt ?? 0) ? 'text-[#d6cfbe]' : 'text-[#f87171]'}
                              >
                                {RESOURCES[rk as ResourceKey].name}: {have}/{amt}
                              </span>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          disabled={!canUpgrade}
                          onClick={() => {
                            const res = onUpgrade(item.uid);
                            showNotice(res.msg, res.ok);
                          }}
                          className="w-full rounded-xs bg-[#38bdf8] py-1.5 text-xs font-bold text-[#0e1418] hover:bg-[#7dd3fc] disabled:opacity-35"
                        >
                          Upgrade Gear
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Primary Equipment Actions */}
                  <div className="flex flex-col gap-2">
                    {activeEntry.equipped ? (
                      <button
                        type="button"
                        onClick={() => {
                          onUnequip(def.slot);
                          showNotice(`Unequipped ${def.name}.`, true);
                        }}
                        className="w-full rounded-xs border border-[#f3ede0]/30 bg-[#1d2a33] py-2 text-xs font-semibold text-[#f3ede0] hover:border-[#d4a24c]"
                      >
                        Unequip
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const err = onEquip(item.uid);
                            showNotice(err ?? `Equipped ${def.name}.`, !err);
                          }}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xs bg-[#d4a24c] py-2 text-xs font-bold text-[#0e1418] hover:bg-[#f2c977]"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                          Equip {def.slot}
                        </button>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const res = onSalvage(item.uid);
                              showNotice(res.msg, res.ok);
                              if (res.ok) setSelectedId(null);
                            }}
                            className="rounded-xs border border-[#7dd3fc]/35 bg-[#15242e] py-1.5 text-[11px] font-semibold text-[#93e0ff] hover:bg-[#1e3342]"
                          >
                            Salvage (+{def.salvageScrap + item.upgradeLevel * 5} scrap)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const res = onSellEquipment(item.uid);
                              showNotice(res.msg, res.ok);
                              if (res.ok) setSelectedId(null);
                            }}
                            className="flex items-center justify-center gap-1 rounded-xs border border-[#d94a4a]/40 bg-[#261719] py-1.5 text-[11px] font-semibold text-[#fca5a5] hover:bg-[#361e21]"
                          >
                            <Trash2 className="h-3 w-3" />
                            Sell (+{Math.round(def.sellValue * (1 + item.upgradeLevel * 0.35))}g)
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })()
          ) : activeEntry.resourceKey ? (
            (() => {
              const rKey = activeEntry.resourceKey;
              const def = RESOURCES[rKey];
              const qty = s.resources[rKey] ?? 0;
              const rCol = RARITY_COLORS[def.rarity];
              return (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start gap-3 border-b border-[#f3ede0]/12 pb-3">
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center border bg-[#0e1418]"
                        style={{ borderColor: rCol }}
                      >
                        <ResourceSvg type={rKey} className="h-7 w-7" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-bold" style={{ color: rCol }}>
                          {def.name}
                        </h3>
                        <p className="text-[11px] text-[#9ea7af]">
                          {def.stackLabel} · Owned: <strong className="text-[#f3ede0] tabular-nums">{qty}</strong>
                        </p>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-[#cfc9b8]">{def.description}</p>

                    {def.healAmount && (
                      <div className="border-y border-[#f3ede0]/10 py-2 text-xs text-[#8ef0c5]">
                        Restores approx. +{def.healAmount} HP{def.staminaRestore ? ` and +${def.staminaRestore} Stamina` : ''}.
                      </div>
                    )}
                    {def.sellValue > 0 && rKey !== 'gold' && (
                      <div className="text-xs text-[#9ea7af] tabular-nums">
                        Vendor Value: <strong className="text-[#f2c977]">{def.sellValue} Gold</strong> each
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    {def.category === 'consumable' && (
                      <button
                        type="button"
                        disabled={qty <= 0}
                        onClick={() => {
                          const res = onUseConsumable(rKey);
                          showNotice(res.msg, res.ok);
                        }}
                        className="w-full rounded-xs bg-[#34d399] py-2 text-xs font-bold text-[#0e1418] hover:bg-[#6ee7b7] disabled:opacity-35"
                      >
                        Use {def.name}
                      </button>
                    )}

                    {rKey !== 'gold' && rKey !== 'shards' && def.sellValue > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={qty < 1}
                          onClick={() => {
                            const res = onSellResource(rKey, 1);
                            showNotice(res.msg, res.ok);
                          }}
                          className="rounded-xs border border-[#d4a24c]/40 bg-[#1c2420] py-1.5 text-[11px] font-semibold text-[#f2c977] hover:bg-[#273129] disabled:opacity-35"
                        >
                          Sell 1 (+{def.sellValue}g)
                        </button>
                        <button
                          type="button"
                          disabled={qty < 5}
                          onClick={() => {
                            const res = onSellResource(rKey, 5);
                            showNotice(res.msg, res.ok);
                          }}
                          className="rounded-xs border border-[#d4a24c]/40 bg-[#1c2420] py-1.5 text-[11px] font-semibold text-[#f2c977] hover:bg-[#273129] disabled:opacity-35"
                        >
                          Sell 5 (+{def.sellValue * 5}g)
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()
          ) : null}
        </div>
      </div>
    </div>
  );
}
