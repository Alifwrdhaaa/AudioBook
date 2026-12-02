import React, { useEffect, useState } from 'react';
import {
    AlertCircle,
    ArrowRight,
    BookOpen,
    Calendar,
    CheckCircle2,
    Headphones,
    RefreshCw,
    User,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAudioEngine } from '../context/AudioEngineContext';

export default function ModuleHubView({ onNavigate, onStudentSync, initialDay }) {
    const { playTap } = useAudioEngine();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [data, setData] = useState(null);
    const [selectedDay, setSelectedDay] = useState(initialDay || '');
    const [selectedSubjectId, setSelectedSubjectId] = useState('all');

    const fetchBootstrap = async (dayParam) => {
        setLoading(true);
        setError('');
        try {
            const query = dayParam ? `?day=${encodeURIComponent(dayParam)}` : '';
            const payload = await apiRequest(`/student/api/v1/bootstrap${query}`);
            setData(payload);
            setSelectedDay(payload.active_day);
            if (payload.student && onStudentSync) {
                onStudentSync(payload.student);
            }
        } catch (err) {
            setError(err.message || 'Gagal memuat daftar modul belajar.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBootstrap(initialDay || '');
    }, []);

    const handleDaySelect = (day) => {
        playTap();
        setSelectedDay(day);
        fetchBootstrap(day);
    };

    if (loading && !data) {
        return (
            <div className="space-y-6" aria-live="polite" aria-busy="true">
                <div className="storybook-card-flat p-6 sm:p-8 bg-white space-y-4">
                    <div className="h-5 w-40 bg-sb-sand rounded-lg" />
                    <div className="h-9 w-3/4 bg-sb-sand rounded-xl" />
                    <div className="h-4 w-2/3 bg-sb-sand rounded-lg" />
                    <div className="h-12 w-52 bg-sb-sand rounded-xl" />
                </div>
                <p className="text-sm font-semibold text-sb-slate text-center">
                    Sedang menyiapkan rak modul dan jadwal belajarmu...
                </p>
            </div>
        );
    }

    if (error && !data) {
        return (
            <div className="storybook-card p-6 sm:p-8 bg-sb-coralLight border-sb-coral text-center space-y-4" role="alert">
                <AlertCircle className="w-10 h-10 text-sb-coralText mx-auto" strokeWidth={2.25} aria-hidden="true" />
                <div className="space-y-1">
                    <h1 className="font-display font-bold text-2xl text-sb-ink">
                        Rak Modul Belum Bisa Dibuka
                    </h1>
                    <p className="text-sm sm:text-base text-sb-coralText font-medium">{error}</p>
                </div>
                <button
                    type="button"
                    onClick={() => fetchBootstrap(selectedDay)}
                    className="storybook-btn-secondary"
                >
                    <RefreshCw className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                    <span>Coba Muat Ulang</span>
                </button>
            </div>
        );
    }

    const student = data?.student;
    const modules = data?.modules || [];
    const subjects = data?.subjects || [];
    const days = data?.days || ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const schedules = data?.schedules || [];

    const filteredModules =
        selectedSubjectId === 'all'
            ? modules
            : modules.filter((m) => String(m.subject?.id) === String(selectedSubjectId));

    const featuredModule =
        modules.find((m) => m.slug === 'opini-dan-fakta-kelas-5') || modules[0] || null;

    const openModule = (slug, stage = 'home') => {
        playTap();
        onNavigate(`/student/modules/${slug}${stage !== 'home' ? `?stage=${stage}` : ''}`);
    };

    return (
        <div className="space-y-8">
            {/* Greeting + Featured Storybook Cover */}
            <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                    <div>
                        <h1 className="font-display font-bold text-2xl sm:text-3xl text-sb-ink">
                            Halo, {student?.first_name || 'Sahabat Bahasa'}
                        </h1>
                        <p className="text-sm sm:text-base text-sb-slate">
                            Pilih modul buku audio di bawah ini untuk mulai membaca, menyimak, dan berlatih kuis.
                        </p>
                    </div>
                </div>

                {featuredModule ? (
                    <div className="storybook-card p-6 sm:p-8 bg-white">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                            <div className="lg:col-span-8 space-y-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="px-3 py-1 rounded-lg bg-sb-forestLight border-2 border-sb-forestBorder text-sb-forestText text-xs font-bold">
                                        {featuredModule.subject?.name}
                                    </span>
                                    <span className="px-3 py-1 rounded-lg bg-sb-sand border-2 border-sb-ink text-sb-ink text-xs font-bold">
                                        Modul Utama #{featuredModule.order_number}
                                    </span>
                                    {featuredModule.has_audio && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sb-cobaltLight border-2 border-sb-cobalt text-sb-cobaltText text-xs font-bold">
                                            <Headphones className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
                                            <span>Audio Tersedia</span>
                                        </span>
                                    )}
                                </div>

                                <h2 className="font-display font-bold text-2xl sm:text-3xl text-sb-ink leading-snug">
                                    {featuredModule.title}
                                </h2>

                                <p className="text-sm sm:text-base text-sb-slate leading-relaxed max-w-2xl">
                                    {featuredModule.description ||
                                        'Ikuti 5 tahap belajar: Sampul, Tujuan, Capaian, Materi Interaktif, dan Kuis Seru.'}
                                </p>

                                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold text-sb-slate">
                                    <span className="inline-flex items-center gap-1.5">
                                        <User className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                                        <span>Guru: {featuredModule.subject?.teacher_name}</span>
                                    </span>
                                    <span>
                                        {featuredModule.completed_materials_count}/{featuredModule.materials_count} materi selesai
                                    </span>
                                    <span>{featuredModule.quizzes_count} kuis latihan</span>
                                </div>

                                <div className="pt-1 flex flex-wrap items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => openModule(featuredModule.slug, 'home')}
                                        className="storybook-btn-primary text-base"
                                    >
                                        <span>
                                            {featuredModule.progress_percent > 0
                                                ? 'Lanjutkan Modul Ini'
                                                : 'Buka Sampul Modul'}
                                        </span>
                                        <ArrowRight className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                                    </button>
                                </div>
                            </div>

                            {/* Book Progress Tile */}
                            <div className="lg:col-span-4">
                                <div className="rounded-2xl bg-sb-sand border-2 border-sb-ink p-5 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-wide text-sb-slate">
                                            Kemajuan Modul
                                        </span>
                                        <span className="font-display font-bold text-2xl text-sb-forestText">
                                            {featuredModule.progress_percent}%
                                        </span>
                                    </div>
                                    <div className="w-full h-3.5 bg-white border-2 border-sb-ink rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-sb-forestBorder transition-all duration-300"
                                            style={{ width: `${featuredModule.progress_percent}%` }}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                                        <div className="p-2.5 rounded-xl bg-white border border-sb-ink/30">
                                            <div className="text-sb-slate">Materi</div>
                                            <div className="text-sm font-bold text-sb-ink mt-0.5">
                                                {featuredModule.completed_materials_count} / {featuredModule.materials_count}
                                            </div>
                                        </div>
                                        <div className="p-2.5 rounded-xl bg-white border border-sb-ink/30">
                                            <div className="text-sb-slate">Kuis Lulus</div>
                                            <div className="text-sm font-bold text-sb-ink mt-0.5">
                                                {featuredModule.passed_quizzes_count} / {featuredModule.quizzes_count}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="storybook-card-flat p-8 bg-white text-center space-y-2">
                        <BookOpen className="w-10 h-10 text-sb-slate mx-auto" strokeWidth={2.25} aria-hidden="true" />
                        <h2 className="font-display font-bold text-xl text-sb-ink">
                            Belum Ada Modul yang Dipublikasikan
                        </h2>
                        <p className="text-sm sm:text-base text-sb-slate max-w-md mx-auto">
                            Guru kelasmu belum menerbitkan bab belajar baru. Tanyakan kepada Guru agar bab segera dipublikasikan.
                        </p>
                    </div>
                )}
            </section>

            {/* All Teacher-Published Modules */}
            {modules.length > 0 && (
                <section className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <h2 className="font-display font-bold text-xl sm:text-2xl text-sb-ink">
                            Daftar Modul Kelasmu ({filteredModules.length})
                        </h2>

                        {subjects.length > 1 && (
                            <div className="flex items-center gap-2 overflow-x-auto pb-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        playTap();
                                        setSelectedSubjectId('all');
                                    }}
                                    className={`min-h-[44px] px-4 rounded-xl border-2 text-xs sm:text-sm font-bold shrink-0 ${
                                        selectedSubjectId === 'all'
                                            ? 'bg-sb-ink text-white border-sb-ink'
                                            : 'bg-white text-sb-ink border-sb-ink hover:bg-sb-sand'
                                    }`}
                                >
                                    Semua Mata Pelajaran
                                </button>
                                {subjects.map((sub) => (
                                    <button
                                        key={sub.id}
                                        type="button"
                                        onClick={() => {
                                            playTap();
                                            setSelectedSubjectId(String(sub.id));
                                        }}
                                        className={`min-h-[44px] px-4 rounded-xl border-2 text-xs sm:text-sm font-bold shrink-0 ${
                                            String(selectedSubjectId) === String(sub.id)
                                                ? 'bg-sb-cobalt text-white border-sb-ink'
                                                : 'bg-white text-sb-ink border-sb-ink hover:bg-sb-sand'
                                        }`}
                                    >
                                        {sub.name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filteredModules.map((mod) => {
                            const isDone = mod.progress_percent === 100 && mod.materials_count > 0;
                            return (
                                <article
                                    key={mod.id}
                                    className="storybook-card-flat p-5 bg-white flex flex-col justify-between gap-4"
                                >
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="px-2.5 py-1 rounded-lg bg-sb-sand border border-sb-ink text-xs font-bold text-sb-ink">
                                                {mod.subject?.name}
                                            </span>
                                            {isDone ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sb-forestLight border border-sb-forestBorder text-sb-forestText text-xs font-bold">
                                                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
                                                    <span>Tuntas</span>
                                                </span>
                                            ) : (
                                                <span className="text-xs font-bold text-sb-slate">
                                                    {mod.progress_percent}% selesai
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="font-display font-bold text-xl text-sb-ink leading-snug">
                                            {mod.title}
                                        </h3>

                                        <p className="text-sm text-sb-slate line-clamp-2">
                                            {mod.description || 'Modul audio interaktif dan latihan kuis.'}
                                        </p>
                                    </div>

                                    <div className="space-y-3 pt-2 border-t-2 border-sb-sand">
                                        <div className="flex items-center justify-between text-xs font-semibold text-sb-slate">
                                            <span>{mod.materials_count} Materi</span>
                                            <span>{mod.quizzes_count} Kuis</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => openModule(mod.slug, 'home')}
                                            className="storybook-btn-secondary w-full text-sm"
                                        >
                                            <span>Buka Modul</span>
                                            <ArrowRight className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Schedule Strip (Linked directly to Teacher Schedule DB) */}
            <section className="storybook-card-flat p-5 sm:p-6 bg-sb-sand space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <Calendar className="w-5 h-5 text-sb-ink" strokeWidth={2.25} aria-hidden="true" />
                        <h2 className="font-display font-bold text-xl text-sb-ink">
                            Jadwal Pelajaran Kelas
                        </h2>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                        {days.map((day) => {
                            const active = day === selectedDay;
                            return (
                                <button
                                    key={day}
                                    type="button"
                                    onClick={() => handleDaySelect(day)}
                                    className={`min-h-[44px] px-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold shrink-0 transition-colors ${
                                        active
                                            ? 'bg-sb-forest text-white border-sb-ink shadow-tactile-sm'
                                            : 'bg-white text-sb-ink border-sb-ink/40 hover:border-sb-ink'
                                    }`}
                                >
                                    {day}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {schedules.length === 0 ? (
                    <div className="p-4 rounded-xl bg-white border-2 border-sb-ink text-sm text-sb-slate">
                        Tidak ada jadwal pelajaran terdaftar untuk hari <strong className="text-sb-ink">{selectedDay}</strong>. Kamu tetap dapat membuka semua modul di rak atas kapan saja.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {schedules.map((item) => {
                            const matchingModule = modules.find(
                                (m) => m.subject?.id === item.subject?.id
                            );
                            return (
                                <div
                                    key={item.id}
                                    className="p-4 rounded-xl bg-white border-2 border-sb-ink flex items-center justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-sb-cobaltText">
                                            {item.start_time || 'Terjadwal'}
                                            {item.end_time ? ` - ${item.end_time}` : ''}
                                        </p>
                                        <p className="font-display font-bold text-base text-sb-ink truncate">
                                            {item.subject?.name}
                                        </p>
                                        <p className="text-xs text-sb-slate truncate">
                                            {item.subject?.teacher_name}
                                        </p>
                                    </div>
                                    {matchingModule ? (
                                        <button
                                            type="button"
                                            onClick={() => openModule(matchingModule.slug, 'home')}
                                            className="min-h-[44px] px-3 rounded-xl bg-sb-forestLight border-2 border-sb-forestBorder text-sb-forestText text-xs font-bold shrink-0 hover:bg-sb-forest hover:text-white transition-colors"
                                        >
                                            Buka
                                        </button>
                                    ) : (
                                        <span className="text-xs font-semibold text-sb-slate shrink-0">
                                            Belum ada bab
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}

