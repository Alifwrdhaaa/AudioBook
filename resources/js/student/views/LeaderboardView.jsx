import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Award, Flame, RefreshCw, Trophy } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAudioEngine } from '../context/AudioEngineContext';

export default function LeaderboardView({ onNavigate }) {
    const { playTap } = useAudioEngine();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [data, setData] = useState(null);

    const fetchLeaderboard = async () => {
        setLoading(true);
        setError('');
        try {
            const payload = await apiRequest('/student/api/v1/leaderboard');
            setData(payload);
        } catch (err) {
            setError(err.message || 'Gagal memuat papan peringkat.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    if (loading) {
        return (
            <div className="storybook-card-flat p-8 bg-white text-center space-y-2" aria-live="polite">
                <p className="font-display font-bold text-xl text-sb-ink">Memuat Papan Peringkat...</p>
                <p className="text-sm text-sb-slate">Menghitung perolehan XP teman sekelasmu.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="storybook-card p-6 bg-sb-coralLight border-sb-coral text-center space-y-4" role="alert">
                <AlertCircle className="w-10 h-10 text-sb-coralText mx-auto" strokeWidth={2.25} aria-hidden="true" />
                <p className="font-semibold text-sb-coralText">{error}</p>
                <button type="button" onClick={fetchLeaderboard} className="storybook-btn-secondary">
                    <RefreshCw className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                    <span>Coba Lagi</span>
                </button>
            </div>
        );
    }

    const students = data?.students || [];

    return (
        <div className="space-y-6">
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
            </div>

            <div className="storybook-card p-6 sm:p-8 bg-white space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b-2 border-sb-sand">
                    <span className="w-12 h-12 rounded-xl bg-sb-amberLight border-2 border-sb-ink text-sb-amberText flex items-center justify-center shrink-0">
                        <Trophy className="w-6 h-6" strokeWidth={2.25} aria-hidden="true" />
                    </span>
                    <div>
                        <h1 className="font-display font-bold text-2xl sm:text-3xl text-sb-ink">
                            Papan Peringkat {data?.class_name}
                        </h1>
                        <p className="text-sm text-sb-slate">
                            Selesaikan bacaan materi dan kuis untuk menambah poin XP kelasmu.
                        </p>
                    </div>
                </div>

                {students.length === 0 ? (
                    <div className="p-6 rounded-xl bg-sb-paper border-2 border-sb-ink text-center text-sm text-sb-slate">
                        Belum ada siswa yang tercatat di kelas ini.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {students.map((row) => (
                            <div
                                key={row.id}
                                className={`p-4 rounded-xl border-2 flex items-center justify-between gap-3 ${
                                    row.is_current_user
                                        ? 'bg-sb-cobaltLight border-sb-cobalt shadow-tactile-sm'
                                        : row.rank === 1
                                        ? 'bg-sb-amberLight border-sb-ink'
                                        : 'bg-sb-paper border-sb-ink/30'
                                }`}
                            >
                                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                                    <span
                                        className={`w-10 h-10 rounded-xl border-2 border-sb-ink font-display font-bold text-base flex items-center justify-center shrink-0 ${
                                            row.rank === 1
                                                ? 'bg-sb-amber text-sb-ink'
                                                : row.rank === 2
                                                ? 'bg-white text-sb-ink'
                                                : row.rank === 3
                                                ? 'bg-sb-sand text-sb-ink'
                                                : 'bg-white text-sb-slate'
                                        }`}
                                    >
                                        {row.rank}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="font-bold text-base text-sb-ink truncate flex items-center gap-2">
                                            <span className="truncate">{row.name}</span>
                                            {row.is_current_user && (
                                                <span className="px-2 py-0.5 rounded-lg bg-sb-cobalt text-white text-[11px] font-bold shrink-0">
                                                    Kamu
                                                </span>
                                            )}
                                        </p>
                                        <p className="text-xs text-sb-slate">
                                            Absen {row.attendance_number} | Level {row.level}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-sb-ink/40 text-xs font-bold text-sb-amberText">
                                        <Flame className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
                                        <span>{row.streak}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sb-forestLight border border-sb-forestBorder text-xs sm:text-sm font-bold text-sb-forestText">
                                        <Award className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                                        <span>{row.xp} XP</span>
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

