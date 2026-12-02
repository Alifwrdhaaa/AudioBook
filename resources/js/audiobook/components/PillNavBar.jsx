import React from 'react';
import { useAudiobookAudio } from '../context/AudiobookAudioContext';

const TABS = [
    { key: 'home', label: 'HOME' },
    { key: 'tujuan', label: 'TUJUAN PEMBELAJARAN' },
    { key: 'capaian', label: 'CAPAIAN PEMBELAJARAN' },
    { key: 'materi', label: 'MATERI' },
    { key: 'kuis', label: 'KUIS' },
];

export default function PillNavBar({ activeStep, hasQuiz, onSelectStep }) {
    const { playSfx } = useAudiobookAudio();

    const normalizedActive =
        activeStep === 'hasil' || activeStep === 'penutup' ? 'kuis' : activeStep;

    const visibleTabs = hasQuiz ? TABS : TABS.filter((t) => t.key !== 'kuis');

    return (
        <nav
            aria-label="Navigasi tahapan audiobook"
            className="w-full max-w-5xl mx-auto px-4 pt-4"
        >
            <div className="flex flex-wrap items-center justify-center gap-2" role="tablist">
                {visibleTabs.map((tab) => {
                    const isActive = normalizedActive === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => {
                                playSfx('tap');
                                onSelectStep(tab.key);
                            }}
                            className={`min-h-[44px] px-4 sm:px-5 py-2 rounded-full border-2 text-xs sm:text-sm font-extrabold tracking-wide transition-all active:translate-y-[1px] ${
                                isActive
                                    ? 'bg-canva-blue text-white border-canva-blueDark shadow-canva-blue'
                                    : 'bg-white text-canva-muted border-canva-border hover:border-canva-blueBright hover:text-canva-ink'
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}

