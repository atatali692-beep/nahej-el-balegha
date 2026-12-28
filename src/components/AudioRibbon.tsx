import {Loader2, Pause, Play, Square, Volume2} from 'lucide-react';
import type {AudioTrackMode} from '../hooks/useBookAudio.ts';

interface AudioRibbonProps {
  isOpen: boolean;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  trackMode: AudioTrackMode;
  audioRate: number;
  durationLabel?: string;
  onPlay: () => void;
  onStop: () => void;
  onToggleMode: (mode: AudioTrackMode) => void;
  onChangeRate: (rate: number) => void;
  onClose: () => void;
}

const SPEED_OPTIONS = [0.85, 1, 1.2];

export function AudioRibbon({
  isOpen,
  isPlaying,
  isLoading,
  error,
  trackMode,
  audioRate,
  durationLabel,
  onPlay,
  onStop,
  onToggleMode,
  onChangeRate,
  onClose,
}: AudioRibbonProps) {
  if (!isOpen) return null;

  return (
    <div className="w-full max-w-[960px] mx-auto px-3.5 py-2.5 rounded-md bg-[#F8F4EC] dark:bg-[#1E1B17] border border-[#C5A059]/45 shadow-xl flex flex-col gap-2 text-xs font-modern text-[#1E1A16] dark:text-[#EAE2D3]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Volume2 className="w-4 h-4 text-[#9A7B3E] dark:text-[#DEC07D] shrink-0" />
          <div className="flex items-center gap-1 p-0.5 rounded bg-[#EAE1D0]/80 dark:bg-[#2B251E]">
            <button
              type="button"
              onClick={() => onToggleMode('classical')}
              className={`px-3 py-1 rounded text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                trackMode === 'classical'
                  ? 'bg-[#0E3125] text-[#F8F4EC]'
                  : 'text-[#5C5246] dark:text-[#B8AB98] hover:text-[#1E1A16] dark:hover:text-[#F8F4EC]'
              }`}
            >
              قراءة المتن
            </button>
            <button
              type="button"
              onClick={() => onToggleMode('commentary')}
              className={`px-3 py-1 rounded text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                trackMode === 'commentary'
                  ? 'bg-[#0E3125] text-[#F8F4EC]'
                  : 'text-[#5C5246] dark:text-[#B8AB98] hover:text-[#1E1A16] dark:hover:text-[#F8F4EC]'
              }`}
            >
              الشرح الصوتي
            </button>
          </div>
          <span className="hidden md:inline text-[#736450] dark:text-[#A99E8D]">
            صوت قارئ رجالي وقور{durationLabel ? ` · ${durationLabel}` : ''}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {SPEED_OPTIONS.map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onChangeRate(spd)}
                className={`px-2 py-1 rounded text-[11px] tabular-nums cursor-pointer transition-colors ${
                  audioRate === spd
                    ? 'bg-[#C5A059]/25 text-[#0E3125] dark:text-[#DEC07D] font-semibold'
                    : 'text-[#6D604F] dark:text-[#A99E8D] hover:bg-[#EAE1D0]/60 dark:hover:bg-[#2B251E]'
                }`}
              >
                {spd}×
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={isPlaying ? onStop : onPlay}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#0E3125] text-[#F8F4EC] hover:bg-[#144434] disabled:opacity-70 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>جارٍ التحضير…</span>
              </>
            ) : isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>إيقاف</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>تشغيل</span>
              </>
            )}
          </button>

          {(isPlaying || isLoading) && (
            <button
              type="button"
              onClick={onStop}
              aria-label="إيقاف الصوت"
              className="p-1.5 rounded hover:bg-[#EAE1D0]/80 dark:hover:bg-[#2B251E] cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onStop();
              onClose();
            }}
            className="mr-1 text-[#736450] dark:text-[#A99E8D] hover:text-[#1E1A16] dark:hover:text-[#F8F4EC] cursor-pointer whitespace-nowrap"
          >
            إخفاء
          </button>
        </div>
      </div>

      {error && (
        <p className="text-[11px] text-[#8A2424] dark:text-[#E5989B] pt-1 border-t border-[#E4DAC8] dark:border-[#2F2922]">
          {error}
        </p>
      )}
    </div>
  );
}
