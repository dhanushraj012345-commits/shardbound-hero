import { BookOpen, X } from 'lucide-react';
import { getChapterById } from '../game/data/story';
import type { LoreEntryDef } from '../game/types';

interface LoreModalProps {
  lore: LoreEntryDef;
  isAlreadyRead: boolean;
  onClose: () => void;
}

export function LoreModal({ lore, onClose }: LoreModalProps) {
  const chapter = getChapterById(lore.chapterId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lore.title}
    >
      <div
        className="flex w-full max-w-2xl flex-col gap-4 border bg-[#10171c] p-5 sm:p-6 shadow-2xl"
        style={{ borderColor: `${lore.accentColor}88` }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f3ede0]/12 pb-3">
          <div className="flex items-start gap-3">
            <div
              className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center border bg-[#0e1418]"
              style={{ borderColor: `${lore.accentColor}66`, color: lore.accentColor }}
            >
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
                <span style={{ color: lore.accentColor }}>{lore.themeTag}</span>
                {chapter && <span className="text-[#8e9aa3]">· {chapter.title}</span>}
              </div>
              <h3 className="mt-0.5 font-display text-lg font-bold text-[#f3ede0]">
                {lore.title}
              </h3>
              <p className="text-[11px] text-[#9ea7af]">{lore.locationLabel}</p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close Chronicle"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center border border-[#f3ede0]/20 text-[#e5decb] hover:border-[#d4a24c]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <blockquote
          className="border-l-2 pl-4 font-display text-sm italic text-[#f2c977]"
          style={{ borderColor: lore.accentColor }}
        >
          “{lore.excerpt}”
        </blockquote>

        <p className="text-sm leading-relaxed text-[#e5decb]">{lore.body}</p>

        <div className="flex items-center justify-between border-t border-[#f3ede0]/12 pt-3">
          <span className="text-xs text-[#9ea7af]">
            Saved to Realm Journal · Saga Codex
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xs bg-[#d4a24c] px-5 py-2 text-xs font-bold text-[#0e1418] hover:bg-[#f2c977]"
          >
            Close Chronicle
          </button>
        </div>
      </div>
    </div>
  );
}
