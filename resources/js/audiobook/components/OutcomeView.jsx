import React from 'react';
import { ArrowLeft, ArrowRight, Compass, Volume2 } from 'lucide-react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';
import AudioProgressStrip from './AudioProgressStrip';

export default function OutcomeView({ chapter, onBack, onNext }) {
    const { toggleNarration, playSfx } = useAudiobookAudio();

    const audioSource = {
        key: `outcome-${chapter.id}`,
        label: `Capaian Pembelajaran: ${chapter.title}`,
        audioUrl: chapter.learning_outcome_audio_url,
        narrationText: chapter.learning_outcome_narration_text,
    };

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
                    className="min-h-[44px] px-4 py-2 rounded-full bg-canva-yellow border-2 border-canva-yellowDark text-canva-ink font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
                >
                    <Volume2 className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                    <span>AUDIO CAPAIAN</span>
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
                    className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-white border-2 border-canva-border hover:border-canva-ink text-canva-ink font-extrabold text-sm inline-flex items-center gap-2"
                >
                    <ArrowLeft className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                    <span>KEMBALI</span>
                </button>

                <button
                    type="button"
                    onClick={() => {
                        playSfx('tap');
                        onNext();
                    }}
                    className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-canva-green hover:brightness-105 text-white font-extrabold text-sm shadow-canva-green active:translate-y-[2px] active:shadow-none inline-flex items-center gap-2"
                >
                    <span>MULAI MATERI</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

