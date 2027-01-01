import { ShardboundEmblem } from './GameIcons';

interface LoadingScreenProps {
  progress: number; // 0..100
  label: string;
}

export function LoadingScreen({ progress, label }: LoadingScreenProps) {
  const pct = Math.max(4, Math.min(100, Math.round(progress)));
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0e1418] px-6 text-center"
      role="status"
      aria-live="polite"
      aria-label="Loading Shardbound Hero"
    >
      <ShardboundEmblem className="w-[260px] sm:w-[360px]" />
      <div className="mt-8 w-full max-w-xs">
        <div className="h-2 w-full overflow-hidden border border-[#d4a24c]/35 bg-[#152028]">
          <div
            className="h-full bg-[#d4a24c] transition-[width] duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium text-[#cfc9b8] tabular-nums">
          <span>{label}</span>
          <span className="text-[#f2c977]">{pct}%</span>
        </div>
      </div>
    </div>
  );
}
