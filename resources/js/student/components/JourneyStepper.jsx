import React from 'react';
import { BookOpen, Check, Compass, Layers, Target, Trophy } from 'lucide-react';
import { useAudioEngine } from '../context/AudioEngineContext';

export const JOURNEY_STAGES = [
    { key: 'home', label: 'Sampul', icon: BookOpen },
    { key: 'tujuan', label: 'Tujuan', icon: Target },
    { key: 'capaian', label: 'Capaian', icon: Compass },
    { key: 'materi', label: 'Materi', icon: Layers },
    { key: 'kuis', label: 'Kuis', icon: Trophy },
];

export default function JourneyStepper({ activeStage, completedStages = {}, onSelectStage }) {
    const { playTap } = useAudioEngine();
    const activeIndex = Math.max(0, JOURNEY_STAGES.findIndex((s) => s.key === activeStage));
    const progressPercent = Math.round(((activeIndex + 1) / JOURNEY_STAGES.length) * 100);

    return (
        <section
            aria-label="Tahapan belajar modul"
            className="bg-white border-2 border-sb-ink rounded-2xl p-4 sm:p-5 shadow-tactile-sm"
        >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs sm:text-sm font-bold text-sb-slate">
                    Tahap {activeIndex + 1} dari {JOURNEY_STAGES.length}:{' '}
                    <span className="text-sb-ink">{JOURNEY_STAGES[activeIndex]?.label}</span>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-sb-forestLight border border-sb-forestBorder text-sb-forestText text-xs font-bold">
                    Progres Tahap {progressPercent}%
                </span>
            </div>

            {/* Linear Progress Bar */}
            <div className="w-full h-3 bg-sb-sand border-2 border-sb-ink rounded-full overflow-hidden mb-4">
                <div
                    className="h-full bg-sb-forestBorder transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                />
            </div>

            {/* Step Tabs */}
            <div className="grid grid-cols-5 gap-1.5 sm:gap-3" role="tablist" aria-label="Pilih tahap modul">
                {JOURNEY_STAGES.map((stage, idx) => {
                    const Icon = stage.icon;
                    const isActive = stage.key === activeStage;
                    const isDone = Boolean(completedStages[stage.key]) && !isActive;

                    return (
                        <button
                            key={stage.key}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            aria-current={isActive ? 'step' : undefined}
                            onClick={() => {
                                playTap();
                                onSelectStage(stage.key);
                            }}
                            className={`min-h-[48px] px-2 sm:px-3 py-2 rounded-xl border-2 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm font-bold transition-all active:translate-y-[1px] ${
                                isActive
                                    ? 'bg-sb-cobalt text-white border-sb-ink shadow-tactile-sm'
                                    : isDone
                                    ? 'bg-sb-forestLight text-sb-forestText border-sb-forestBorder hover:bg-sb-paper'
                                    : 'bg-sb-paper text-sb-slate border-sb-ink/30 hover:border-sb-ink hover:text-sb-ink'
                            }`}
                        >
                            {isDone ? (
                                <Check className="w-4 h-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                            ) : (
                                <Icon className="w-4 h-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                            )}
                            <span className="truncate max-w-full">
                                <span className="hidden md:inline">{idx + 1}. </span>
                                {stage.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

