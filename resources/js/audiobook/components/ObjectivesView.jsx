import React from 'react';
import { ArrowLeft, ArrowRight, Pause, Target, Volume2 } from 'lucide-react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';
import AudioProgressStrip from './AudioProgressStrip';

const PASTEL_STYLES = {
    mint: 'bg-canva-pastelMint border-canva-pastelMintBorder',
    blue: 'bg-canva-pastelBlue border-canva-pastelBlueBorder',
    yellow: 'bg-canva-pastelYellow border-canva-pastelYellowBorder',
    peach: 'bg-canva-pastelPeach border-canva-pastelPeachBorder',
};

const BADGE_STYLES = {
    mint: 'bg-canva-green text-white',
    blue: 'bg-canva-blue text-white',
    yellow: 'bg-canva-yellow text-canva-ink',
    peach: 'bg-canva-coral text-white',
};

export default function ObjectivesView({ chapter, onBack, onNext }) {
    const { activeSource, isNarrationPlaying, toggleNarration, playSfx } = useAudiobookAudio();
    const objectives = chapter.objectives || [];

    const audioSource = {
        key: `objectives-${chapter.id}`,
        label: `Tujuan Pembelajaran: ${chapter.title}`,
        audioUrl: chapter.objectives_audio_url,
        narrationText: chapter.objectives_narration_text,
    };
    const isObjectivesPlaying = activeSource?.key === audioSource.key && isNarrationPlaying;

    const gridCols = objectives.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3';

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-canva-canvas">
                <div className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-2xl bg-canva-pastelMint border-2 border-canva-pastelMintBorder text-canva-green flex items-center justify-center shrink-0">
                        <Target className="w-6 h-6" strokeWidth={2.25} aria-hidden="true" />
                    </span>
                    <div>
                        <h1 className="font-display font-bold text-2xl sm:text-3xl text-canva-ink">
                            Tujuan Pembelajaran
                        </h1>
                        <p className="text-sm text-canva-muted">
                            Setelah mempelajari bab ini, kamu diharapkan dapat mencapai target berikut.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => toggleNarration(audioSource)}
                    className="group pb-btn pb-btn-3d-yellow pb-btn-shimmer min-h-[44px] px-4 py-2 rounded-full bg-canva-yellow border-2 border-canva-yellowDark text-canva-ink font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
                >
                    {isObjectivesPlaying ? (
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
                            <span>AUDIO TUJUAN</span>
                        </>
                    )}
                </button>
            </div>

            {objectives.length === 0 ? (
                <div className="p-6 rounded-2xl bg-canva-pastelMint border-2 border-canva-pastelMintBorder text-sm font-medium text-canva-ink">
                    Belum ada daftar tujuan khusus yang ditambahkan untuk bab ini.
                </div>
            ) : (
                <div className={`grid grid-cols-1 ${gridCols} gap-4`}>
                    {objectives.map((item, idx) => {
                        const colorKey = PASTEL_STYLES[item.color] ? item.color : 'mint';
                        return (
                            <article
                                key={idx}
                                className={`rounded-2xl border-2 p-5 space-y-3 ${PASTEL_STYLES[colorKey]}`}
                            >
                                <span
                                    className={`inline-flex items-center justify-center w-10 h-10 rounded-xl font-display font-bold text-base ${BADGE_STYLES[colorKey]}`}
                                >
                                    {item.number || String(idx + 1).padStart(2, '0')}
                                </span>
                                <h2 className="font-display font-bold text-xl text-canva-ink leading-snug">
                                    {item.title}
                                </h2>
                                <p className="text-sm sm:text-base text-canva-ink leading-relaxed">
                                    {item.description}
                                </p>
                            </article>
                        );
                    })}
                </div>
            )}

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
                    <span>LANJUTKAN</span>
                    <ArrowRight className="w-4 h-4 pb-icon-slide group-hover:translate-x-1.5" strokeWidth={2.5} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

