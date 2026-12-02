import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Award,
    CheckCircle2,
    Flame,
    RotateCcw,
    Trophy,
    XCircle,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAudioEngine } from '../context/AudioEngineContext';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function QuizEngineView({
    quizId,
    onStudentSync,
    onQuizCompleted,
    onBackToModule,
    onBackToHub,
}) {
    const { playTap, playCorrect, playWrong, playCelebrate } = useAudioEngine();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [quiz, setQuiz] = useState(null);

    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState({});
    const [checkedMap, setCheckedMap] = useState({});
    const [checking, setChecking] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [streak, setStreak] = useState(0);
    const [bestStreak, setBestStreak] = useState(0);

    const [scorecard, setScorecard] = useState(null);
    const [showReview, setShowReview] = useState(false);
    const [mode, setMode] = useState('play'); // 'play' | 'scorecard'

    const draftKey = `pb_quiz_draft_${quizId}`;

    const fetchQuiz = async () => {
        setLoading(true);
        setError('');
        try {
            const payload = await apiRequest(`/student/api/v1/quizzes/${quizId}`);
            const q = payload.quiz;
            setQuiz(q);

            // Restore draft if available
            try {
                const rawDraft = localStorage.getItem(draftKey);
                if (rawDraft) {
                    const parsed = JSON.parse(rawDraft);
                    if (parsed && typeof parsed === 'object') {
                        setAnswers(parsed.answers || {});
                    }
                }
            } catch {
                // Ignore localStorage parsing issues
            }

            if (q.latest_review && !q.can_retry) {
                setScorecard({
                    attempt: {
                        score: q.latest_review.score,
                        is_passed: q.latest_review.is_passed,
                        correct_count: (q.latest_review.items || []).filter((i) => i.is_correct === true).length,
                        total_questions: (q.latest_review.items || []).length,
                        has_essay: (q.latest_review.items || []).some((i) => i.question_type === 'essay'),
                        passing_score: q.passing_score,
                        attempts_used: q.attempts_used,
                        max_attempt: q.max_attempt,
                        can_retry: q.can_retry,
                    },
                    xp_awarded: 0,
                    review_items: q.latest_review.items || [],
                });
                setMode('scorecard');
            } else {
                setMode('play');
            }
        } catch (err) {
            setError(err.message || 'Gagal memuat soal kuis.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuiz();
    }, [quizId]);

    useEffect(() => {
        if (!quiz) return;
        try {
            localStorage.setItem(draftKey, JSON.stringify({ answers }));
        } catch {
            // Ignore quota errors
        }
    }, [answers, draftKey, quiz]);

    const fireCelebration = () => {
        playCelebrate();
        const reduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reduced) {
            confetti({
                particleCount: 70,
                spread: 65,
                origin: { y: 0.65 },
                colors: ['#167A4B', '#2563EB', '#F59E0B'],
            });
        }
    };

    if (loading) {
        return (
            <div className="storybook-card-flat p-8 bg-white text-center space-y-3" aria-live="polite">
                <p className="font-display font-bold text-xl text-sb-ink">Menyiapkan Kuis Seru...</p>
                <p className="text-sm text-sb-slate">Sedang mengambil daftar pertanyaan dari Guru.</p>
            </div>
        );
    }

    if (error || !quiz) {
        return (
            <div className="storybook-card p-6 bg-sb-coralLight border-sb-coral text-center space-y-4" role="alert">
                <AlertCircle className="w-10 h-10 text-sb-coralText mx-auto" strokeWidth={2.25} aria-hidden="true" />
                <p className="font-semibold text-sb-coralText">{error || 'Kuis tidak ditemukan.'}</p>
                <button type="button" onClick={fetchQuiz} className="storybook-btn-secondary">
                    Coba Lagi
                </button>
            </div>
        );
    }

    const questions = quiz.questions || [];
    if (questions.length === 0) {
        return (
            <div className="storybook-card-flat p-8 bg-white text-center space-y-3">
                <Trophy className="w-10 h-10 text-sb-slate mx-auto" strokeWidth={2.25} aria-hidden="true" />
                <h3 className="font-display font-bold text-xl text-sb-ink">Belum Ada Soal Kuis</h3>
                <p className="text-sm text-sb-slate">Guru belum menambahkan pertanyaan pada kuis ini.</p>
                <button type="button" onClick={onBackToModule} className="storybook-btn-secondary">
                    Kembali ke Materi
                </button>
            </div>
        );
    }

    const activeQuestion = questions[currentIdx];
    const currentAnswer = answers[activeQuestion.id] || {};
    const checkedResult = checkedMap[activeQuestion.id] || null;

    const selectOption = (optionId) => {
        if (checkedResult) return;
        playTap();
        setAnswers((prev) => ({
            ...prev,
            [activeQuestion.id]: { question_id: activeQuestion.id, option_id: optionId },
        }));
    };

    const setEssayText = (text) => {
        if (checkedResult) return;
        setAnswers((prev) => ({
            ...prev,
            [activeQuestion.id]: { question_id: activeQuestion.id, answer_text: text },
        }));
    };

    const handleCheckAnswer = async () => {
        if (!activeQuestion || checkedResult) return;
        setChecking(true);
        setError('');
        try {
            const payload = await apiRequest(`/student/api/v1/quizzes/${quiz.id}/check-answer`, {
                method: 'POST',
                body: JSON.stringify({
                    question_id: activeQuestion.id,
                    option_id: currentAnswer.option_id || null,
                    answer_text: currentAnswer.answer_text || null,
                }),
            });

            setCheckedMap((prev) => ({ ...prev, [activeQuestion.id]: payload }));
            if (payload.is_correct === true) {
                playCorrect();
                setStreak((prev) => {
                    const next = prev + 1;
                    setBestStreak((b) => Math.max(b, next));
                    return next;
                });
            } else if (payload.is_correct === false) {
                playWrong();
                setStreak(0);
            } else {
                playTap();
            }
        } catch (err) {
            setError(err.message || 'Gagal memeriksa jawaban.');
        } finally {
            setChecking(false);
        }
    };

    const handleSubmitQuiz = async () => {
        setSubmitting(true);
        setError('');
        try {
            const formattedAnswers = questions.map((q) => {
                const ans = answers[q.id] || {};
                return {
                    question_id: q.id,
                    option_id: ans.option_id || null,
                    answer_text: ans.answer_text || null,
                };
            });

            const payload = await apiRequest(`/student/api/v1/quizzes/${quiz.id}/submit`, {
                method: 'POST',
                body: JSON.stringify({ answers: formattedAnswers }),
            });

            try {
                localStorage.removeItem(draftKey);
            } catch {
                // Ignore
            }

            if (payload.student && onStudentSync) {
                onStudentSync(payload.student);
            }
            if (onQuizCompleted) {
                onQuizCompleted();
            }

            setScorecard(payload);
            setMode('scorecard');
            setShowReview(false);
            if (payload.attempt?.is_passed) {
                fireCelebration();
            }
        } catch (err) {
            setError(err.message || 'Gagal menyimpan hasil kuis.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleRetry = () => {
        playTap();
        setAnswers({});
        setCheckedMap({});
        setCurrentIdx(0);
        setStreak(0);
        setBestStreak(0);
        setShowReview(false);
        setMode('play');
    };

    if (mode === 'scorecard' && scorecard) {
        const { attempt, xp_awarded: xpAwarded, review_items: reviewItems = [] } = scorecard;
        const passed = Boolean(attempt.is_passed);

        return (
            <div className="space-y-6">
                <div className="storybook-card p-6 sm:p-8 bg-white text-center space-y-5">
                    <div
                        className={`w-16 h-16 rounded-2xl border-2 border-sb-ink mx-auto flex items-center justify-center ${
                            attempt.has_essay
                                ? 'bg-sb-amberLight text-sb-amberText'
                                : passed
                                ? 'bg-sb-forest text-white'
                                : 'bg-sb-cobalt text-white'
                        }`}
                    >
                        <Trophy className="w-8 h-8" strokeWidth={2.25} aria-hidden="true" />
                    </div>

                    <div className="space-y-1.5">
                        <h3 className="font-display font-bold text-2xl sm:text-3xl text-sb-ink">
                            Hasil Kuismu
                        </h3>
                        <p className="text-sm sm:text-base text-sb-slate font-medium">
                            {attempt.has_essay
                                ? 'Jawaban esai sudah terkirim dan sedang menunggu penilaian Guru.'
                                : passed
                                ? 'Selamat, kamu berhasil melampaui batas nilai lulus modul ini.'
                                : 'Terus berlatih! Kamu masih bisa meninjau pembahasan dan mencoba lagi.'}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
                        <div className="p-4 rounded-xl bg-sb-paper border-2 border-sb-ink">
                            <div className="text-xs font-bold text-sb-slate">Skor Akhir</div>
                            <div className="font-display font-bold text-2xl text-sb-ink mt-1">
                                {attempt.score !== null ? attempt.score : 'Menunggu'}
                            </div>
                        </div>
                        <div className="p-4 rounded-xl bg-sb-forestLight border-2 border-sb-forestBorder">
                            <div className="text-xs font-bold text-sb-forestText">Jawaban Benar</div>
                            <div className="font-display font-bold text-2xl text-sb-forestText mt-1">
                                {attempt.correct_count}/{attempt.total_questions}
                            </div>
                        </div>
                        <div className="p-4 rounded-xl bg-sb-amberLight border-2 border-sb-ink">
                            <div className="text-xs font-bold text-sb-amberText">Bonus XP</div>
                            <div className="font-display font-bold text-2xl text-sb-ink mt-1">
                                +{xpAwarded ?? 0}
                            </div>
                        </div>
                        <div className="p-4 rounded-xl bg-sb-sand border-2 border-sb-ink">
                            <div className="text-xs font-bold text-sb-slate">Beruntun Terbaik</div>
                            <div className="font-display font-bold text-2xl text-sb-ink mt-1">
                                {bestStreak}x
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => {
                                playTap();
                                setShowReview((prev) => !prev);
                            }}
                            className="storybook-btn-secondary"
                        >
                            <span>{showReview ? 'Tutup Pembahasan' : 'Tinjau Pembahasan'}</span>
                        </button>

                        {attempt.can_retry && (
                            <button type="button" onClick={handleRetry} className="storybook-btn-amber">
                                <RotateCcw className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                                <span>
                                    Coba Lagi ({attempt.attempts_used}/{attempt.max_attempt})
                                </span>
                            </button>
                        )}

                        <button type="button" onClick={onBackToHub} className="storybook-btn-primary">
                            <span>Kembali ke Rak Modul</span>
                        </button>
                    </div>
                </div>

                {showReview && reviewItems.length > 0 && (
                    <div className="space-y-4">
                        <h4 className="font-display font-bold text-xl text-sb-ink">Pembahasan Soal</h4>
                        {reviewItems.map((item, idx) => (
                            <div key={item.question_id || idx} className="storybook-card-flat p-5 bg-white space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                    <p className="font-semibold text-base text-sb-ink">
                                        <span className="font-bold mr-2">{idx + 1}.</span>
                                        {item.question}
                                    </p>
                                    {item.is_correct === true && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sb-forest text-white text-xs font-bold shrink-0">
                                            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
                                            <span>Benar</span>
                                        </span>
                                    )}
                                    {item.is_correct === false && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sb-coral text-white text-xs font-bold shrink-0">
                                            <XCircle className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
                                            <span>Kurang Tepat</span>
                                        </span>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                                    <div className="p-3 rounded-xl bg-sb-paper border border-sb-ink/30">
                                        <span className="text-xs font-bold text-sb-slate block">Jawaban Kamu:</span>
                                        <span className="font-semibold text-sb-ink">
                                            {item.selected_text || '(Tidak dijawab)'}
                                        </span>
                                    </div>
                                    {item.correct_text && (
                                        <div className="p-3 rounded-xl bg-sb-forestLight border border-sb-forestBorder">
                                            <span className="text-xs font-bold text-sb-forestText block">Kunci Jawaban:</span>
                                            <span className="font-semibold text-sb-ink">{item.correct_text}</span>
                                        </div>
                                    )}
                                </div>

                                {item.explanation && (
                                    <p className="text-sm text-sb-ink bg-sb-sand p-3 rounded-xl border border-sb-ink/20">
                                        <strong className="mr-1">Penjelasan:</strong>
                                        {item.explanation}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    const isLastQuestion = currentIdx === questions.length - 1;
    const hasAnsweredCurrent =
        activeQuestion.question_type === 'essay'
            ? Boolean(currentAnswer.answer_text && currentAnswer.answer_text.trim() !== '')
            : Boolean(currentAnswer.option_id);
    const answeredCount = questions.filter((q) => {
        const a = answers[q.id];
        return q.question_type === 'essay'
            ? Boolean(a?.answer_text && a.answer_text.trim() !== '')
            : Boolean(a?.option_id);
    }).length;

    return (
        <div className="space-y-5">
            {/* Quiz Header Bar */}
            <div className="storybook-card-flat p-4 sm:p-5 bg-white flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-sb-slate">
                        Kuis Latihan | KKM {quiz.passing_score}
                    </p>
                    <h3 className="font-display font-bold text-xl text-sb-ink">{quiz.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sb-amberLight border-2 border-sb-ink text-sb-amberText text-xs font-bold">
                        <Flame className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                        <span>Beruntun: {streak}</span>
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-sb-sand border-2 border-sb-ink text-xs font-bold text-sb-ink">
                        Soal {currentIdx + 1} dari {questions.length}
                    </span>
                </div>
            </div>

            {error && (
                <div className="p-4 rounded-xl bg-sb-coralLight border-2 border-sb-coral text-sb-coralText text-sm font-semibold" role="alert">
                    {error}
                </div>
            )}

            {/* Question Card */}
            <div className="storybook-card p-6 sm:p-8 bg-white space-y-6">
                <div className="space-y-2">
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-sb-cobaltLight border border-sb-cobalt text-sb-cobaltText text-xs font-bold">
                        {activeQuestion.question_type === 'true_false'
                            ? 'Benar atau Salah'
                            : activeQuestion.question_type === 'essay'
                            ? 'Pertanyaan Uraian'
                            : 'Pilihan Ganda'}
                    </span>
                    <h4 className="font-display font-bold text-xl sm:text-2xl text-sb-ink leading-snug whitespace-pre-line">
                        {activeQuestion.question}
                    </h4>
                </div>

                {/* Options */}
                {activeQuestion.question_type === 'essay' ? (
                    <div>
                        <label htmlFor={`essay-${activeQuestion.id}`} className="block text-sm font-bold text-sb-ink mb-2">
                            Tulis jawabanmu dengan kalimatmu sendiri:
                        </label>
                        <textarea
                            id={`essay-${activeQuestion.id}`}
                            rows={4}
                            disabled={Boolean(checkedResult)}
                            value={currentAnswer.answer_text || ''}
                            onChange={(e) => setEssayText(e.target.value)}
                            placeholder="Ketik jawabanmu di sini..."
                            className="w-full p-4 rounded-xl bg-sb-paper border-2 border-sb-ink text-base font-medium text-sb-ink focus:bg-white focus:border-sb-cobalt"
                        />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3" role="radiogroup" aria-label="Pilihan jawaban">
                        {(activeQuestion.options || []).map((opt, idx) => {
                            const isSelected = currentAnswer.option_id === opt.id;
                            const isCorrectOpt = checkedResult && checkedResult.correct_option_id === opt.id;
                            const isWrongPicked =
                                checkedResult && isSelected && checkedResult.is_correct === false;

                            let cardClasses = 'bg-sb-paper border-sb-ink/50 hover:border-sb-ink hover:bg-sb-sand/60';
                            let badgeClasses = 'bg-white border-sb-ink text-sb-ink';

                            if (checkedResult) {
                                if (isCorrectOpt) {
                                    cardClasses = 'bg-sb-forestLight border-sb-forestBorder';
                                    badgeClasses = 'bg-sb-forest border-sb-ink text-white';
                                } else if (isWrongPicked) {
                                    cardClasses = 'bg-sb-coralLight border-sb-coral';
                                    badgeClasses = 'bg-sb-coral border-sb-ink text-white';
                                } else {
                                    cardClasses = 'bg-white border-sb-ink/25 opacity-75';
                                }
                            } else if (isSelected) {
                                cardClasses = 'bg-sb-cobaltLight border-sb-cobalt shadow-tactile-sm';
                                badgeClasses = 'bg-sb-cobalt border-sb-ink text-white';
                            }

                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={isSelected}
                                    disabled={Boolean(checkedResult)}
                                    onClick={() => selectOption(opt.id)}
                                    className={`w-full min-h-[56px] p-4 rounded-xl border-2 text-left flex items-center justify-between gap-3 transition-all ${cardClasses}`}
                                >
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        <span
                                            className={`w-9 h-9 rounded-lg border-2 font-display font-bold text-sm flex items-center justify-center shrink-0 ${badgeClasses}`}
                                        >
                                            {OPTION_LETTERS[idx] || idx + 1}
                                        </span>
                                        <span className="text-sm sm:text-base font-semibold text-sb-ink leading-snug">
                                            {opt.option_text}
                                        </span>
                                    </div>

                                    {checkedResult && isCorrectOpt && (
                                        <CheckCircle2 className="w-5 h-5 text-sb-forestText shrink-0" strokeWidth={2.25} aria-hidden="true" />
                                    )}
                                    {checkedResult && isWrongPicked && (
                                        <XCircle className="w-5 h-5 text-sb-coralText shrink-0" strokeWidth={2.25} aria-hidden="true" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Instant Explanation Feedback Box */}
                {checkedResult && (
                    <div
                        aria-live="polite"
                        className={`p-4 sm:p-5 rounded-xl border-2 space-y-1.5 ${
                            checkedResult.is_correct === true
                                ? 'bg-sb-forestLight border-sb-forestBorder text-sb-forestText'
                                : checkedResult.is_correct === false
                                ? 'bg-sb-coralLight border-sb-coral text-sb-coralText'
                                : 'bg-sb-amberLight border-sb-ink text-sb-ink'
                        }`}
                    >
                        <div className="flex items-center gap-2 font-display font-bold text-lg">
                            {checkedResult.is_correct === true && (
                                <>
                                    <CheckCircle2 className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                                    <span>Benar! Hebat sekali.</span>
                                </>
                            )}
                            {checkedResult.is_correct === false && (
                                <>
                                    <XCircle className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                                    <span>Belum Tepat</span>
                                </>
                            )}
                            {checkedResult.is_correct === null && (
                                <>
                                    <Award className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                                    <span>Jawaban Tercatat</span>
                                </>
                            )}
                        </div>
                        <p className="text-sm sm:text-base font-medium text-sb-ink">
                            {checkedResult.explanation}
                        </p>
                    </div>
                )}

                {/* Footer Controls */}
                <div className="pt-4 border-t-2 border-sb-sand flex flex-wrap items-center justify-between gap-3">
                    <button
                        type="button"
                        disabled={currentIdx === 0}
                        onClick={() => {
                            playTap();
                            setCurrentIdx((i) => Math.max(0, i - 1));
                        }}
                        className="storybook-btn-secondary text-sm disabled:opacity-40"
                    >
                        <ArrowLeft className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                        <span>Sebelumnya</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-2.5">
                        {!checkedResult && (
                            <button
                                type="button"
                                disabled={!hasAnsweredCurrent || checking}
                                onClick={handleCheckAnswer}
                                className="storybook-btn-cobalt text-sm sm:text-base"
                            >
                                <span>{checking ? 'Memeriksa...' : 'Periksa Jawaban'}</span>
                            </button>
                        )}

                        {!isLastQuestion ? (
                            <button
                                type="button"
                                onClick={() => {
                                    playTap();
                                    setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
                                }}
                                className={checkedResult ? 'storybook-btn-primary text-sm sm:text-base' : 'storybook-btn-secondary text-sm'}
                            >
                                <span>Soal Berikutnya</span>
                                <ArrowRight className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            </button>
                        ) : (
                            <button
                                type="button"
                                disabled={submitting || answeredCount === 0}
                                onClick={handleSubmitQuiz}
                                className="storybook-btn-primary text-sm sm:text-base"
                            >
                                <Trophy className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                                <span>{submitting ? 'Menyimpan Nilai...' : 'Lihat Hasil Kuismu'}</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

