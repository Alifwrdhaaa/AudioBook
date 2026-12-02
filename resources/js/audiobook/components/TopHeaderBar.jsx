import React from 'react';
import { BookOpen, Music, Pause, Volume2 } from 'lucide-react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';

export default function TopHeaderBar({
    settings,
    chapters,
    activeSlug,
    onSelectChapter,
}) {
    const { isNarrationPlaying, bgmEnabled, toggleNarration, toggleBgm, playSfx } = useAudiobookAudio();

    return (
        <header className="w-full max-w-5xl mx-auto px-4 pt-5 sm:pt-7">
            <div className="bg-white rounded-[20px] border border-[#CFE6DE] shadow-[0_4px_0_#DCEEE8] px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Left: Logo, Title & Optional Chapter Selector */}
                <div className="flex flex-wrap items-center gap-3 min-w-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-[14px] bg-[#388354] text-white flex items-center justify-center shrink-0">
                            <BookOpen
                                className="w-5 h-5 sm:w-[22px] sm:h-[22px]"
                                strokeWidth={2.2}
                                color="#FFFFFF"
                                aria-hidden="true"
                            />
                        </span>
                        <span className="font-display font-bold text-xl sm:text-[22px] tracking-tight text-[#1B2A41] truncate">
                            {settings?.app_title || 'Petualangan Bahasa'}
                        </span>
                    </div>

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
                        className={`min-h-[42px] px-4 py-2 rounded-full border-2 font-nunito text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all active:translate-y-[1px] ${
                            isNarrationPlaying
                                ? 'bg-canva-blue text-white border-canva-blueDark shadow-canva-blue'
                                : 'bg-canva-yellow text-canva-ink border-canva-yellowDark shadow-canva-yellow'
                        }`}
                    >
                        {isNarrationPlaying ? (
                            <Pause className="w-4 h-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                        ) : (
                            <Volume2 className="w-4 h-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                        )}
                        <span>{isNarrationPlaying ? 'Jeda Narasi' : 'Putar Narasi'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            playSfx('tap');
                            toggleBgm();
                        }}
                        aria-pressed={bgmEnabled}
                        className={`min-h-[42px] px-4 py-2 rounded-full border-2 font-nunito text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all active:translate-y-[1px] ${
                            bgmEnabled
                                ? 'bg-canva-green text-white border-canva-greenDark shadow-canva-green'
                                : 'bg-white text-canva-muted border-[#CFE6DE] hover:border-canva-ink hover:text-canva-ink'
                        }`}
                    >
                        <Music className="w-4 h-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                        <span>{bgmEnabled ? 'Musik ON' : 'Musik OFF'}</span>
                    </button>
                </div>
            </div>
        </header>
    );
}

