import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Pause, Volume2, XCircle } from 'lucide-react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';
import AudioProgressStrip from './AudioProgressStrip';

const OPTION_STYLES = {
    coral: 'bg-canva-coral border-canva-coralDark text-white pb-btn-3d-coral',
    blue: 'bg-canva-blue border-canva-blueDark text-white pb-btn-3d-blue',
    green: 'bg-canva-green border-canva-greenDark text-white pb-btn-3d-green',
    amber: 'bg-canva-yellow border-canva-yellowDark text-canva-ink pb-btn-3d-yellow',
};

export default function QuizView({ chapter, onFinishQuiz, onBack }) {
    const { activeSource, isNarrationPlaying, toggleNarration, playSfx } = useAudiobookAudio();
    const questions = chapter.quiz_questions || [];

    const [currentIdx, setCurrentIdx] = useState(0);
    const [selectedOptionId, setSelectedOptionId] = useState(null);
    const [correctCount, setCorrectCount] = useState(0);

    if (questions.length === 0) {
        return (
            <div className="text-center py-8 space-y-4">
                <h1 className="font-display font-bold text-2xl text-canva-ink">Belum Ada Soal Kuis</h1>
                <p className="text-sm text-canva-muted">Guru belum menambahkan soal kuis untuk bab ini.</p>
                <button
                    type="button"
                    onClick={onBack}
                    className="group pb-btn pb-btn-3d-green pb-btn-shimmer min-h-[44px] px-5 py-2.5 rounded-2xl bg-canva-green text-white font-bold text-sm"
                >
                    Kembali ke Materi
                </button>
            </div>
        );
    }

    const question = questions[currentIdx];
    const hasAnswered = selectedOptionId !== null;
    const selectedOption = (question.options || []).find((o) => o.id === selectedOptionId);
    const isCorrectAnswer = Boolean(selectedOption?.is_correct);
    const liveScore = Math.round((correctCount / questions.length) * 100);
    const progressPercent = Math.round(((currentIdx + (hasAnswered ? 1 : 0)) / questions.length) * 100);

    const questionAudioSource = question.audio_url
        ? {
              key: `question-${question.id}`,
              label: `Audio Soal ${currentIdx + 1}`,
              audioUrl: question.audio_url,
              narrationText: question.question_text,
          }
        : null;
    const isQuestionAudioPlaying =
        questionAudioSource && activeSource?.key === questionAudioSource.key && isNarrationPlaying;

    const handlePickOption = (option) => {
        if (hasAnswered) return;
        setSelectedOptionId(option.id);
        if (option.is_correct) {
            playSfx('correct');
            setCorrectCount((prev) => prev + 1);
        } else {
            playSfx('wrong');
        }
    };

    const handleNext = () => {
        playSfx('tap');
        if (currentIdx < questions.length - 1) {
            setCurrentIdx((prev) => prev + 1);
            setSelectedOptionId(null);
        } else {
            const finalScore = Math.round((correctCount / questions.length) * 100);
            if (finalScore >= 70) {
                playSfx('celebrate');
            }
            onFinishQuiz({
                score: finalScore,
                correctCount,
                totalQuestions: questions.length,
            });
        }
    };

    const options = question.options || [];
    const optionGridClass = options.length <= 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2';

    return (
        <div className="space-y-6">
            {/* Top Progress Row */}
            <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold">
                    <span className="text-canva-ink">
                        Soal {currentIdx + 1} dari {questions.length}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-canva-pastelMint border border-canva-pastelMintBorder text-canva-green">
                        Skor: {liveScore} / 100
                    </span>
                </div>
                <div className="w-full h-3 bg-canva-canvas border border-canva-border rounded-full overflow-hidden">
                    <div
                        className="h-full bg-canva-greenBright transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
            </div>

            {/* Soft Blue Question Card */}
            <div className="rounded-3xl bg-canva-pastelBlue border-2 border-canva-pastelBlueBorder p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-white border border-canva-pastelBlueBorder text-canva-blue text-xs font-extrabold uppercase tracking-wide">
                        Kuis Seru #{currentIdx + 1}
                    </span>

                    {questionAudioSource && (
                        <button
                            type="button"
                            onClick={() => toggleNarration(questionAudioSource)}
                            className="group pb-btn pb-btn-3d-yellow pb-btn-shimmer min-h-[40px] px-3.5 py-1.5 rounded-full bg-canva-yellow border-2 border-canva-yellowDark text-canva-ink text-xs font-extrabold inline-flex items-center gap-1.5"
                        >
                            {isQuestionAudioPlaying ? (
                                <>
                                    <Pause className="w-3.5 h-3.5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                                    <span>Jeda Soal</span>
                                    <span className="inline-flex items-end gap-0.5 h-3 ml-0.5" aria-hidden="true">
                                        <span className="w-0.5 h-2 rounded-full bg-canva-ink pb-wave-bar pb-wave-1" />
                                        <span className="w-0.5 h-3 rounded-full bg-canva-ink pb-wave-bar pb-wave-2" />
                                        <span className="w-0.5 h-1.5 rounded-full bg-canva-ink pb-wave-bar pb-wave-3" />
                                    </span>
                                </>
                            ) : (
                                <>
                                    <Volume2 className="w-3.5 h-3.5 shrink-0 pb-icon-speaker" strokeWidth={2.25} aria-hidden="true" />
                                    <span>Dengar Soal</span>
                                </>
                            )}
                        </button>
                    )}
                </div>

                {question.image_url && (
                    <img
                        src={question.image_url}
                        alt={`Ilustrasi soal ${currentIdx + 1}`}
                        width="640"
                        height="360"
                        className="w-full max-h-64 object-contain rounded-2xl border border-canva-pastelBlueBorder bg-white"
                    />
                )}

                <h1 className="font-display font-bold text-2xl sm:text-3xl text-canva-ink leading-snug">
                    {question.question_text}
                </h1>
            </div>

            <AudioProgressStrip />

            {/* Tactile Answer Buttons */}
            <div className={`grid ${optionGridClass} gap-3.5`}>
                {options.map((opt) => {
                    const baseStyle = OPTION_STYLES[opt.color_key] || OPTION_STYLES.blue;
                    const isPicked = selectedOptionId === opt.id;
                    let stateOverlay = '';
                    if (hasAnswered) {
                        if (opt.is_correct && isPicked) {
                            stateOverlay = 'pb-quiz-pop ring-4 ring-canva-greenBright';
                        } else if (opt.is_correct) {
                            stateOverlay = 'ring-4 ring-canva-greenBright';
                        } else if (isPicked) {
                            stateOverlay = 'pb-quiz-shake ring-4 ring-canva-ink opacity-90';
                        } else {
                            stateOverlay = 'opacity-45';
                        }
                    }

                    return (
                        <button
                            key={opt.id}
                            type="button"
                            disabled={hasAnswered}
                            onClick={() => handlePickOption(opt)}
                            className={`group pb-btn min-h-[60px] px-6 py-4 rounded-2xl border-2 font-extrabold text-base sm:text-lg flex items-center justify-center gap-2.5 ${baseStyle} ${stateOverlay}`}
                        >
                            <span>{opt.option_text}</span>
                            {hasAnswered && opt.is_correct && (
                                <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                            )}
                            {hasAnswered && isPicked && !opt.is_correct && (
                                <XCircle className="w-5 h-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Instant Feedback & Explanation */}
            {hasAnswered && (
                <div
                    aria-live="polite"
                    className={`rounded-2xl border-2 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isCorrectAnswer
                            ? 'bg-canva-pastelMint border-canva-pastelMintBorder'
                            : 'bg-canva-pastelPeach border-canva-pastelPeachBorder'
                    }`}
                >
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 font-display font-bold text-lg text-canva-ink">
                            {isCorrectAnswer ? (
                                <>
                                    <CheckCircle2 className="w-5 h-5 text-canva-green" strokeWidth={2.5} aria-hidden="true" />
                                    <span>Benar! Hebat sekali.</span>
                                </>
                            ) : (
                                <>
                                    <XCircle className="w-5 h-5 text-canva-coral" strokeWidth={2.5} aria-hidden="true" />
                                    <span>Belum tepat, tetap semangat!</span>
                                </>
                            )}
                        </div>
                        {question.explanation && (
                            <p className="text-sm sm:text-base text-canva-ink font-medium">
                                {question.explanation}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleNext}
                        className="group pb-btn pb-btn-3d-green pb-btn-shimmer min-h-[48px] px-6 py-2.5 rounded-2xl bg-canva-green hover:brightness-105 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shrink-0"
                    >
                        <span>{currentIdx < questions.length - 1 ? 'SOAL BERIKUTNYA' : 'LIHAT HASIL KUISMU'}</span>
                        <ArrowRight className="w-4 h-4 pb-icon-slide group-hover:translate-x-1.5" strokeWidth={2.5} aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    );
}

