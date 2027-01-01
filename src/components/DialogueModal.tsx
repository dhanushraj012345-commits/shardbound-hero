import { HEROES, PORTRAITS } from '../game/data/content';
import type { ActiveDialogue, DialogueChoice } from '../game/types';

interface DialogueModalProps {
  dialogue: ActiveDialogue;
  onAdvance: () => void;
  onChoose: (choice: DialogueChoice) => void;
  onClose: () => void;
}

export function DialogueModal({ dialogue, onAdvance, onChoose, onClose }: DialogueModalProps) {
  const hero = HEROES[dialogue.heroId];
  const node = dialogue.nodes[dialogue.step];
  const showPlayer = node.speaker === 'player';
  const portrait = showPlayer ? PORTRAITS.player : hero.portrait;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Dialogue with ${hero.name}`}
    >
      <div className="flex w-full max-w-3xl flex-col gap-4 border border-[#d4a24c]/65 bg-[#10171c]/97 p-4 sm:p-5 shadow-2xl sm:flex-row">
        <div className="h-24 w-24 shrink-0 overflow-hidden border border-[#d4a24c]/55 bg-[#0e1418] sm:h-28 sm:w-28">
          <img
            src={portrait}
            alt={node.speakerName}
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover ${
              dialogue.heroId === 'kaelen' && !showPlayer ? 'scale-[1.18]' : ''
            }`}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#f2c977]">
                {node.speakerName}
              </h3>
              <span className="text-[11px] text-[#7dd3fc]">{hero.title}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#f3ede0]">
              {dialogue.lastReply ?? node.text}
            </p>
          </div>

          {dialogue.lastReply ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xs bg-[#d4a24c] px-5 py-2 text-xs font-bold text-[#0e1418] hover:bg-[#f2c977]"
              >
                Continue Journey
              </button>
            </div>
          ) : node.choices && node.choices.length > 0 ? (
            <div className="flex flex-col gap-2">
              {node.choices.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onChoose(ch)}
                  className="flex items-center justify-between gap-3 border border-[#f3ede0]/20 bg-[#19242c] px-3.5 py-2 text-left text-xs font-medium text-[#f3ede0] transition hover:border-[#d4a24c] hover:bg-[#22323d]"
                >
                  <span>{ch.label}</span>
                  <span className="shrink-0 text-[10px] capitalize text-[#d4a24c]">
                    {ch.tone}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onAdvance}
                className="rounded-xs bg-[#d4a24c] px-5 py-2 text-xs font-bold text-[#0e1418] hover:bg-[#f2c977]"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
