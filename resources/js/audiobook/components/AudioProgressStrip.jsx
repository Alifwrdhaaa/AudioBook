import React from 'react';
import { Pause, Play } from 'lucide-react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';

function formatClock(sec) {
    const clean = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(clean / 60);
    const s = clean % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function AudioProgressStrip() {
    const { activeSource, isNarrationPlaying, currentTime, duration, toggleNarration, seekTo } =
        useAudiobookAudio();

    if (!activeSource || (!isNarrationPlaying && currentTime <= 0)) {
        return null;
    }

    const safeMax = duration > 0 ? Math.floor(duration) : 100;

    return (
        <div
            className="p-3.5 rounded-2xl bg-canva-pastelYellow border-2 border-canva-pastelYellowBorder flex items-center gap-3"
            aria-live="polite"
        >
            <button
                type="button"
                onClick={() => toggleNarration()}
                aria-label={isNarrationPlaying ? 'Jeda narasi audio' : 'Lanjutkan narasi audio'}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-canva-yellow border-2 border-canva-yellowDark text-canva-ink flex items-center justify-center shrink-0"
            >
                {isNarrationPlaying ? (
                    <Pause className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                ) : (
                    <Play className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                )}
            </button>

            <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-canva-ink">
                    <span className="truncate">{activeSource.label}</span>
                    <span className="tabular-nums shrink-0">
                        {formatClock(currentTime)} / {formatClock(duration)}
                    </span>
                </div>
                <label htmlFor="inline-narration-scrubber" className="sr-only">
                    Progres audio narasi
                </label>
                <input
                    id="inline-narration-scrubber"
                    type="range"
                    min={0}
                    max={safeMax}
                    value={Math.min(safeMax, Math.floor(currentTime))}
                    onChange={(e) => seekTo(Number(e.target.value))}
                    className="canva-scrubber w-full"
                />
            </div>
        </div>
    );
}

