import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, MessageSquare, RotateCw, Tag } from 'lucide-react';
import { useAudioEngine } from '../context/AudioEngineContext';

function ComparisonSplit({ comparison }) {
    if (!comparison) return null;
    const { fakta, opini } = comparison;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fakta && (
                <div className="rounded-2xl border-2 border-sb-ink bg-sb-forestLight p-5 space-y-3">
                    <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-xl bg-sb-forest text-white border-2 border-sb-ink flex items-center justify-center shrink-0">
                            <CheckCircle2 className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                        </span>
                        <div>
                            <h4 className="font-display font-bold text-lg text-sb-ink">{fakta.title}</h4>
                            <p className="text-xs font-semibold text-sb-forestText">{fakta.subtitle}</p>
                        </div>
                    </div>
                    <ul className="space-y-2 text-sm text-sb-ink leading-relaxed">
                        {(fakta.points || []).map((point, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                                <span className="mt-1.5 w-2 h-2 rounded-full bg-sb-forest shrink-0" aria-hidden="true" />
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {opini && (
                <div className="rounded-2xl border-2 border-sb-ink bg-sb-cobaltLight p-5 space-y-3">
                    <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-xl bg-sb-cobalt text-white border-2 border-sb-ink flex items-center justify-center shrink-0">
                            <MessageSquare className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
                        </span>
                        <div>
                            <h4 className="font-display font-bold text-lg text-sb-ink">{opini.title}</h4>
                            <p className="text-xs font-semibold text-sb-cobaltText">{opini.subtitle}</p>
                        </div>
                    </div>
                    <ul className="space-y-2 text-sm text-sb-ink leading-relaxed">
                        {(opini.points || []).map((point, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                                <span className="mt-1.5 w-2 h-2 rounded-full bg-sb-cobalt shrink-0" aria-hidden="true" />
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

function FlipCardsSection({ cards }) {
    const { playFlip } = useAudioEngine();
    const [flippedIds, setFlippedIds] = useState({});

    if (!cards || cards.length === 0) return null;

    const toggleCard = (id) => {
        playFlip();
        setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-display font-bold text-lg sm:text-xl text-sb-ink">
                    Kartu Balik Contoh Kalimat
                </h4>
                <span className="text-xs font-semibold text-sb-slate">
                    Ketuk kartu untuk melihat jenis dan alasannya
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cards.map((card, index) => {
                    const isFlipped = Boolean(flippedIds[card.id]);
                    const isFakta = card.type === 'fakta';

                    return (
                        <button
                            key={card.id}
                            type="button"
                            aria-pressed={isFlipped}
                            onClick={() => toggleCard(card.id)}
                            className={`p-5 rounded-2xl border-2 border-sb-ink text-left flex flex-col justify-between min-h-[168px] transition-all active:translate-y-[2px] ${
                                isFlipped
                                    ? isFakta
                                        ? 'bg-sb-forestLight shadow-none'
                                        : 'bg-sb-cobaltLight shadow-none'
                                    : 'bg-white shadow-tactile-sm hover:bg-sb-paper'
                            }`}
                        >
                            {!isFlipped ? (
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="px-2.5 py-1 rounded-lg bg-sb-sand border border-sb-ink text-xs font-bold text-sb-ink">
                                            Kartu #{index + 1}
                                        </span>
                                        <RotateCw className="w-4 h-4 text-sb-slate" strokeWidth={2.25} aria-hidden="true" />
                                    </div>
                                    <p className="text-base font-semibold text-sb-ink leading-relaxed">
                                        &ldquo;{card.sentence}&rdquo;
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className={`px-3 py-1 rounded-lg border border-sb-ink text-xs font-bold text-white ${
                                                isFakta ? 'bg-sb-forest' : 'bg-sb-cobalt'
                                            }`}
                                        >
                                            {card.label || (isFakta ? 'Kalimat Fakta' : 'Kalimat Opini')}
                                        </span>
                                        <span className="text-xs font-semibold text-sb-slate">Ketuk lagi untuk tutup</span>
                                    </div>
                                    <p className="text-sm font-medium text-sb-ink leading-relaxed">{card.reason}</p>
                                </div>
                            )}

                            <span className="mt-3 text-xs font-bold text-sb-slate underline underline-offset-4">
                                {isFlipped ? 'Lihat kalimat lagi' : 'Ketuk untuk buka jawaban'}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function HighlightedPassagesSection({ passages }) {
    const { playTap, playCorrect, playWrong } = useAudioEngine();
    const [mode, setMode] = useState('all'); // 'all' | 'fakta' | 'opini' | 'guess'
    const [selectedSentence, setSelectedSentence] = useState(null);
    const [guessedResults, setGuessedResults] = useState({});

    if (!passages || passages.length === 0) return null;

    const handleGuess = (sentence, guessType) => {
        const correct = sentence.type === guessType;
        if (correct) {
            playCorrect();
        } else {
            playWrong();
        }
        setGuessedResults((prev) => ({
            ...prev,
            [sentence.id]: { guess: guessType, correct },
        }));
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h4 className="font-display font-bold text-lg sm:text-xl text-sb-ink">
                    Bedah Kalimat dalam Paragraf
                </h4>

                <div className="flex flex-wrap gap-2" role="group" aria-label="Mode sorotan kalimat">
                    {[
                        { key: 'all', label: 'Semua Sorotan' },
                        { key: 'fakta', label: 'Fakta Saja' },
                        { key: 'opini', label: 'Opini Saja' },
                        { key: 'guess', label: 'Mode Tebak' },
                    ].map((btn) => (
                        <button
                            key={btn.key}
                            type="button"
                            onClick={() => {
                                playTap();
                                setMode(btn.key);
                                setSelectedSentence(null);
                            }}
                            className={`min-h-[44px] px-3.5 rounded-xl border-2 text-xs font-bold transition-colors ${
                                mode === btn.key
                                    ? 'bg-sb-ink text-white border-sb-ink'
                                    : 'bg-white text-sb-ink border-sb-ink hover:bg-sb-sand'
                            }`}
                        >
                            {btn.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="space-y-4">
                {passages.map((passage) => (
                    <div key={passage.id} className="rounded-2xl border-2 border-sb-ink bg-white p-5 space-y-4">
                        <h5 className="font-display font-bold text-lg text-sb-ink">{passage.title}</h5>

                        <div className="space-y-2.5">
                            {(passage.sentences || []).map((sentence) => {
                                const isFakta = sentence.type === 'fakta';
                                const isSelected = selectedSentence?.id === sentence.id;
                                const showTag =
                                    mode === 'all' ||
                                    (mode === 'fakta' && isFakta) ||
                                    (mode === 'opini' && !isFakta) ||
                                    Boolean(guessedResults[sentence.id]);

                                let boxStyle = 'bg-sb-paper border-sb-ink/30 text-sb-ink';
                                if (showTag) {
                                    boxStyle = isFakta
                                        ? 'bg-sb-forestLight border-sb-forestBorder text-sb-ink'
                                        : 'bg-sb-cobaltLight border-sb-cobalt text-sb-ink';
                                }

                                return (
                                    <button
                                        key={sentence.id}
                                        type="button"
                                        onClick={() => {
                                            playTap();
                                            setSelectedSentence(sentence);
                                        }}
                                        className={`w-full text-left p-3.5 rounded-xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${boxStyle} ${
                                            isSelected ? 'ring-2 ring-sb-ink' : ''
                                        }`}
                                    >
                                        <span className="text-sm sm:text-base leading-relaxed font-medium">
                                            {sentence.text}
                                        </span>
                                        {showTag ? (
                                            <span
                                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sb-ink text-xs font-bold text-white shrink-0 w-fit ${
                                                    isFakta ? 'bg-sb-forest' : 'bg-sb-cobalt'
                                                }`}
                                            >
                                                <span>{isFakta ? 'Fakta' : 'Opini'}</span>
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-sb-ink text-xs font-bold text-sb-ink shrink-0 w-fit">
                                                <HelpCircle className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
                                                <span>{mode === 'guess' ? 'Ketuk untuk tebak' : 'Netral'}</span>
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {selectedSentence && (
                <div className="rounded-2xl border-2 border-sb-ink bg-sb-amberLight p-5 space-y-3" aria-live="polite">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wide text-sb-amberText">
                            Detail Kalimat Dipilih
                        </span>
                        {mode === 'guess' && !guessedResults[selectedSentence.id] ? (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleGuess(selectedSentence, 'fakta')}
                                    className="min-h-[44px] px-4 rounded-xl border-2 border-sb-ink bg-sb-forest text-white text-xs font-bold"
                                >
                                    Ini Fakta
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleGuess(selectedSentence, 'opini')}
                                    className="min-h-[44px] px-4 rounded-xl border-2 border-sb-ink bg-sb-cobalt text-white text-xs font-bold"
                                >
                                    Ini Opini
                                </button>
                            </div>
                        ) : (
                            <span
                                className={`px-3 py-1 rounded-lg border border-sb-ink text-xs font-bold text-white ${
                                    selectedSentence.type === 'fakta' ? 'bg-sb-forest' : 'bg-sb-cobalt'
                                }`}
                            >
                                {selectedSentence.type === 'fakta' ? 'Kalimat Fakta' : 'Kalimat Opini'}
                            </span>
                        )}
                    </div>

                    <p className="text-sm sm:text-base font-semibold text-sb-ink">
                        &ldquo;{selectedSentence.text}&rdquo;
                    </p>

                    {(mode !== 'guess' || guessedResults[selectedSentence.id]) && (
                        <p className="text-sm font-medium text-sb-ink bg-white/80 p-3 rounded-xl border border-sb-ink/30">
                            {guessedResults[selectedSentence.id] && (
                                <strong className="mr-1.5">
                                    {guessedResults[selectedSentence.id].correct ? 'Tebakanmu tepat!' : 'Belum tepat.'}
                                </strong>
                            )}
                            {selectedSentence.reason}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

function ProductAdsSection({ ads }) {
    const { playTap } = useAudioEngine();
    const [revealed, setRevealed] = useState({});

    if (!ads || ads.length === 0) return null;

    const toggleLine = (key) => {
        playTap();
        setRevealed((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <div className="space-y-4">
            <h4 className="font-display font-bold text-lg sm:text-xl text-sb-ink">
                Inspeksi Label dan Iklan Produk
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {ads.map((ad) => (
                    <div key={ad.id} className="storybook-card-flat p-5 bg-white space-y-4">
                        <div className="flex items-start justify-between gap-2 pb-3 border-b-2 border-sb-sand">
                            <div>
                                <span className="text-xs font-bold text-sb-slate uppercase">{ad.category}</span>
                                <h5 className="font-display font-bold text-xl text-sb-ink">{ad.brand}</h5>
                            </div>
                            <Tag className="w-5 h-5 text-sb-amberDark shrink-0" strokeWidth={2.25} aria-hidden="true" />
                        </div>

                        <div className="space-y-3">
                            {(ad.lines || []).map((line, idx) => {
                                const key = `${ad.id}-${idx}`;
                                const isOpen = Boolean(revealed[key]);
                                const isFakta = line.type === 'fakta';

                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        aria-expanded={isOpen}
                                        onClick={() => toggleLine(key)}
                                        className={`w-full text-left p-3.5 rounded-xl border-2 transition-colors ${
                                            isOpen
                                                ? isFakta
                                                    ? 'bg-sb-forestLight border-sb-forestBorder'
                                                    : 'bg-sb-cobaltLight border-sb-cobalt'
                                                : 'bg-sb-paper border-sb-ink/40 hover:border-sb-ink'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="text-sm font-semibold text-sb-ink">{line.text}</p>
                                            <span
                                                className={`px-2.5 py-0.5 rounded-lg border border-sb-ink text-[11px] font-bold shrink-0 ${
                                                    isOpen
                                                        ? isFakta
                                                            ? 'bg-sb-forest text-white'
                                                            : 'bg-sb-cobalt text-white'
                                                        : 'bg-white text-sb-ink'
                                                }`}
                                            >
                                                {isOpen ? (isFakta ? 'Fakta' : 'Opini') : 'Periksa'}
                                            </span>
                                        </div>
                                        {isOpen && (
                                            <p className="mt-2 pt-2 border-t border-sb-ink/20 text-xs font-medium text-sb-ink">
                                                {line.reason}
                                            </p>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function InteractiveMaterialBlocks({ interactiveData }) {
    if (!interactiveData) return null;

    return (
        <div className="space-y-6">
            {interactiveData.comparison && <ComparisonSplit comparison={interactiveData.comparison} />}
            {interactiveData.flip_cards && <FlipCardsSection cards={interactiveData.flip_cards} />}
            {interactiveData.passages && <HighlightedPassagesSection passages={interactiveData.passages} />}
            {interactiveData.ads && <ProductAdsSection ads={interactiveData.ads} />}
        </div>
    );
}

