import React, { useEffect, useRef, useState } from 'react';
import { Award, BookOpen, Flame, LogOut, Menu, Trophy, X } from 'lucide-react';
import { useAudioEngine } from '../context/AudioEngineContext';

export default function TopNavbar({ student, currentPath, onNavigate, csrfToken, logoutUrl }) {
    const { playTap } = useAudioEngine();
    const [mobileOpen, setMobileOpen] = useState(false);
    const toggleButtonRef = useRef(null);

    const isLeaderboard = currentPath.startsWith('/student/leaderboard');
    const isHub = !isLeaderboard;

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === 'Escape' && mobileOpen) {
                setMobileOpen(false);
                toggleButtonRef.current?.focus();
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen]);

    const go = (path) => {
        playTap();
        setMobileOpen(false);
        onNavigate(path);
    };

    return (
        <header className="sticky top-0 z-30 bg-sb-paper border-b-2 border-sb-ink">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
                {/* Brand */}
                <button
                    type="button"
                    onClick={() => go('/student/dashboard')}
                    className="flex items-center gap-2.5 text-left group min-h-[44px]"
                >
                    <span className="w-10 h-10 rounded-xl bg-sb-forest text-white border-2 border-sb-ink shadow-tactile-sm flex items-center justify-center shrink-0 transition-transform group-hover:-translate-y-0.5">
                        <BookOpen className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                    </span>
                    <span className="flex flex-col">
                        <span className="font-display font-bold text-lg sm:text-xl leading-none text-sb-ink">
                            Petualangan Bahasa
                        </span>
                        <span className="text-[11px] font-medium text-sb-slate mt-0.5">
                            {student?.school_class?.name || 'Ruang Belajar Siswa'}
                        </span>
                    </span>
                </button>

                {/* Desktop Primary Navigation */}
                <nav aria-label="Menu belajar siswa" className="hidden md:flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => go('/student/dashboard')}
                        aria-current={isHub ? 'page' : undefined}
                        className={`min-h-[44px] px-4 py-2 rounded-xl border-2 font-semibold text-sm flex items-center gap-2 transition-colors ${
                            isHub
                                ? 'bg-sb-cobaltLight border-sb-cobalt text-sb-cobaltText'
                                : 'bg-transparent border-transparent text-sb-ink hover:bg-sb-sand'
                        }`}
                    >
                        <BookOpen className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                        <span>Rak Modul</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => go('/student/leaderboard')}
                        aria-current={isLeaderboard ? 'page' : undefined}
                        className={`min-h-[44px] px-4 py-2 rounded-xl border-2 font-semibold text-sm flex items-center gap-2 transition-colors ${
                            isLeaderboard
                                ? 'bg-sb-cobaltLight border-sb-cobalt text-sb-cobaltText'
                                : 'bg-transparent border-transparent text-sb-ink hover:bg-sb-sand'
                        }`}
                    >
                        <Trophy className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                        <span>Papan Peringkat</span>
                    </button>
                </nav>

                {/* Stats + Profile / Mobile Menu Trigger */}
                <div className="flex items-center gap-2">
                    <div
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-sb-amberLight border-2 border-sb-ink text-sb-amberText text-xs sm:text-sm font-bold"
                        title="Hari belajar beruntun"
                    >
                        <Flame className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                        <span>{student?.streak ?? 0}</span>
                    </div>

                    <div
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-sb-forestLight border-2 border-sb-forestBorder text-sb-forestText text-xs sm:text-sm font-bold"
                        title="Total Poin XP"
                    >
                        <Award className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                        <span>{student?.xp ?? 0} XP</span>
                    </div>

                    <div className="hidden lg:flex items-center gap-2 pl-2 border-l-2 border-sb-sand">
                        <div className="text-right">
                            <p className="text-xs font-bold text-sb-ink leading-tight max-w-[140px] truncate">
                                {student?.name}
                            </p>
                            <p className="text-[11px] font-medium text-sb-slate">
                                Level {student?.level ?? 1}
                            </p>
                        </div>
                        <form method="POST" action={logoutUrl}>
                            <input type="hidden" name="_token" value={csrfToken} />
                            <button
                                type="submit"
                                aria-label="Keluar dari akun siswa"
                                className="min-h-[44px] min-w-[44px] px-3 rounded-xl border-2 border-sb-ink bg-white hover:bg-sb-coralLight hover:text-sb-coralText text-xs font-bold text-sb-ink flex items-center gap-1.5 transition-colors"
                            >
                                <LogOut className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                                <span>Keluar</span>
                            </button>
                        </form>
                    </div>

                    <button
                        ref={toggleButtonRef}
                        type="button"
                        onClick={() => {
                            playTap();
                            setMobileOpen((prev) => !prev);
                        }}
                        aria-expanded={mobileOpen}
                        aria-controls="student-mobile-drawer"
                        aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
                        className="lg:hidden min-h-[44px] min-w-[44px] px-3 rounded-xl border-2 border-sb-ink bg-white shadow-tactile-sm flex items-center justify-center gap-1.5 text-xs font-bold text-sb-ink active:translate-y-[2px] active:shadow-none"
                    >
                        {mobileOpen ? (
                            <X className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                        ) : (
                            <Menu className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                        )}
                        <span className="hidden sm:inline">Menu</span>
                    </button>
                </div>
            </div>

            {/* Mobile & Tablet Navigation Drawer */}
            {mobileOpen && (
                <div
                    id="student-mobile-drawer"
                    className="lg:hidden border-t-2 border-sb-ink bg-sb-sand px-4 py-4 space-y-3"
                >
                    <div className="p-3 rounded-xl bg-white border-2 border-sb-ink flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold text-sb-ink">{student?.name}</p>
                            <p className="text-xs text-sb-slate">
                                {student?.school_class?.name || 'Siswa'} | Level {student?.level ?? 1}
                            </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-sb-sand border border-sb-ink text-xs font-bold text-sb-ink">
                            Absen {student?.attendance_number || '-'}
                        </span>
                    </div>

                    <nav aria-label="Menu seluler siswa" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => go('/student/dashboard')}
                            className={`min-h-[44px] px-4 py-2.5 rounded-xl border-2 border-sb-ink font-semibold text-sm flex items-center gap-2 ${
                                isHub ? 'bg-sb-cobalt text-white' : 'bg-white text-sb-ink'
                            }`}
                        >
                            <BookOpen className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            <span>Rak Modul Belajar</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => go('/student/leaderboard')}
                            className={`min-h-[44px] px-4 py-2.5 rounded-xl border-2 border-sb-ink font-semibold text-sm flex items-center gap-2 ${
                                isLeaderboard ? 'bg-sb-cobalt text-white' : 'bg-white text-sb-ink'
                            }`}
                        >
                            <Trophy className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            <span>Papan Peringkat Kelas</span>
                        </button>
                    </nav>

                    <form method="POST" action={logoutUrl}>
                        <input type="hidden" name="_token" value={csrfToken} />
                        <button
                            type="submit"
                            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border-2 border-sb-ink bg-white hover:bg-sb-coralLight text-sb-coralText font-bold text-sm flex items-center justify-center gap-2"
                        >
                            <LogOut className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                            <span>Keluar dari Akun</span>
                        </button>
                    </form>
                </div>
            )}
        </header>
    );
}

