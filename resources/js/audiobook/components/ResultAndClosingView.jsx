import React from 'react';
import { ArrowRight, BookOpen, Home, Pause, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';
import AudioProgressStrip from './AudioProgressStrip';

export function QuizResultView({ result, onRetry, onHome, onClosing }) {
    const { playSfx } = useAudiobookAudio();
    const score = result?.score ?? 0;
    const correctCount = result?.correctCount ?? 0;
    const totalQuestions = result?.totalQuestions ?? 0;

    let message = 'Bagus sekali! Terus berlatih agar makin mahir membedakan opini dan fakta.';
    if (score >= 90) {
        message = 'Luar biasa! Kamu benar-benar detektif bahasa yang teliti dan hebat.';
    } else if (score >= 70) {
        message = 'Hebat! Kamu sudah memahami materi bab ini dengan sangat baik.';
    }

    return (
        <div className="text-center py-4 sm:py-6 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-canva-pastelMint border-2 border-canva-pastelMintBorder text-canva-green flex items-center justify-center mx-auto">
                <Trophy className="w-8 h-8" strokeWidth={2.25} aria-hidden="true" />
            </div>

            <div className="space-y-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-canva-muted">
                    HASIL KUISMU
                </span>
                <h1 className="font-display font-bold text-5xl sm:text-6xl text-canva-green">
                    {score} / 100
                </h1>
                <p className="text-base sm:text-lg font-bold text-canva-ink">
                    Kamu menjawab benar {correctCount} dari {totalQuestions} soal
                </p>
                <p className="text-sm sm:text-base text-canva-muted max-w-lg mx-auto">{message}</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                    type="button"
                    onClick={() => {
                        playSfx('tap');
                        onRetry();
                    }}
                    className="group pb-btn pb-btn-3d-yellow pb-btn-shimmer min-h-[48px] px-5 py-2.5 rounded-2xl bg-canva-yellow hover:brightness-105 text-canva-ink font-extrabold text-sm inline-flex items-center gap-2"
                >
                    <RotateCcw className="w-4 h-4 transition-transform duration-300 group-hover:-rotate-45" strokeWidth={2.25} aria-hidden="true" />
                    <span>ULANGI KUIS</span>
                </button>

                <button
                    type="button"
                    onClick={() => {
                        playSfx('tap');
                        onHome();
                    }}
                    className="group pb-btn pb-btn-3d-white min-h-[48px] px-5 py-2.5 rounded-2xl bg-white border-2 border-canva-border hover:border-canva-ink text-canva-ink font-extrabold text-sm inline-flex items-center gap-2"
                >
                    <Home className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                    <span>KEMBALI KE HOME</span>
                </button>

                <button
                    type="button"
                    onClick={() => {
                        playSfx('tap');
                        onClosing();
                    }}
                    className="group pb-btn pb-btn-3d-green pb-btn-shimmer min-h-[48px] px-6 py-2.5 rounded-2xl bg-canva-green hover:brightness-105 text-white font-extrabold text-sm inline-flex items-center gap-2"
                >
                    <span>LANJUT KE PENUTUP</span>
                    <ArrowRight className="w-4 h-4 pb-icon-slide group-hover:translate-x-1.5" strokeWidth={2.5} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

export function ClosingView({ chapter, onHome }) {
    const { activeSource, isNarrationPlaying, toggleNarration, playSfx } = useAudiobookAudio();

    const closingSource = {
        key: `closing-${chapter.id}`,
        label: `Audio Penutup: ${chapter.title}`,
        audioUrl: chapter.closing_audio_url,
        narrationText: chapter.closing_narration_text,
    };
    const isClosingPlaying = activeSource?.key === closingSource.key && isNarrationPlaying;

    return (
        <div className="text-center py-6 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-canva-pastelBlue border-2 border-canva-pastelBlueBorder text-canva-blue flex items-center justify-center mx-auto">
                <BookOpen className="w-8 h-8" strokeWidth={2.25} aria-hidden="true" />
            </div>

            <div className="space-y-3 max-w-xl mx-auto">
                <span className="inline-block px-3.5 py-1 rounded-full bg-canva-pastelMint border border-canva-pastelMintBorder text-canva-green text-xs font-extrabold uppercase">
                    PENUTUP BAB
                </span>
                <h1 className="font-display font-bold text-3xl sm:text-4xl text-canva-ink">
                    {chapter.closing_title}
                </h1>
                <p className="text-base sm:text-lg text-canva-muted leading-relaxed">
                    {chapter.closing_message}
                </p>
            </div>

            <AudioProgressStrip />

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                    type="button"
                    onClick={() => toggleNarration(closingSource)}
                    className="group pb-btn pb-btn-3d-yellow pb-btn-shimmer min-h-[48px] px-6 py-2.5 rounded-2xl bg-canva-yellow hover:brightness-105 text-canva-ink font-extrabold text-sm inline-flex items-center gap-2"
                >
                    {isClosingPlaying ? (
                        <>
                            <Pause className="w-4 h-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                            <span>JEDA AUDIO PENUTUP</span>
                            <span className="inline-flex items-end gap-0.5 h-3.5 ml-0.5" aria-hidden="true">
                                <span className="w-0.5 h-2.5 rounded-full bg-canva-ink pb-wave-bar pb-wave-1" />
                                <span className="w-0.5 h-3.5 rounded-full bg-canva-ink pb-wave-bar pb-wave-2" />
                                <span className="w-0.5 h-2 rounded-full bg-canva-ink pb-wave-bar pb-wave-3" />
                            </span>
                        </>
                    ) : (
                        <>
                            <Volume2 className="w-4 h-4 shrink-0 pb-icon-speaker" strokeWidth={2.25} aria-hidden="true" />
                            <span>AUDIO PENUTUP</span>
                        </>
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => {
                        playSfx('tap');
                        onHome();
                    }}
                    className="group pb-btn pb-btn-3d-green pb-btn-shimmer min-h-[48px] px-6 py-2.5 rounded-2xl bg-canva-green hover:brightness-105 text-white font-extrabold text-sm inline-flex items-center gap-2"
                >
                    <Home className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                    <span>KEMBALI KE HOME</span>
                </button>
            </div>
        </div>
    );
}

