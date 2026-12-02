import React, { useEffect, useMemo, useState } from 'react';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Compass,
    Headphones,
    Layers,
    Play,
    RefreshCw,
    Target,
    Trophy,
    User,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAudioEngine } from '../context/AudioEngineContext';
import JourneyStepper, { JOURNEY_STAGES } from '../components/JourneyStepper';
import InteractiveMaterialBlocks from '../components/InteractiveMaterialBlocks';
import QuizEngineView from './QuizEngineView';

export default function ModuleJourneyView({
    slug,
    initialStage = 'home',
    initialMaterialId = null,
    initialQuizId = null,
    onNavigate,
    onStudentSync,
}) {
    const { loadTrack, playTap, playCorrect } = useAudioEngine();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [moduleData, setModuleData] = useState(null);

    const stageStorageKey = `pb_module_stage_${slug}`;
    const [activeStage, setActiveStage] = useState(() => {
        if (initialStage && initialStage !== 'home') return initialStage;
        try {
            const saved = localStorage.getItem(stageStorageKey);
            if (saved && JOURNEY_STAGES.some((s) => s.key === saved)) {
                return saved;
            }
        } catch {
            // Ignore
        }
        return 'home';
    });

    const [activeMaterialIdx, setActiveMaterialIdx] = useState(0);
    const [activeQuizId, setActiveQuizId] = useState(initialQuizId || null);
    const [completingId, setCompletingId] = useState(null);
    const [completionBanner, setCompletionBanner] = useState('');

    const fetchModule = async () => {
        setLoading(true);
        setError('');
        try {
            const payload = await apiRequest(`/student/api/v1/modules/${encodeURIComponent(slug)}`);
            const mod = payload.module;
            setModuleData(mod);

            const materials = mod?.stages?.materi || [];
            if (initialMaterialId) {
                const idx = materials.findIndex((m) => m.id === Number(initialMaterialId));
                if (idx >= 0) setActiveMaterialIdx(idx);
            }

            const quizzes = mod?.stages?.kuis || [];
            if (initialQuizId) {
                setActiveQuizId(Number(initialQuizId));
            } else if (quizzes.length > 0) {
                setActiveQuizId(quizzes[0].id);
            }
        } catch (err) {
            setError(err.message || 'Gagal membuka modul pelajaran.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchModule();
    }, [slug]);

    useEffect(() => {
        try {
            localStorage.setItem(stageStorageKey, activeStage);
        } catch {
            // Ignore
        }
    }, [activeStage, stageStorageKey]);

    const playlist = useMemo(() => moduleData?.audio_playlist || [], [moduleData]);

    const playStageTrack = (stageKey, materialId = null) => {
        if (!playlist.length) return;
        let track = null;
        if (materialId) {
            track = playlist.find((t) => t.material_id === materialId);
        }
        if (!track) {
            track = playlist.find((t) => t.stage === stageKey) || playlist[0];
        }
        if (track) {
            loadTrack(track, true);
        }
    };

    // Load default track without auto-playing when module arrives
    useEffect(() => {
        if (!moduleData || !playlist.length) return;
        const defaultTrack = playlist.find((t) => t.stage === activeStage) || playlist[0];
        if (defaultTrack) {
            loadTrack(defaultTrack, false);
        }
    }, [moduleData?.id]);

    const handleCompleteMaterial = async (material) => {
        if (!material) return;
        setCompletingId(material.id);
        setCompletionBanner('');
        try {
            const payload = await apiRequest(`/student/api/v1/materials/${material.id}/complete`, {
                method: 'POST',
            });
            playCorrect();
            if (payload.student && onStudentSync) {
                onStudentSync(payload.student);
            }

            setModuleData((prev) => {
                if (!prev) return prev;
                const updatedMateri = (prev.stages?.materi || []).map((item) =>
                    item.id === material.id ? { ...item, is_completed: true } : item
                );
                return {
                    ...prev,
                    stages: {
                        ...prev.stages,
                        materi: updatedMateri,
                    },
                };
            });

            setCompletionBanner(
                payload.xp_awarded > 0
                    ? `Materi "${material.title}" selesai! Kamu meraih +${payload.xp_awarded} XP.`
                    : `Materi "${material.title}" sudah ditandai selesai.`
            );
        } catch (err) {
            setCompletionBanner(err.message || 'Gagal menyimpan kemajuan materi.');
        } finally {
            setCompletingId(null);
        }
    };

    if (loading) {
        return (
            <div className="storybook-card-flat p-8 bg-white text-center space-y-3" aria-live="polite">
                <p className="font-display font-bold text-xl text-sb-ink">Membuka Buku Cerita Modul...</p>
                <p className="text-sm text-sb-slate">Menyiapkan tujuan, materi, audio, dan kuis.</p>
            </div>
        );
    }

    if (error || !moduleData) {
        return (
            <div className="storybook-card p-6 bg-sb-coralLight border-sb-coral text-center space-y-4" role="alert">
                <AlertCircle className="w-10 h-10 text-sb-coralText mx-auto" strokeWidth={2.25} aria-hidden="true" />
                <p className="font-semibold text-sb-coralText">{error || 'Modul tidak ditemukan.'}</p>
                <div className="flex justify-center gap-3">
                    <button type="button" onClick={fetchModule} className="storybook-btn-secondary">
                        <RefreshCw className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                        <span>Coba Lagi</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => onNavigate('/student/dashboard')}
                        className="storybook-btn-primary"
                    >
                        Kembali ke Rak Modul
                    </button>
                </div>
            </div>
        );
    }

    const tujuanList = moduleData.stages?.tujuan || [];
    const capaianList = moduleData.stages?.capaian || [];
    const materiList = moduleData.stages?.materi || [];
    const kuisList = moduleData.stages?.kuis || [];
    const activeMaterial = materiList[activeMaterialIdx] || materiList[0] || null;

    const completedStages = {
        home: true,
        tujuan: activeStage !== 'home',
        capaian: ['capaian', 'materi', 'kuis'].includes(activeStage),
        materi: materiList.length > 0 && materiList.every((m) => m.is_completed),
        kuis: kuisList.length > 0 && kuisList.some((q) => q.is_passed),
    };

    const goStage = (nextStage) => {
        playTap();
        setCompletionBanner('');
        setActiveStage(nextStage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="space-y-6">
            {/* Breadcrumb Back Action */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={() => {
                        playTap();
                        onNavigate('/student/dashboard');
                    }}
                    className="storybook-btn-secondary text-sm min-h-[44px] px-4 py-2"
                >
                    <ArrowLeft className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                    <span>Kembali ke Rak Modul</span>
                </button>

                <span className="px-3 py-1.5 rounded-xl bg-sb-sand border-2 border-sb-ink text-xs font-bold text-sb-ink">
                    {moduleData.subject?.name} | {moduleData.subject?.teacher_name}
                </span>
            </div>

            {/* 5-Stage Stepper */}
            <JourneyStepper
                activeStage={activeStage}
                completedStages={completedStages}
                onSelectStage={goStage}
            />

            {/* Stage 1: Home / Book Cover */}
            {activeStage === 'home' && (
                <section className="storybook-card p-6 sm:p-8 bg-white space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                        <div className="lg:col-span-8 space-y-4">
                            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sb-forestLight border-2 border-sb-forestBorder text-sb-forestText text-xs font-bold">
                                <BookOpen className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                                <span>Sampul Modul #{moduleData.order_number}</span>
                            </span>

                            <h1 className="font-display font-bold text-3xl sm:text-4xl text-sb-ink leading-tight">
                                {moduleData.title}
                            </h1>

                            <p className="text-base text-sb-slate leading-relaxed">
                                {moduleData.description ||
                                    'Pelajari materi langkah demi langkah bersama audio narasi dan kuis latihan.'}
                            </p>

                            <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-sb-slate">
                                <span className="inline-flex items-center gap-1.5">
                                    <User className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                                    <span>{moduleData.subject?.teacher_name}</span>
                                </span>
                                <span>{tujuanList.length} Tujuan</span>
                                <span>{materiList.length} Bagian Materi</span>
                                <span>{kuisList.length} Kuis Seru</span>
                            </div>

                            <div className="pt-2 flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    onClick={() => goStage('tujuan')}
                                    className="storybook-btn-primary text-base"
                                >
                                    <span>Mulai: Lihat Tujuan Belajar</span>
                                    <ArrowRight className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => playStageTrack('home')}
                                    className="storybook-btn-secondary text-base"
                                >
                                    <Headphones className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                                    <span>Putar Pengantar Audio</span>
                                </button>
                            </div>
                        </div>

                        <div className="lg:col-span-4">
                            <div className="rounded-2xl bg-sb-sand border-2 border-sb-ink p-5 space-y-3">
                                <h2 className="font-display font-bold text-lg text-sb-ink">
                                    Daftar Putar Audio Modul
                                </h2>
                                <ul className="space-y-2">
                                    {playlist.slice(0, 5).map((track, idx) => (
                                        <li key={track.id}>
                                            <button
                                                type="button"
                                                onClick={() => loadTrack(track, true)}
                                                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-sb-ink text-left flex items-center justify-between gap-2 text-xs font-semibold text-sb-ink hover:bg-sb-paper"
                                            >
                                                <span className="truncate">
                                                    {idx + 1}. {track.title}
                                                </span>
                                                <Play className="w-4 h-4 text-sb-forestText shrink-0" strokeWidth={2.25} aria-hidden="true" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Stage 2: Tujuan Pembelajaran */}
            {activeStage === 'tujuan' && (
                <section className="storybook-card p-6 sm:p-8 bg-white space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-sb-sand">
                        <div className="flex items-center gap-3">
                            <span className="w-11 h-11 rounded-xl bg-sb-forestLight border-2 border-sb-forestBorder text-sb-forestText flex items-center justify-center shrink-0">
                                <Target className="w-6 h-6" strokeWidth={2.25} aria-hidden="true" />
                            </span>
                            <div>
                                <h1 className="font-display font-bold text-2xl sm:text-3xl text-sb-ink">
                                    Tujuan Pembelajaran
                                </h1>
                                <p className="text-sm text-sb-slate">
                                    Setelah belajar modul ini, kamu diharapkan mampu mencapai hal berikut.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => playStageTrack('tujuan')}
                            className="storybook-btn-secondary text-sm shrink-0"
                        >
                            <Headphones className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            <span>Dengarkan Tujuan</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {tujuanList.map((item) => (
                            <div
                                key={item.number}
                                className="rounded-2xl border-2 border-sb-ink bg-sb-paper p-5 flex items-start gap-4"
                            >
                                <span className="w-10 h-10 rounded-xl bg-sb-forest text-white border-2 border-sb-ink font-display font-bold text-base flex items-center justify-center shrink-0">
                                    {item.number}
                                </span>
                                <div className="space-y-1">
                                    <h2 className="font-display font-bold text-lg text-sb-ink">{item.title}</h2>
                                    <p className="text-sm sm:text-base text-sb-slate leading-relaxed">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <button type="button" onClick={() => goStage('home')} className="storybook-btn-secondary">
                            <ArrowLeft className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            <span>Kembali ke Sampul</span>
                        </button>
                        <button type="button" onClick={() => goStage('capaian')} className="storybook-btn-primary">
                            <span>Lanjut ke Capaian</span>
                            <ArrowRight className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                        </button>
                    </div>
                </section>
            )}

            {/* Stage 3: Capaian Pembelajaran */}
            {activeStage === 'capaian' && (
                <section className="storybook-card p-6 sm:p-8 bg-white space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-sb-sand">
                        <div className="flex items-center gap-3">
                            <span className="w-11 h-11 rounded-xl bg-sb-cobaltLight border-2 border-sb-cobalt text-sb-cobaltText flex items-center justify-center shrink-0">
                                <Compass className="w-6 h-6" strokeWidth={2.25} aria-hidden="true" />
                            </span>
                            <div>
                                <h1 className="font-display font-bold text-2xl sm:text-3xl text-sb-ink">
                                    Capaian Pembelajaran
                                </h1>
                                <p className="text-sm text-sb-slate">
                                    Kemampuan utama Kurikulum Merdeka yang diasah dalam bab ini.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => playStageTrack('capaian')}
                            className="storybook-btn-secondary text-sm shrink-0"
                        >
                            <Headphones className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            <span>Dengarkan Capaian</span>
                        </button>
                    </div>

                    <div className="space-y-4">
                        {capaianList.map((item) => (
                            <div
                                key={item.number}
                                className="rounded-2xl border-2 border-sb-ink bg-sb-paper p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                            >
                                <span className="px-3 py-1.5 rounded-xl bg-sb-cobalt text-white border-2 border-sb-ink font-bold text-xs shrink-0 w-fit">
                                    {item.element}
                                </span>
                                <div className="space-y-1">
                                    <h2 className="font-display font-bold text-lg text-sb-ink">{item.title}</h2>
                                    <p className="text-sm sm:text-base text-sb-slate leading-relaxed">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <button type="button" onClick={() => goStage('tujuan')} className="storybook-btn-secondary">
                            <ArrowLeft className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            <span>Kembali ke Tujuan</span>
                        </button>
                        <button type="button" onClick={() => goStage('materi')} className="storybook-btn-primary">
                            <span>Masuk ke Materi</span>
                            <ArrowRight className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                        </button>
                    </div>
                </section>
            )}

            {/* Stage 4: Interactive Materi & Audio */}
            {activeStage === 'materi' && (
                <section className="space-y-6">
                    {materiList.length === 0 ? (
                        <div className="storybook-card-flat p-8 bg-white text-center space-y-3">
                            <Layers className="w-10 h-10 text-sb-slate mx-auto" strokeWidth={2.25} aria-hidden="true" />
                            <h1 className="font-display font-bold text-xl text-sb-ink">Materi Belum Tersedia</h1>
                            <p className="text-sm text-sb-slate">Guru belum menambahkan materi bacaan pada bab ini.</p>
                        </div>
                    ) : (
                        <>
                            {/* Sub-Material Switcher Tabs */}
                            <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Daftar bagian materi">
                                {materiList.map((mat, idx) => {
                                    const active = idx === activeMaterialIdx;
                                    return (
                                        <button
                                            key={mat.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() => {
                                                playTap();
                                                setActiveMaterialIdx(idx);
                                                setCompletionBanner('');
                                            }}
                                            className={`min-h-[48px] px-4 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center gap-2 shrink-0 transition-colors ${
                                                active
                                                    ? 'bg-sb-ink text-white border-sb-ink shadow-tactile-sm'
                                                    : 'bg-white text-sb-ink border-sb-ink hover:bg-sb-sand'
                                            }`}
                                        >
                                            {mat.is_completed && (
                                                <CheckCircle2
                                                    className={`w-4 h-4 shrink-0 ${active ? 'text-sb-amber' : 'text-sb-forestText'}`}
                                                    strokeWidth={2.5}
                                                    aria-hidden="true"
                                                />
                                            )}
                                            <span>
                                                Materi {idx + 1}: {mat.title}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {activeMaterial && (
                                <article className="storybook-card p-6 sm:p-8 bg-white space-y-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-sb-sand">
                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-wide text-sb-slate">
                                                {activeMaterial.sub_chapter_title}
                                            </p>
                                            <h1 className="font-display font-bold text-2xl sm:text-3xl text-sb-ink">
                                                {activeMaterial.title}
                                            </h1>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => playStageTrack('materi', activeMaterial.id)}
                                            className="storybook-btn-amber text-sm shrink-0"
                                        >
                                            <Headphones className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                                            <span>Dengarkan Bagian Ini</span>
                                        </button>
                                    </div>

                                    {activeMaterial.video_url && (
                                        <div className="rounded-2xl border-2 border-sb-ink overflow-hidden bg-sb-ink">
                                            {activeMaterial.is_youtube ? (
                                                <div className="relative w-full aspect-video">
                                                    <iframe
                                                        className="absolute inset-0 w-full h-full"
                                                        src={activeMaterial.video_url}
                                                        title={activeMaterial.title}
                                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                        allowFullScreen
                                                    />
                                                </div>
                                            ) : (
                                                <video controls className="w-full aspect-video" controlsList="nodownload">
                                                    <source src={activeMaterial.video_url} type="video/mp4" />
                                                    Browser tidak mendukung pemutaran video.
                                                </video>
                                            )}
                                        </div>
                                    )}

                                    {activeMaterial.html_content && (
                                        <div
                                            className="storybook-prose"
                                            dangerouslySetInnerHTML={{ __html: activeMaterial.html_content }}
                                        />
                                    )}

                                    {activeMaterial.interactive_data && (
                                        <InteractiveMaterialBlocks interactiveData={activeMaterial.interactive_data} />
                                    )}

                                    {completionBanner && (
                                        <div
                                            role="status"
                                            className="p-4 rounded-xl bg-sb-forestLight border-2 border-sb-forestBorder text-sb-forestText text-sm font-bold flex items-center gap-2"
                                        >
                                            <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                                            <span>{completionBanner}</span>
                                        </div>
                                    )}

                                    {/* Footer Material Controls */}
                                    <div className="pt-4 border-t-2 border-sb-sand flex flex-wrap items-center justify-between gap-3">
                                        <button
                                            type="button"
                                            disabled={completingId === activeMaterial.id}
                                            onClick={() => handleCompleteMaterial(activeMaterial)}
                                            className={
                                                activeMaterial.is_completed
                                                    ? 'storybook-btn-secondary text-sm'
                                                    : 'storybook-btn-primary text-sm sm:text-base'
                                            }
                                        >
                                            <CheckCircle2 className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                                            <span>
                                                {completingId === activeMaterial.id
                                                    ? 'Menyimpan...'
                                                    : activeMaterial.is_completed
                                                    ? 'Materi Sudah Selesai'
                                                    : 'Tandai Materi Selesai (+10 XP)'}
                                            </span>
                                        </button>

                                        <div className="flex flex-wrap items-center gap-2.5">
                                            {activeMaterialIdx < materiList.length - 1 ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        playTap();
                                                        setActiveMaterialIdx((i) => i + 1);
                                                        setCompletionBanner('');
                                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                                    }}
                                                    className="storybook-btn-cobalt text-sm"
                                                >
                                                    <span>Materi Berikutnya</span>
                                                    <ArrowRight className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => goStage('kuis')}
                                                    className="storybook-btn-amber text-sm sm:text-base"
                                                >
                                                    <Trophy className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                                                    <span>Lanjut ke Kuis Seru</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            )}
                        </>
                    )}
                </section>
            )}

            {/* Stage 5: Kuis Seru */}
            {activeStage === 'kuis' && (
                <section className="space-y-5">
                    {kuisList.length === 0 ? (
                        <div className="storybook-card-flat p-8 bg-white text-center space-y-3">
                            <Trophy className="w-10 h-10 text-sb-slate mx-auto" strokeWidth={2.25} aria-hidden="true" />
                            <h1 className="font-display font-bold text-xl text-sb-ink">
                                Belum Ada Kuis di Modul Ini
                            </h1>
                            <p className="text-sm text-sb-slate">
                                Guru belum mempublikasikan kuis evaluasi untuk bab ini.
                            </p>
                            <button type="button" onClick={() => goStage('materi')} className="storybook-btn-secondary">
                                Kembali ke Materi
                            </button>
                        </div>
                    ) : (
                        <>
                            {kuisList.length > 1 && (
                                <div className="flex flex-wrap gap-2">
                                    {kuisList.map((qz) => (
                                        <button
                                            key={qz.id}
                                            type="button"
                                            onClick={() => {
                                                playTap();
                                                setActiveQuizId(qz.id);
                                            }}
                                            className={`min-h-[44px] px-4 rounded-xl border-2 text-xs sm:text-sm font-bold ${
                                                Number(activeQuizId) === qz.id
                                                    ? 'bg-sb-ink text-white border-sb-ink'
                                                    : 'bg-white text-sb-ink border-sb-ink hover:bg-sb-sand'
                                            }`}
                                        >
                                            {qz.title}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {activeQuizId && (
                                <QuizEngineView
                                    quizId={activeQuizId}
                                    onStudentSync={onStudentSync}
                                    onQuizCompleted={fetchModule}
                                    onBackToModule={() => goStage('materi')}
                                    onBackToHub={() => onNavigate('/student/dashboard')}
                                />
                            )}
                        </>
                    )}
                </section>
            )}
        </div>
    );
}

