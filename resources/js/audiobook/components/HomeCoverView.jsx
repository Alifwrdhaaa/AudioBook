import React from 'react';
import { ArrowRight, BookOpen, Headphones, Pause, Volume2 } from 'lucide-react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';
import AudioProgressStrip from './AudioProgressStrip';

export default function HomeCoverView({ chapter, onStart }) {
    const { activeSource, isNarrationPlaying, toggleNarration, playSfx } = useAudiobookAudio();

    const openingSource = {
        key: `opening-${chapter.id}`,
        label: `Audio Pembuka: ${chapter.title}`,
        audioUrl: chapter.opening_audio_url,
        narrationText: chapter.opening_narration_text,
    };

    const isOpeningActive = activeSource?.key === openingSource.key && isNarrationPlaying;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left Copy & CTA */}
                <div className="lg:col-span-7 space-y-5">
                    <span className="inline-block px-3.5 py-1.5 rounded-full bg-canva-pastelMint border-2 border-canva-pastelMintBorder text-canva-green text-xs font-extrabold tracking-wider uppercase">
                        {chapter.badge_text || 'BELAJAR SAMBIL BERMAIN'}
                    </span>

                    <div className="space-y-2">
                        <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-canva-ink leading-[1.15]">
                            {chapter.title}
                        </h1>
                        {chapter.subtitle && (
                            <p className="font-display font-semibold text-xl sm:text-2xl text-canva-blue leading-snug">
                                {chapter.subtitle}
                            </p>
                        )}
                    </div>

                    {chapter.tagline && (
                        <p className="text-base sm:text-lg text-canva-muted leading-relaxed">
                            {chapter.tagline}
                        </p>
                    )}

                    <div className="pt-2 flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                playSfx('tap');
                                onStart();
                            }}
                            className="min-h-[50px] px-7 py-3 rounded-2xl bg-canva-green hover:brightness-105 text-white font-extrabold text-base shadow-canva-green active:translate-y-[2px] active:shadow-none inline-flex items-center gap-2 transition-all"
                        >
                            <span>Mulai Belajar</span>
                            <ArrowRight className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
                        </button>

                        <button
                            type="button"
                            onClick={() => toggleNarration(openingSource)}
                            className="min-h-[50px] px-6 py-3 rounded-2xl bg-canva-yellow hover:brightness-105 text-canva-ink font-extrabold text-sm sm:text-base shadow-canva-yellow active:translate-y-[2px] active:shadow-none inline-flex items-center gap-2 transition-all uppercase tracking-wide"
                        >
                            {isOpeningActive ? (
                                <Pause className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                            ) : (
                                <Volume2 className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                            )}
                            <span>{isOpeningActive ? 'Jeda Audio' : 'AUDIO PEMBUKA'}</span>
                        </button>
                    </div>
                </div>

                {/* Right Illustration / Cover Art */}
                <div className="lg:col-span-5">
                    {chapter.cover_image_url ? (
                        <div className="rounded-3xl border-2 border-canva-border overflow-hidden bg-canva-pastelMint">
                            <img
                                src={chapter.cover_image_url}
                                alt={`Sampul ${chapter.title}`}
                                width="640"
                                height="480"
                                fetchpriority="high"
                                className="w-full aspect-[4/3] object-cover"
                            />
                        </div>
                    ) : (
                        <div className="rounded-3xl border-2 border-canva-pastelMintBorder bg-canva-pastelMint p-8 flex flex-col items-center justify-center text-center space-y-4 aspect-[4/3]">
                            <div className="w-20 h-20 rounded-3xl bg-white border-2 border-canva-border shadow-canva-soft flex items-center justify-center text-canva-green">
                                <BookOpen className="w-10 h-10" strokeWidth={2.25} aria-hidden="true" />
                            </div>
                            <div className="space-y-1">
                                <p className="font-display font-bold text-xl text-canva-ink">
                                    Modul Audiobook Interaktif
                                </p>
                                <p className="text-sm font-medium text-canva-muted">
                                    {chapter.lessons?.length || 0} Materi dan {chapter.quiz_questions?.length || 0} Soal Kuis Seru
                                </p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-canva-border text-xs font-bold text-canva-blue">
                                <Headphones className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
                                <span>Lengkap dengan Narasi Suara</span>
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <AudioProgressStrip />
        </div>
    );
}

