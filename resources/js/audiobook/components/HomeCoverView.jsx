import React from 'react';
import { ArrowRight, Pause, Volume2 } from 'lucide-react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';
import AudioProgressStrip from './AudioProgressStrip';
import InteractiveSchoolIllustration from './InteractiveSchoolIllustration';

function SparkleIcon() {
    return (
        <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
        >
            <path
                d="M12 2 Q13.8 10.2 22 12 Q13.8 13.8 12 22 Q10.2 13.8 2 12 Q10.2 10.2 12 2 Z"
                fill="#F4B829"
            />
        </svg>
    );
}

function renderTwoToneTitle(rawTitle) {
    const words = String(rawTitle || 'OPINI DAN FAKTA')
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    return words.map((word, index) => (
        <React.Fragment key={`${word}-${index}`}>
            {index > 0 && ' '}
            <span className={index % 2 === 0 ? 'text-[#398856]' : 'text-[#2574DB]'}>{word}</span>
        </React.Fragment>
    ));
}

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
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
                {/* Left Copy & CTA */}
                <div className="lg:col-span-7 space-y-5">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF2C0] text-[#785413] px-4 py-1.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider font-nunito">
                        <SparkleIcon />
                        <span>{chapter.badge_text || 'BELAJAR SAMBIL BERMAIN'}</span>
                    </span>

                    <div className="space-y-2.5">
                        <h1 className="font-display font-bold uppercase leading-[1.05] tracking-tight text-5xl sm:text-6xl break-words">
                            {renderTwoToneTitle(chapter.title)}
                        </h1>
                        {chapter.subtitle && (
                            <p className="font-nunito text-xl font-bold text-[#18314F] leading-snug">
                                {chapter.subtitle}
                            </p>
                        )}
                    </div>

                    {chapter.tagline && (
                        <p className="font-nunito text-lg font-bold text-[#2574DB] leading-relaxed">
                            {chapter.tagline}
                        </p>
                    )}

                    <div className="pt-2 flex flex-wrap items-center gap-3.5">
                        <span className="inline-flex pb-cta-float">
                            <button
                                type="button"
                                onClick={() => {
                                    playSfx('tap');
                                    onStart();
                                }}
                                className="group pb-btn pb-btn-3d-green pb-btn-shimmer min-h-[52px] px-7 py-3 rounded-2xl bg-[#3FA368] hover:bg-[#37945D] text-white font-nunito font-extrabold text-base inline-flex items-center gap-2"
                            >
                                <span>Mulai Belajar</span>
                                <ArrowRight
                                    className="w-5 h-5 pb-icon-slide group-hover:translate-x-1.5"
                                    strokeWidth={2.5}
                                    aria-hidden="true"
                                />
                            </button>
                        </span>

                        <button
                            type="button"
                            onClick={() => toggleNarration(openingSource)}
                            className="group pb-btn pb-btn-3d-yellow pb-btn-shimmer min-h-[52px] px-6 py-3 rounded-2xl bg-[#FAD25A] hover:bg-[#F5C642] text-[#1F2937] font-nunito font-extrabold text-sm sm:text-base inline-flex items-center gap-2 uppercase tracking-wide"
                        >
                            {isOpeningActive ? (
                                <>
                                    <Pause className="w-5 h-5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                                    <span>Jeda Audio</span>
                                    <span className="inline-flex items-end gap-0.5 h-3.5 ml-0.5" aria-hidden="true">
                                        <span className="w-0.5 h-2.5 rounded-full bg-[#1F2937] pb-wave-bar pb-wave-1" />
                                        <span className="w-0.5 h-3.5 rounded-full bg-[#1F2937] pb-wave-bar pb-wave-2" />
                                        <span className="w-0.5 h-2 rounded-full bg-[#1F2937] pb-wave-bar pb-wave-3" />
                                    </span>
                                </>
                            ) : (
                                <>
                                    <Volume2
                                        className="w-5 h-5 shrink-0 pb-icon-speaker"
                                        strokeWidth={2.25}
                                        aria-hidden="true"
                                    />
                                    <span>AUDIO PEMBUKA</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Right Animated School & 3 Students Illustration */}
                <div className="lg:col-span-5">
                    <InteractiveSchoolIllustration
                        coverImageUrl={chapter.cover_image_url}
                        chapterTitle={chapter.title}
                        isNarrating={isNarrationPlaying}
                        onInteract={() => playSfx('tap')}
                    />
                </div>
            </div>

            <AudioProgressStrip />
        </div>
    );
}
