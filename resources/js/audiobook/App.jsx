import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, BookOpen, RefreshCw } from 'lucide-react';
import { AudiobookAudioProvider, useAudiobookAudio } from './context/AudiobookAudioContext';
import TopHeaderBar from './components/TopHeaderBar';
import PillNavBar from './components/PillNavBar';
import HomeCoverView from './components/HomeCoverView';
import ObjectivesView from './components/ObjectivesView';
import OutcomeView from './components/OutcomeView';
import LessonView from './components/LessonView';
import QuizView from './components/QuizView';
import { ClosingView, QuizResultView } from './components/ResultAndClosingView';

function AudiobookWorkspace({ data, activeSlug, onSelectChapter }) {
    const { setPageSource } = useAudiobookAudio();
    const chapters = data?.chapters || [];
    const settings = data?.settings || {};

    const chapter = useMemo(() => {
        return chapters.find((c) => c.slug === activeSlug) || chapters[0] || null;
    }, [chapters, activeSlug]);

    const [step, setStep] = useState('home'); // home | tujuan | capaian | materi | kuis | hasil | penutup
    const [lessonIndex, setLessonIndex] = useState(0);
    const [quizKey, setQuizKey] = useState(0);
    const [quizResult, setQuizResult] = useState(null);

    useEffect(() => {
        setStep('home');
        setLessonIndex(0);
        setQuizResult(null);
    }, [chapter?.id]);

    // Sync active audio narration source cleanly with the current page
    useEffect(() => {
        if (!chapter) return;
        const lessons = chapter.lessons || [];
        if (step === 'home') {
            setPageSource({
                key: `opening-${chapter.id}`,
                label: `Audio Pembuka: ${chapter.title}`,
                audioUrl: chapter.opening_audio_url,
                narrationText: chapter.opening_narration_text,
            });
        } else if (step === 'tujuan') {
            setPageSource({
                key: `objectives-${chapter.id}`,
                label: `Tujuan Pembelajaran: ${chapter.title}`,
                audioUrl: chapter.objectives_audio_url,
                narrationText: chapter.objectives_narration_text,
            });
        } else if (step === 'capaian') {
            setPageSource({
                key: `outcome-${chapter.id}`,
                label: `Capaian Pembelajaran: ${chapter.title}`,
                audioUrl: chapter.learning_outcome_audio_url,
                narrationText: chapter.learning_outcome_narration_text,
            });
        } else if (step === 'materi' && lessons[lessonIndex]) {
            const l = lessons[lessonIndex];
            setPageSource({
                key: `lesson-${l.id}`,
                label: `Audio Materi ${lessonIndex + 1}: ${l.title}`,
                audioUrl: l.audio_url,
                narrationText: l.narration_text || l.title,
            });
        } else if (step === 'penutup') {
            setPageSource({
                key: `closing-${chapter.id}`,
                label: `Audio Penutup: ${chapter.title}`,
                audioUrl: chapter.closing_audio_url,
                narrationText: chapter.closing_narration_text,
            });
        }
    }, [chapter, step, lessonIndex, setPageSource]);

    if (!chapter) {
        return (
            <div className="min-h-screen flex flex-col justify-between">
                <TopHeaderBar settings={settings} chapters={[]} activeSlug="" onSelectChapter={() => {}} />
                <main className="max-w-3xl w-full mx-auto px-4 py-12">
                    <div className="bg-white rounded-3xl border-2 border-canva-border shadow-canva-card p-8 text-center space-y-3">
                        <BookOpen className="w-10 h-10 text-canva-green mx-auto" strokeWidth={2.25} aria-hidden="true" />
                        <h1 className="font-display font-bold text-2xl text-canva-ink">
                            Belum Ada Bab yang Diterbitkan
                        </h1>
                        <p className="text-sm sm:text-base text-canva-muted">
                            Guru belum mempublikasikan bab pembelajaran di platform ini.
                        </p>
                    </div>
                </main>
                <footer className="py-6 text-center text-xs font-semibold text-canva-muted">
                    {settings.footer_credit}
                </footer>
            </div>
        );
    }

    const lessons = chapter.lessons || [];
    const quizQuestions = chapter.quiz_questions || [];
    const hasQuiz = quizQuestions.length > 0;
    const lessonCount = Math.max(1, lessons.length);
    const totalPages = chapter.total_pages || 3 + lessonCount + (hasQuiz ? 2 : 0) + 1;

    let currentPage = 1;
    let leftMeta = `${(settings.subject_label || 'BAHASA INDONESIA').toUpperCase()} • ${(settings.grade_label || 'KELAS 5 SD').toUpperCase()}`;

    if (step === 'tujuan') {
        currentPage = 2;
        leftMeta = `TUJUAN PEMBELAJARAN • ${chapter.title.toUpperCase()}`;
    } else if (step === 'capaian') {
        currentPage = 3;
        leftMeta = `CAPAIAN PEMBELAJARAN • ${(settings.grade_label || 'KELAS 5 SD').toUpperCase()}`;
    } else if (step === 'materi') {
        currentPage = 4 + lessonIndex;
        leftMeta = `MODUL DIGITAL • MATERI ${lessonIndex + 1} DARI ${lessonCount}`;
    } else if (step === 'kuis') {
        currentPage = 4 + lessonCount;
        leftMeta = `PERMAINAN EDUKASI • ${quizQuestions.length} SOAL`;
    } else if (step === 'hasil') {
        currentPage = 5 + lessonCount;
        leftMeta = 'HASIL KUISMU';
    } else if (step === 'penutup') {
        currentPage = totalPages;
        leftMeta = `PENUTUP • ${chapter.title.toUpperCase()}`;
    }

    const goToStep = (targetStep) => {
        if (targetStep === 'materi') {
            setLessonIndex(0);
        }
        setStep(targetStep);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen flex flex-col justify-between bg-canva-canvas text-canva-ink">
            <div>
                <TopHeaderBar
                    settings={settings}
                    chapters={chapters}
                    activeSlug={chapter.slug}
                    onSelectChapter={onSelectChapter}
                    onGoHome={() => goToStep('home')}
                />

                <PillNavBar activeStep={step} hasQuiz={hasQuiz} onSelectStep={goToStep} />

                <main className="w-full max-w-5xl mx-auto px-4 pt-5 pb-10 space-y-3">
                    {/* Sub-Header Meta Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                        <span className="text-xs font-extrabold tracking-wider text-canva-muted uppercase">
                            {leftMeta}
                        </span>
                        <span className="px-3.5 py-1 rounded-full bg-white border-2 border-canva-border text-xs font-extrabold text-canva-ink">
                            HALAMAN {currentPage} / {totalPages}
                        </span>
                    </div>

                    {/* Main Centered White Card */}
                    <section
                        className={`${
                            step === 'home'
                                ? 'bg-gradient-to-r from-white via-white to-[#EFFAF5]'
                                : 'bg-white'
                        } rounded-3xl border-2 border-canva-border shadow-canva-card p-6 sm:p-8 lg:p-10`}
                    >
                        {step === 'home' && (
                            <HomeCoverView chapter={chapter} onStart={() => goToStep('tujuan')} />
                        )}

                        {step === 'tujuan' && (
                            <ObjectivesView
                                chapter={chapter}
                                onBack={() => goToStep('home')}
                                onNext={() => goToStep('capaian')}
                            />
                        )}

                        {step === 'capaian' && (
                            <OutcomeView
                                chapter={chapter}
                                onBack={() => goToStep('tujuan')}
                                onNext={() => goToStep('materi')}
                            />
                        )}

                        {step === 'materi' && (
                            <LessonView
                                lessons={lessons}
                                lessonIndex={lessonIndex}
                                onSelectLesson={(idx) => {
                                    setLessonIndex(idx);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                onBack={() => {
                                    if (lessonIndex > 0) {
                                        setLessonIndex((prev) => prev - 1);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    } else {
                                        goToStep('capaian');
                                    }
                                }}
                                onNext={() => {
                                    if (lessonIndex < lessons.length - 1) {
                                        setLessonIndex((prev) => prev + 1);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    } else if (hasQuiz) {
                                        goToStep('kuis');
                                    } else {
                                        goToStep('penutup');
                                    }
                                }}
                            />
                        )}

                        {step === 'kuis' && (
                            <QuizView
                                key={quizKey}
                                chapter={chapter}
                                onBack={() => {
                                    setLessonIndex(Math.max(0, lessons.length - 1));
                                    setStep('materi');
                                }}
                                onFinishQuiz={(res) => {
                                    setQuizResult(res);
                                    setStep('hasil');
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                            />
                        )}

                        {step === 'hasil' && (
                            <QuizResultView
                                result={quizResult}
                                onRetry={() => {
                                    setQuizKey((k) => k + 1);
                                    setStep('kuis');
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                onHome={() => goToStep('home')}
                                onClosing={() => goToStep('penutup')}
                            />
                        )}

                        {step === 'penutup' && (
                            <ClosingView chapter={chapter} onHome={() => goToStep('home')} />
                        )}
                    </section>
                </main>
            </div>

            <footer className="pb-8 pt-2 px-4 text-center text-xs sm:text-sm font-semibold text-canva-muted">
                {settings.footer_credit}
            </footer>
        </div>
    );
}

export default function App() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [data, setData] = useState(null);
    const [activeSlug, setActiveSlug] = useState(() => {
        const match = window.location.pathname.match(/^\/bab\/([^/?#]+)/);
        return match ? decodeURIComponent(match[1]) : '';
    });

    const fetchBootstrap = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await fetch('/api/v1/audiobook/bootstrap', {
                headers: { Accept: 'application/json' },
            });
            if (!response.ok) {
                throw new Error('Gagal memuat konten audiobook dari server.');
            }
            const json = await response.json();
            setData(json);
            if (!activeSlug && json.chapters?.length > 0) {
                setActiveSlug(json.chapters[0].slug);
            }
        } catch (err) {
            setError(err.message || 'Terjadi kendala saat membuka halaman.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBootstrap();
    }, []);

    const handleSelectChapter = (slug) => {
        setActiveSlug(slug);
        window.history.pushState({}, '', `/bab/${encodeURIComponent(slug)}`);
    };

    useEffect(() => {
        const onPop = () => {
            const match = window.location.pathname.match(/^\/bab\/([^/?#]+)/);
            if (match) {
                setActiveSlug(decodeURIComponent(match[1]));
            } else if (data?.chapters?.length > 0) {
                setActiveSlug(data.chapters[0].slug);
            }
        };
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, [data]);

    if (loading) {
        return (
            <div className="min-h-screen bg-canva-canvas flex items-center justify-center p-6" aria-live="polite">
                <div className="bg-white rounded-3xl border-2 border-canva-border shadow-canva-card p-8 max-w-md w-full text-center space-y-3">
                    <BookOpen className="w-10 h-10 text-canva-green mx-auto" strokeWidth={2.25} aria-hidden="true" />
                    <p className="font-display font-bold text-xl text-canva-ink">Membuka Petualangan Bahasa...</p>
                    <p className="text-sm text-canva-muted">Menyiapkan buku cerita dan audio belajar.</p>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="min-h-screen bg-canva-canvas flex items-center justify-center p-6" role="alert">
                <div className="bg-white rounded-3xl border-2 border-canva-coral p-8 max-w-md w-full text-center space-y-4">
                    <AlertCircle className="w-10 h-10 text-canva-coral mx-auto" strokeWidth={2.25} aria-hidden="true" />
                    <p className="font-bold text-canva-ink">{error || 'Konten gagal dimuat.'}</p>
                    <button
                        type="button"
                        onClick={fetchBootstrap}
                        className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-canva-green text-white font-bold text-sm inline-flex items-center gap-2"
                    >
                        <RefreshCw className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                        <span>Coba Muat Ulang</span>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <AudiobookAudioProvider bgmAudioUrl={data?.settings?.bgm_audio_url}>
            <AudiobookWorkspace
                data={data}
                activeSlug={activeSlug}
                onSelectChapter={handleSelectChapter}
            />
        </AudiobookAudioProvider>
    );
}

