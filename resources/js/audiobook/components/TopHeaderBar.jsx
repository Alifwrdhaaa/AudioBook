import React from 'react';
import { Music, Pause, Volume2 } from 'lucide-react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';

function StackedBooksIcon() {
    return (
        <svg
            width="30"
            height="30"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="shrink-0 drop-shadow-[0_1px_1px_rgba(24,49,79,0.18)]"
        >
            {/* Bottom Book: Blue */}
            <rect x="6" y="23" width="24" height="7" rx="2.2" fill="#2D7BE5" stroke="#18314F" strokeWidth="1.6" />
            <path d="M9 24.5 H27.5 V28.5 H9 Z" fill="#FFFFFF" />
            <rect x="6" y="23" width="4.5" height="7" rx="1.8" fill="#1D56A8" stroke="#18314F" strokeWidth="1.6" />
            <line x1="12" y1="26.5" x2="25" y2="26.5" stroke="#93C5FD" strokeWidth="1.2" strokeLinecap="round" />

            {/* Middle Book: Red */}
            <rect x="8" y="15" width="23" height="7" rx="2.2" fill="#E8534A" stroke="#18314F" strokeWidth="1.6" />
            <path d="M11 16.5 H28.5 V20.5 H11 Z" fill="#FFFFFF" />
            <rect x="8" y="15" width="4.5" height="7" rx="1.8" fill="#B8342C" stroke="#18314F" strokeWidth="1.6" />
            <line x1="14" y1="18.5" x2="26" y2="18.5" stroke="#FCA5A5" strokeWidth="1.2" strokeLinecap="round" />

            {/* Top Book: Green */}
            <rect x="5" y="7" width="24" height="7" rx="2.2" fill="#3AA76D" stroke="#18314F" strokeWidth="1.6" />
            <path d="M8 8.5 H26.5 V12.5 H8 Z" fill="#FFFFFF" />
            <rect x="5" y="7" width="4.5" height="7" rx="1.8" fill="#26784B" stroke="#18314F" strokeWidth="1.6" />
            <line x1="11" y1="10.5" x2="24" y2="10.5" stroke="#86EFAC" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M13 7.2 H25" stroke="#6EE7B7" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
    );
}

export default function TopHeaderBar({
    settings,
    chapters,
    activeSlug,
    onSelectChapter,
    onGoHome,
}) {
    const { isNarrationPlaying, bgmEnabled, toggleNarration, toggleBgm, playSfx } = useAudiobookAudio();

    return (
        <header className="w-full max-w-5xl mx-auto px-4 pt-5 sm:pt-7">
            <div className="bg-white rounded-[24px] border border-[#D5ECE4] shadow-[0_5px_0_#D5ECE4] px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Left: Interactive Home Logo, Title & Optional Chapter Selector */}
                <div className="flex flex-wrap items-center gap-3 min-w-0">
                    <button
                        type="button"
                        onClick={() => {
                            playSfx('tap');
                            onGoHome?.();
                        }}
                        aria-label="Kembali ke Beranda"
                        className="group inline-flex items-center gap-3 min-w-0 text-left rounded-2xl active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2574DB]"
                    >
                        <span className="inline-flex shrink-0 pb-logo-idle">
                            <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-[16px] bg-[#FAD04E] border-b-[3px] border-[#DFB026] shadow-[0_4px_10px_rgba(250,208,78,0.42)] -rotate-6 group-hover:rotate-3 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                                <StackedBooksIcon />
                            </span>
                        </span>
                        <span className="font-display font-bold text-xl sm:text-[24px] tracking-tight text-[#368557] truncate">
                            {settings?.app_title || 'Petualangan Bahasa'}
                        </span>
                    </button>

                    {chapters && chapters.length > 1 && (
                        <div className="flex items-center">
                            <label htmlFor="chapter-selector" className="sr-only">
                                Pilih Bab Pembelajaran
                            </label>
                            <select
                                id="chapter-selector"
                                value={activeSlug}
                                onChange={(e) => {
                                    playSfx('tap');
                                    onSelectChapter(e.target.value);
                                }}
                                className="min-h-[40px] pl-3 pr-8 py-1.5 rounded-xl bg-canva-pastelMint border-2 border-canva-pastelMintBorder text-xs sm:text-sm font-bold text-canva-ink focus:border-canva-blueBright focus:ring-0"
                            >
                                {chapters.map((ch) => (
                                    <option key={ch.slug} value={ch.slug}>
                                        Bab {ch.order_number}: {ch.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                {/* Right: Narration & BGM Pill Controls */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                    <button
                        type="button"
                        onClick={() => toggleNarration()}
                        aria-pressed={isNarrationPlaying}
                        className={`min-h-[42px] px-4 py-2 rounded-full border-2 font-nunito text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all hover:-translate-y-0.5 active:translate-y-0.5 ${
                            isNarrationPlaying
                                ? 'bg-canva-blue text-white border-canva-blueDark shadow-canva-blue'
                                : 'bg-canva-yellow text-canva-ink border-canva-yellowDark shadow-canva-yellow'
                        }`}
                    >
                        {isNarrationPlaying ? (
                            <>
                                <Pause className="w-4 h-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                                <span>Jeda Narasi</span>
                                <span className="inline-flex items-end gap-0.5 h-3.5 ml-0.5" aria-hidden="true">
                                    <span className="w-0.5 h-2.5 rounded-full bg-white pb-wave-bar pb-wave-1" />
                                    <span className="w-0.5 h-3.5 rounded-full bg-white pb-wave-bar pb-wave-2" />
                                    <span className="w-0.5 h-2 rounded-full bg-white pb-wave-bar pb-wave-3" />
                                </span>
                            </>
                        ) : (
                            <>
                                <Volume2 className="w-4 h-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                                <span>Putar Narasi</span>
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            playSfx('tap');
                            toggleBgm();
                        }}
                        aria-pressed={bgmEnabled}
                        className={`min-h-[42px] px-4 py-2 rounded-full border-2 font-nunito text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all hover:-translate-y-0.5 active:translate-y-0.5 ${
                            bgmEnabled
                                ? 'bg-canva-green text-white border-canva-greenDark shadow-canva-green'
                                : 'bg-white text-canva-muted border-[#CFE6DE] hover:border-canva-ink hover:text-canva-ink'
                        }`}
                    >
                        <Music
                            className={`w-4 h-4 shrink-0 ${bgmEnabled ? 'pb-music-sway' : ''}`}
                            strokeWidth={2.25}
                            aria-hidden="true"
                        />
                        <span>{bgmEnabled ? 'Musik ON' : 'Musik OFF'}</span>
                    </button>
                </div>
            </div>
        </header>
    );
}
