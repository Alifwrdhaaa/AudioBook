import React from 'react';
import { ArrowLeft, ArrowRight, Compass, Pause, Volume2 } from 'lucide-react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';
import AudioProgressStrip from './AudioProgressStrip';

export default function OutcomeView({ chapter, onBack, onNext }) {
    const { activeSource, isNarrationPlaying, toggleNarration, playSfx } = useAudiobookAudio();

    const audioSource = {
        key: `outcome-${chapter.id}`,
        label: `Capaian Pembelajaran: ${chapter.title}`,
        audioUrl: chapter.learning_outcome_audio_url,
        narrationText: chapter.learning_outcome_narration_text,
    };
    const isOutcomePlaying = activeSource?.key === audioSource.key && isNarrationPlaying;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-canva-canvas">
                <div className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-2xl bg-canva-pastelBlue border-2 border-canva-pastelBlueBorder text-canva-blue flex items-center justify-center shrink-0">
                        <Compass className="w-6 h-6" strokeWidth={2.25} aria-hidden="true" />
                    </span>
                    <div>
                        <h1 className="font-display font-bold text-2xl sm:text-3xl text-canva-ink">
                            Capaian Pembelajaran
                        </h1>
                        <p className="text-sm text-canva-muted">
                            Kompetensi utama yang akan kamu kuasai setelah menyelesaikan bab ini.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => toggleNarration(audioSource)}
                    className="group pb-btn pb-btn-3d-yellow pb-btn-shimmer min-h-[44px] px-4 py-2 rounded-full bg-canva-yellow border-2 border-canva-yellowDark text-canva-ink font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
                >
                    {isOutcomePlaying ? (
                        <>
                            <Pause className="w-4 h-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                            <span>JEDA AUDIO</span>
                            <span className="inline-flex items-end gap-0.5 h-3.5 ml-0.5" aria-hidden="true">
                                <span className="w-0.5 h-2.5 rounded-full bg-canva-ink pb-wave-bar pb-wave-1" />
                                <span className="w-0.5 h-3.5 rounded-full bg-canva-ink pb-wave-bar pb-wave-2" />
                                <span className="w-0.5 h-2 rounded-full bg-canva-ink pb-wave-bar pb-wave-3" />
                            </span>
                        </>
                    ) : (
                        <>
                            <Volume2 className="w-4 h-4 shrink-0 pb-icon-speaker" strokeWidth={2.25} aria-hidden="true" />
                            <span>AUDIO CAPAIAN</span>
                        </>
                    )}
                </button>
            </div>

            {/* Highlighted Yellow Left-Bordered Callout Box */}
            <div className="rounded-2xl bg-canva-pastelYellow border-2 border-canva-pastelYellowBorder border-l-8 border-l-canva-yellow p-6 sm:p-8 space-y-3">
                <span className="inline-block px-3 py-1 rounded-lg bg-canva-yellow text-canva-ink text-xs font-extrabold uppercase tracking-wide">
                    Target Kemampuan Utama
                </span>
                <p className="text-base sm:text-lg text-canva-ink leading-relaxed font-medium whitespace-pre-line">
                    {chapter.learning_outcome ||
                        'Peserta didik mampu memahami isi bacaan, mendengarkan narasi audio, dan menjawab latihan soal dengan teliti.'}
                </p>
            </div>

            <AudioProgressStrip />

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={() => {
                        playSfx('tap');
                        onBack();
                    }}
                    className="group pb-btn pb-btn-3d-white min-h-[48px] px-5 py-2.5 rounded-2xl bg-white border-2 border-canva-border hover:border-canva-ink text-canva-ink font-extrabold text-sm inline-flex items-center gap-2"
                >
                    <ArrowLeft className="w-4 h-4 pb-icon-slide group-hover:-translate-x-1.5" strokeWidth={2.5} aria-hidden="true" />
                    <span>KEMBALI</span>
                </button>

                <button
                    type="button"
                    onClick={() => {
                        playSfx('tap');
                        onNext();
                    }}
                    className="group pb-btn pb-btn-3d-green pb-btn-shimmer min-h-[48px] px-6 py-2.5 rounded-2xl bg-canva-green hover:brightness-105 text-white font-extrabold text-sm inline-flex items-center gap-2"
                >
                    <span>MULAI MATERI</span>
                    <ArrowRight className="w-4 h-4 pb-icon-slide group-hover:translate-x-1.5" strokeWidth={2.5} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

