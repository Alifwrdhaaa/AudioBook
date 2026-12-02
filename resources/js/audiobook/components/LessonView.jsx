import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Lightbulb, Pause, RotateCw, Volume2 } from 'lucide-react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';
import AudioProgressStrip from './AudioProgressStrip';

const CARD_PASTEL = {
    mint: 'bg-canva-pastelMint border-canva-pastelMintBorder',
    blue: 'bg-canva-pastelBlue border-canva-pastelBlueBorder',
    yellow: 'bg-canva-pastelYellow border-canva-pastelYellowBorder',
    peach: 'bg-canva-pastelPeach border-canva-pastelPeachBorder',
};

const BADGE_PASTEL = {
    mint: 'bg-canva-green text-white',
    blue: 'bg-canva-blue text-white',
    yellow: 'bg-canva-yellow text-canva-ink',
    peach: 'bg-canva-coral text-white',
};

export default function LessonView({
    lessons,
    lessonIndex,
    onSelectLesson,
    onBack,
    onNext,
}) {
    const { activeSource, isNarrationPlaying, toggleNarration, playSfx } = useAudiobookAudio();
    const [flipped, setFlipped] = useState({});

    const lesson = lessons[lessonIndex] || null;
    if (!lesson) {
        return (
            <div className="space-y-6 text-center py-8">
                <h1 className="font-display font-bold text-2xl text-canva-ink">Materi Belum Tersedia</h1>
                <p className="text-sm text-canva-muted">Guru belum menambahkan halaman materi untuk bab ini.</p>
                <div className="flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="group pb-btn pb-btn-3d-white min-h-[44px] px-5 py-2.5 rounded-2xl bg-white border-2 border-canva-border font-bold text-sm"
                    >
                        KEMBALI
                    </button>
                    <button
                        type="button"
                        onClick={onNext}
                        className="group pb-btn pb-btn-3d-green pb-btn-shimmer min-h-[44px] px-5 py-2.5 rounded-2xl bg-canva-green text-white font-bold text-sm"
                    >
                        LANJUTKAN
                    </button>
                </div>
            </div>
        );
    }

    const audioSource = {
        key: `lesson-${lesson.id}`,
        label: `Audio Materi ${lessonIndex + 1}: ${lesson.title}`,
        audioUrl: lesson.audio_url,
        narrationText: lesson.narration_text || lesson.title,
    };
    const isLessonPlaying = activeSource?.key === audioSource.key && isNarrationPlaying;

    const cards = lesson.interactive_cards || [];
    const comparisonCards = cards.filter((c) => c.type === 'comparison');
    const flipCards = cards.filter((c) => c.type !== 'comparison');

    return (
        <div className="space-y-6">
            {/* Sub-chapter Pill Navigation when > 1 lesson */}
            {lessons.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 pb-4 border-b-2 border-canva-canvas" role="tablist" aria-label="Pilih sub-bab materi">
                    {lessons.map((item, idx) => {
                        const isActive = idx === lessonIndex;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => {
                                    playSfx('tap');
                                    onSelectLesson(idx);
                                }}
                                className={`pb-btn min-h-[40px] px-3.5 py-1.5 rounded-xl border-2 text-xs font-extrabold ${
                                    isActive
                                        ? 'bg-canva-blue text-white border-canva-blueDark pb-btn-3d-blue'
                                        : 'bg-canva-canvas text-canva-ink border-canva-border pb-btn-3d-white hover:border-canva-blueBright'
                                }`}
                            >
                                Materi {idx + 1}: {item.title}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Title & Subtitle */}
            <div className="space-y-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-canva-green">
                    MATERI {lessonIndex + 1} DARI {lessons.length}
                </span>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-canva-ink leading-snug">
                    {lesson.title}
                </h1>
                {lesson.subtitle && (
                    <p className="text-sm sm:text-base text-canva-muted">{lesson.subtitle}</p>
                )}
            </div>

            {/* Uploaded Image */}
            {lesson.image_url && (
                <figure className="rounded-2xl border-2 border-canva-border overflow-hidden bg-canva-canvas">
                    <img
                        src={lesson.image_url}
                        alt={lesson.image_caption || lesson.title}
                        width="800"
                        height="450"
                        className="w-full max-h-96 object-contain mx-auto bg-white"
                    />
                    {lesson.image_caption && (
                        <figcaption className="px-4 py-2.5 text-xs font-semibold text-canva-muted border-t border-canva-border bg-white text-center">
                            {lesson.image_caption}
                        </figcaption>
                    )}
                </figure>
            )}

            {/* Uploaded Video / YouTube */}
            {lesson.video_url && (
                <div className="rounded-2xl border-2 border-canva-border overflow-hidden bg-canva-ink">
                    {lesson.is_youtube ? (
                        <div className="relative w-full aspect-video">
                            <iframe
                                className="absolute inset-0 w-full h-full"
                                src={lesson.video_url}
                                title={lesson.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
                    ) : (
                        <video controls className="w-full aspect-video" controlsList="nodownload">
                            <source src={lesson.video_url} type="video/mp4" />
                            Browser tidak mendukung pemutaran video.
                        </video>
                    )}
                </div>
            )}

            {/* Rich Text Content */}
            {lesson.content_html && (
                <div
                    className="audiobook-prose"
                    dangerouslySetInnerHTML={{ __html: lesson.content_html }}
                />
            )}

            {/* Side-by-Side Comparison Cards */}
            {comparisonCards.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {comparisonCards.map((card, idx) => {
                        const colorKey = CARD_PASTEL[card.color] ? card.color : 'mint';
                        return (
                            <div
                                key={idx}
                                className={`rounded-2xl border-2 p-5 space-y-2.5 ${CARD_PASTEL[colorKey]}`}
                            >
                                <span
                                    className={`inline-block px-3 py-1 rounded-lg text-xs font-extrabold ${BADGE_PASTEL[colorKey]}`}
                                >
                                    {card.badge || 'POIN'}
                                </span>
                                <h2 className="font-display font-bold text-xl text-canva-ink">
                                    {card.front}
                                </h2>
                                <p className="text-sm sm:text-base text-canva-ink leading-relaxed">
                                    {card.back}
                                </p>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Tap-to-Reveal Flip Cards */}
            {flipCards.length > 0 && (
                <div className="space-y-3">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-canva-muted">
                        Ketuk kartu contoh untuk melihat jawabannya
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {flipCards.map((card, idx) => {
                            const key = `${lesson.id}-flip-${idx}`;
                            const isOpen = Boolean(flipped[key]);
                            const colorKey = CARD_PASTEL[card.color] ? card.color : 'mint';

                            return (
                                <button
                                    key={key}
                                    type="button"
                                    aria-pressed={isOpen}
                                    onClick={() => {
                                        playSfx('tap');
                                        setFlipped((prev) => ({ ...prev, [key]: !prev[key] }));
                                    }}
                                    className={`group pb-btn rounded-2xl border-2 p-5 text-left flex flex-col justify-between min-h-[150px] ${
                                        isOpen
                                            ? `${CARD_PASTEL[colorKey]} pb-btn-3d-white`
                                            : 'bg-white border-canva-border pb-btn-3d-white hover:border-canva-blueBright'
                                    }`}
                                >
                                    {!isOpen ? (
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="px-2.5 py-0.5 rounded-lg bg-canva-canvas border border-canva-border text-xs font-bold text-canva-ink">
                                                    Contoh #{idx + 1}
                                                </span>
                                                <RotateCw className="w-4 h-4 text-canva-muted" strokeWidth={2.25} aria-hidden="true" />
                                            </div>
                                            <p className="text-sm sm:text-base font-bold text-canva-ink leading-relaxed">
                                                &ldquo;{card.front}&rdquo;
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <span
                                                className={`inline-block px-3 py-0.5 rounded-lg text-xs font-extrabold ${BADGE_PASTEL[colorKey]}`}
                                            >
                                                {card.badge || 'JAWABAN'}
                                            </span>
                                            <p className="text-sm font-medium text-canva-ink leading-relaxed">
                                                {card.back}
                                            </p>
                                        </div>
                                    )}
                                    <span className="mt-3 text-xs font-bold text-canva-blue underline underline-offset-4">
                                        {isOpen ? 'Ketuk untuk kembali' : 'Ketuk untuk buka penjelasan'}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* INGAT! Callout Box */}
            {lesson.highlight_body && (
                <div className="rounded-2xl bg-canva-pastelYellow border-2 border-canva-pastelYellowBorder p-5 flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-canva-yellow text-canva-ink flex items-center justify-center shrink-0">
                        <Lightbulb className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                        <h3 className="font-display font-bold text-base sm:text-lg text-canva-ink">
                            {lesson.highlight_title || 'INGAT!'}
                        </h3>
                        <p className="text-sm sm:text-base text-canva-ink leading-relaxed font-medium">
                            {lesson.highlight_body}
                        </p>
                    </div>
                </div>
            )}

            <AudioProgressStrip />

            {/* Bottom Action Bar: KEMBALI, AUDIO MATERI, LANJUTKAN */}
            <div className="pt-3 border-t-2 border-canva-canvas flex flex-wrap items-center justify-between gap-3">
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

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() => toggleNarration(audioSource)}
                        className="group pb-btn pb-btn-3d-yellow pb-btn-shimmer min-h-[48px] px-5 py-2.5 rounded-2xl bg-canva-yellow hover:brightness-105 text-canva-ink font-extrabold text-sm inline-flex items-center gap-2"
                    >
                        {isLessonPlaying ? (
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
                                <span>AUDIO MATERI</span>
                            </>
                        )}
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
        </div>
    );
}

