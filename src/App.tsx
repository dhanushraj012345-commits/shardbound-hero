import { useCallback, useEffect, useRef, useState } from 'react';
import { BoonPickerModal } from './components/BoonPickerModal';
import { DialogueModal } from './components/DialogueModal';
import { GameHud } from './components/GameHud';
import { JournalModal, type JournalTab } from './components/JournalModal';
import { LoadingScreen } from './components/LoadingScreen';
import { LoreModal } from './components/LoreModal';
import { MobileControls } from './components/MobileControls';
import { PauseModal } from './components/PauseModal';
import { SettingsModal } from './components/SettingsModal';
import { TitleScreen } from './components/TitleScreen';
import { PORTRAITS } from './game/data/content';
import { MODE_MAP } from './game/data/modes';
import { GameEngine } from './game/engine/gameEngine';
import { pokiSdk } from './game/engine/pokiSdk';
import { resolveEffectiveProfile } from './game/engine/settings';
import type { CombatSnapshot } from './game/types';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [snap, setSnap] = useState<CombatSnapshot | null>(null);
  const [journalTab, setJournalTab] = useState<JournalTab | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loadProgress, setLoadProgress] = useState(12);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const assets = Object.values(PORTRAITS);
    let loaded = 0;
    const doneAsset = () => {
      loaded += 1;
      if (!active) return;
      const pct = Math.min(95, 20 + Math.round((loaded / Math.max(1, assets.length)) * 75));
      setLoadProgress(pct);
    };

    const preload = Promise.all(
      assets.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => {
              doneAsset();
              resolve();
            };
            img.onerror = () => {
              doneAsset();
              resolve();
            };
            img.src = src;
          }),
      ),
    );

    const maxWait = new Promise<void>((resolve) => setTimeout(resolve, 1400));

    Promise.all([pokiSdk.init(), Promise.race([preload, maxWait])]).then(() => {
      if (!active) return;
      setLoadProgress(100);
      setReady(true);
      pokiSdk.gameLoadingFinished();
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new GameEngine(canvas, (nextSnap) => {
      setSnap(nextSnap);
    });
    engineRef.current = engine;

    // Support ?autostart=1 for automated testing and quick entry
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        const modeParam = params.get('mode');
        if (modeParam === 'boss_rush' || modeParam === 'endless' || modeParam === 'speedrun') {
          engine.startMode(modeParam, 'normal', 0);
        } else {
          engine.startNewGame(0);
        }
      }
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Global shortcut to toggle Realm Journal (I / Tab)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (k === 'i' || k === 'tab') {
        const eng = engineRef.current;
        if (!eng || !snap || settingsOpen) return;
        if (snap.screen === 'playing' && !snap.dialogue && !snap.activeLore && !snap.pendingBoons) {
          e.preventDefault();
          eng.pauseGame();
          setJournalTab('inventory');
        } else if (journalTab) {
          e.preventDefault();
          setJournalTab(null);
          eng.resumeGame();
        }
      } else if (k === 'escape') {
        if (settingsOpen) {
          e.preventDefault();
          setSettingsOpen(false);
        } else if (journalTab) {
          e.preventDefault();
          setJournalTab(null);
          engineRef.current?.resumeGame();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [snap, journalTab, settingsOpen]);

  const handleOpenJournal = useCallback((tab: JournalTab = 'inventory') => {
    engineRef.current?.pauseGame();
    setJournalTab(tab);
  }, []);

  const handleCloseJournal = useCallback(() => {
    setJournalTab(null);
    engineRef.current?.resumeGame();
  }, []);

  const handleBindMinimap = useCallback((canvas: HTMLCanvasElement | null) => {
    engineRef.current?.setMinimapCanvas(canvas);
  }, []);

  const healCount = snap
    ? snap.saveState.resources.potions +
      snap.saveState.resources.herbs +
      snap.saveState.resources.elixirs
    : 0;

  const effProfile = snap ? resolveEffectiveProfile(snap.settings) : 'pc';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0e1418]">
      {/* Isolated Full-Viewport Game Canvas */}
      <div className="absolute inset-0">
        <canvas
          ref={canvasRef}
          data-testid="game-canvas"
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </div>

      {/* Fast Startup Loading Screen (skipped under ?autostart=1 for instant entry) */}
      {!ready && typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('autostart') !== '1' && (
        <LoadingScreen progress={loadProgress} label="Preparing the Shardbound Realm" />
      )}

      {/* Title Screen */}
      {ready && snap?.screen === 'title' && (
        <TitleScreen
          settings={snap.settings}
          onStartMode={(mode, difficulty, slot) => {
            setJournalTab(null);
            setSettingsOpen(false);
            engineRef.current?.startMode(mode, difficulty, slot);
          }}
          onLoadSlot={(slot) => {
            setJournalTab(null);
            setSettingsOpen(false);
            engineRef.current?.loadFromSlot(slot);
          }}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {/* Active Playing HUD */}
      {snap?.screen === 'playing' && !snap.dialogue && !snap.activeLore && !snap.pendingBoons && (
        <>
          <GameHud
            snap={snap}
            onOpenJournal={handleOpenJournal}
            onToggleMute={() => engineRef.current?.toggleMute()}
            onPause={() => engineRef.current?.pauseGame()}
            onTriggerAction={(action) => engineRef.current?.triggerAction(action)}
            onBindMinimap={handleBindMinimap}
          />
          {snap.showMobileControls && (
            <MobileControls
              onMove={(x, y) => engineRef.current?.setTouchJoystick(x, y)}
              onRunChange={(r) => engineRef.current?.setTouchRun(r)}
              onAction={(a) => engineRef.current?.triggerAction(a)}
              healCount={healCount}
              dashCooldown={snap.dashCooldown}
              skillCooldown={snap.skillCooldown}
              forceVisible={snap.settings.touchVisibility === 'on' || effProfile === 'mobile' || effProfile === 'tablet'}
              layout={snap.settings.touchLayout}
              scale={snap.settings.touchScale}
              opacity={snap.settings.touchOpacity}
              isTablet={effProfile === 'tablet'}
            />
          )}
        </>
      )}

      {/* Power Boon Picker (Boss Rush & Endless Trial inter-wave upgrades) */}
      {snap?.pendingBoons && (
        <BoonPickerModal
          boons={snap.pendingBoons}
          wave={snap.wave}
          modeLabel={MODE_MAP[snap.mode].name}
          onSelect={(boonId) => engineRef.current?.chooseBoon(boonId)}
        />
      )}

      {/* Branching Hero Rescue Dialogue */}
      {snap?.dialogue && (
        <DialogueModal
          dialogue={snap.dialogue}
          onAdvance={() => engineRef.current?.advanceDialogue()}
          onChoose={(ch) => engineRef.current?.chooseDialogueOption(ch)}
          onClose={() => engineRef.current?.closeDialogue()}
        />
      )}

      {/* In-World Lore Chronicle Reader */}
      {snap?.activeLore && (
        <LoreModal
          lore={snap.activeLore}
          isAlreadyRead={snap.saveState.discoveredLore.includes(snap.activeLore.id)}
          onClose={() => engineRef.current?.closeLore()}
        />
      )}

      {/* Unified Realm Journal (Saga, Inventory, Crafting, Missions, Heroes, Map, Saves) */}
      {snap && journalTab && !settingsOpen && (
        <JournalModal
          snap={snap}
          initialTab={journalTab}
          onClose={handleCloseJournal}
          onEquip={(uid) => engineRef.current?.performEquip(uid) ?? null}
          onUnequip={(slot) => engineRef.current?.performUnequip(slot)}
          onSalvage={(uid) => engineRef.current?.performSalvage(uid) ?? { ok: false, msg: 'Unavailable' }}
          onSellEquipment={(uid) => engineRef.current?.performSellEquipment(uid) ?? { ok: false, msg: 'Unavailable' }}
          onSellResource={(key, qty) => engineRef.current?.performSellResource(key, qty) ?? { ok: false, msg: 'Unavailable' }}
          onUseConsumable={(key) => engineRef.current?.performUseConsumable(key) ?? { ok: false, msg: 'Unavailable' }}
          onCraft={(id) => engineRef.current?.performCraft(id) ?? { ok: false, msg: 'Unavailable' }}
          onUpgrade={(uid) => engineRef.current?.performUpgrade(uid) ?? { ok: false, msg: 'Unavailable' }}
          onExpandBag={() => engineRef.current?.performExpandBag() ?? { ok: false, msg: 'Unavailable' }}
          onAllocateStat={(st) => engineRef.current?.performAllocateStat(st) ?? false}
          onClaimMission={(id) => engineRef.current?.performClaimMission(id) ?? { ok: false, msg: 'Unavailable' }}
          onSetCompanion={(id) => engineRef.current?.performSetCompanion(id)}
          onFastTravel={(reg) => engineRef.current?.performFastTravel(reg) ?? { ok: false, msg: 'Unavailable' }}
          onSaveSlot={(idx) => engineRef.current?.manualSave(idx)}
          onLoadSlot={(idx) => engineRef.current?.loadFromSlot(idx)}
          onSetQuality={(q) => engineRef.current?.setQuality(q)}
          onToggleMobileControls={(show) => engineRef.current?.setShowMobileControls(show)}
        />
      )}

      {/* Pause / Run Summary / Victory / Defeat Modal */}
      {snap && !journalTab && !settingsOpen && (snap.screen === 'paused' || snap.screen === 'gameover') && (
        <PauseModal
          snap={snap}
          onResume={() => engineRef.current?.resumeGame()}
          onQuickSave={() => engineRef.current?.manualSave(snap.saveState.slotIndex)}
          onOpenJournal={() => setJournalTab('inventory')}
          onOpenSettings={() => setSettingsOpen(true)}
          onRestartDefeat={() => engineRef.current?.restartAfterDefeat()}
          onContinueVictory={() => engineRef.current?.continueExploringAfterVictory()}
          onReplayMode={() => engineRef.current?.replayCurrentMode()}
          onRewardedRevive={() => {
            void engineRef.current?.tryRewardedRevive();
          }}
          onReturnTitle={() => engineRef.current?.returnToTitle()}
        />
      )}

      {/* Cross-Platform Controls & Settings Modal (PC / Mac / Mobile / Tablet) */}
      {snap && settingsOpen && (
        <SettingsModal
          settings={snap.settings}
          muted={snap.muted}
          onUpdate={(patch) => engineRef.current?.updateSettings(patch)}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
