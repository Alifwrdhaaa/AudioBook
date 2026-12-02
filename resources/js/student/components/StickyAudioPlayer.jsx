import React from 'react';
import {
    Headphones,
    Music,
    Pause,
    Play,
    RotateCcw,
    RotateCw,
    Volume2,
    VolumeX,
} from 'lucide-react';
import { useAudioEngine } from '../context/AudioEngineContext';

function formatTime(totalSeconds) {
    const sec = Math.max(0, Math.floor(totalSeconds || 0));
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function StickyAudioPlayer() {
    const {
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        playbackRate,
        bgmEnabled,
        sfxEnabled,
        audioNotice,
        togglePlay,
        seekTo,
        skipSeconds,
        cyclePlaybackRate,
        toggleBgm,
        toggleSfx,
    } = useAudioEngine();

    const safeDuration = duration > 0 ? duration : 1;
    const progressPercent = currentTrack ? Math.min(100, Math.round((currentTime / safeDuration) * 100)) : 0;

    return (
        <aside
            aria-label="Pemutar Audio Pembelajaran"
            className="fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-sb-ink shadow-[0_-4px_16px_rgba(24,34,47,0.08)]"
        >
            <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
                {audioNotice && (
                    <p className="text-xs font-medium text-sb-amberText bg-sb-amberLight border border-sb-amberDark rounded-lg px-3 py-1 mb-2">
                        {audioNotice}
                    </p>
                )}

                <div className="flex flex-col md:flex-row md:items-center gap-2.5 md:gap-5">
                    {/* Track Title & Active Equalizer */}
                    <div className="flex items-center justify-between md:justify-start gap-3 md:w-64 shrink-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-10 h-10 rounded-xl bg-sb-forestLight border-2 border-sb-forestBorder text-sb-forestText flex items-center justify-center shrink-0">
                                <Headphones className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className="text-[11px] font-bold uppercase tracking-wide text-sb-slate">
                                        {currentTrack ? 'Narasi Modul' : 'Siap Diputar'}
                                    </span>
                                    {isPlaying && (
                                        <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                                            <span className="w-1 h-full bg-sb-forestBorder rounded-sm origin-bottom animate-eq-bar" />
                                            <span
                                                className="w-1 h-full bg-sb-forestBorder rounded-sm origin-bottom animate-eq-bar"
                                                style={{ animationDelay: '0.18s' }}
                                            />
                                            <span
                                                className="w-1 h-full bg-sb-forestBorder rounded-sm origin-bottom animate-eq-bar"
                                                style={{ animationDelay: '0.36s' }}
                                            />
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm font-bold text-sb-ink truncate">
                                    {currentTrack ? currentTrack.title : 'Pilih materi untuk memutar audio'}
                                </p>
                            </div>
                        </div>

                        {/* Mobile compact quick toggles */}
                        <div className="flex md:hidden items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={cyclePlaybackRate}
                                aria-label={`Kecepatan suara ${playbackRate} kali`}
                                className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl border-2 border-sb-ink bg-sb-sand text-xs font-bold text-sb-ink active:translate-y-[1px]"
                            >
                                {playbackRate}x
                            </button>
                            <button
                                type="button"
                                onClick={toggleBgm}
                                aria-pressed={bgmEnabled}
                                aria-label={bgmEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar'}
                                className={`min-h-[44px] min-w-[44px] px-2.5 rounded-xl border-2 border-sb-ink flex items-center justify-center transition-colors ${
                                    bgmEnabled ? 'bg-sb-amber text-sb-ink' : 'bg-white text-sb-slate'
                                }`}
                            >
                                <Music className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            </button>
                        </div>
                    </div>

                    {/* Playback Transport + Scrubber */}
                    <div className="flex-1 flex items-center gap-2 sm:gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => skipSeconds(-5)}
                            disabled={!currentTrack}
                            aria-label="Mundur 5 detik"
                            className="min-h-[44px] min-w-[44px] px-2 rounded-xl border-2 border-sb-ink bg-white text-sb-ink hover:bg-sb-sand flex items-center justify-center gap-1 text-xs font-bold shrink-0 disabled:opacity-40"
                        >
                            <RotateCcw className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            <span className="hidden sm:inline">-5d</span>
                        </button>

                        <button
                            type="button"
                            onClick={togglePlay}
                            disabled={!currentTrack}
                            aria-label={isPlaying ? 'Jeda audio' : 'Putar audio'}
                            className="min-h-[44px] min-w-[44px] px-3.5 rounded-xl border-2 border-sb-ink bg-sb-forest text-white shadow-tactile-sm active:translate-y-[2px] active:shadow-none flex items-center justify-center shrink-0 disabled:opacity-40"
                        >
                            {isPlaying ? (
                                <Pause className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                            ) : (
                                <Play className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => skipSeconds(5)}
                            disabled={!currentTrack}
                            aria-label="Maju 5 detik"
                            className="min-h-[44px] min-w-[44px] px-2 rounded-xl border-2 border-sb-ink bg-white text-sb-ink hover:bg-sb-sand flex items-center justify-center gap-1 text-xs font-bold shrink-0 disabled:opacity-40"
                        >
                            <RotateCw className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            <span className="hidden sm:inline">+5d</span>
                        </button>

                        <div className="flex-1 flex items-center gap-2 min-w-0">
                            <span className="text-xs font-semibold text-sb-slate tabular-nums w-10 text-right shrink-0">
                                {formatTime(currentTime)}
                            </span>
                            <label htmlFor="audio-scrubber" className="sr-only">
                                Posisi waktu audio ({progressPercent}%)
                            </label>
                            <input
                                id="audio-scrubber"
                                type="range"
                                min={0}
                                max={duration > 0 ? Math.floor(duration) : 100}
                                value={currentTrack ? Math.floor(currentTime) : 0}
                                disabled={!currentTrack}
                                onChange={(e) => seekTo(Number(e.target.value))}
                                className="sb-scrubber w-full"
                            />
                            <span className="text-xs font-semibold text-sb-slate tabular-nums w-10 shrink-0">
                                {formatTime(duration)}
                            </span>
                        </div>
                    </div>

                    {/* Desktop Speed, BGM & SFX Controls */}
                    <div className="hidden md:flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={cyclePlaybackRate}
                            aria-label={`Ubah kecepatan audio, saat ini ${playbackRate}x`}
                            className="min-h-[44px] px-3 rounded-xl border-2 border-sb-ink bg-sb-sand hover:bg-sb-paper text-xs font-bold text-sb-ink"
                        >
                            {playbackRate}x
                        </button>

                        <button
                            type="button"
                            onClick={toggleBgm}
                            aria-pressed={bgmEnabled}
                            aria-label={bgmEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar'}
                            className={`min-h-[44px] px-3 rounded-xl border-2 border-sb-ink flex items-center gap-1.5 text-xs font-bold transition-colors ${
                                bgmEnabled
                                    ? 'bg-sb-amber text-sb-ink shadow-tactile-amber'
                                    : 'bg-white text-sb-slate hover:bg-sb-sand'
                            }`}
                        >
                            <Music className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            <span>Musik</span>
                        </button>

                        <button
                            type="button"
                            onClick={toggleSfx}
                            aria-pressed={sfxEnabled}
                            aria-label={sfxEnabled ? 'Matikan suara tombol' : 'Nyalakan suara tombol'}
                            className={`min-h-[44px] px-3 rounded-xl border-2 border-sb-ink flex items-center gap-1.5 text-xs font-bold transition-colors ${
                                sfxEnabled
                                    ? 'bg-sb-forestLight text-sb-forestText border-sb-forestBorder'
                                    : 'bg-white text-sb-slate hover:bg-sb-sand'
                            }`}
                        >
                            {sfxEnabled ? (
                                <Volume2 className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            ) : (
                                <VolumeX className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            )}
                            <span>Efek</span>
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
}

