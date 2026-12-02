import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const BGM_PREF_KEY = 'pb_canva_bgm_v1';
const BGM_NOTES = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23];

const AudiobookAudioContext = createContext(null);

function splitNarrationChunks(text) {
    if (!text) return [];
    const cleaned = String(text).replace(/\s+/g, ' ').trim();
    if (!cleaned) return [];
    const parts = cleaned.split(/(?<=[.!?])\s+/).filter(Boolean);
    return parts.length > 0 ? parts : [cleaned];
}

export function AudiobookAudioProvider({ bgmAudioUrl, children }) {
    const [activeSource, setActiveSource] = useState(null); // { key, label, audioUrl, narrationText }
    const [isNarrationPlaying, setIsNarrationPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [bgmEnabled, setBgmEnabled] = useState(() => {
        try {
            return localStorage.getItem(BGM_PREF_KEY) === 'true';
        } catch {
            return false;
        }
    });

    const narrationAudioRef = useRef(null);
    const bgmHtmlAudioRef = useRef(null);
    const audioCtxRef = useRef(null);
    const bgmGainRef = useRef(null);
    const bgmTimerRef = useRef(null);
    const bgmStepRef = useRef(0);

    const speechChunksRef = useRef([]);
    const speechIndexRef = useRef(0);
    const speechActiveRef = useRef(false);
    const speechTickerRef = useRef(null);
    const isPlayingRef = useRef(false);
    const activeSourceRef = useRef(null);

    useEffect(() => {
        isPlayingRef.current = isNarrationPlaying;
    }, [isNarrationPlaying]);

    useEffect(() => {
        activeSourceRef.current = activeSource;
    }, [activeSource]);

    useEffect(() => {
        try {
            localStorage.setItem(BGM_PREF_KEY, String(bgmEnabled));
        } catch {
            // Ignore storage restrictions
        }
    }, [bgmEnabled]);

    const ensureAudioCtx = useCallback(() => {
        if (typeof window === 'undefined') return null;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!audioCtxRef.current) {
            audioCtxRef.current = new AudioCtx();
            const master = audioCtxRef.current.createGain();
            master.gain.value = 0.0;
            master.connect(audioCtxRef.current.destination);
            bgmGainRef.current = master;
        }
        if (audioCtxRef.current.state === 'suspended') {
            audioCtxRef.current.resume().catch(() => {});
        }
        return audioCtxRef.current;
    }, []);

    // Manage Teacher-uploaded MP3 BGM OR Web Audio gentle fallback + Automatic Ducking
    useEffect(() => {
        if (bgmTimerRef.current) {
            clearInterval(bgmTimerRef.current);
            bgmTimerRef.current = null;
        }

        if (!bgmEnabled) {
            if (bgmHtmlAudioRef.current) {
                bgmHtmlAudioRef.current.pause();
            }
            if (audioCtxRef.current && bgmGainRef.current) {
                const now = audioCtxRef.current.currentTime;
                bgmGainRef.current.gain.cancelScheduledValues(now);
                bgmGainRef.current.gain.setValueAtTime(bgmGainRef.current.gain.value, now);
                bgmGainRef.current.gain.linearRampToValueAtTime(0, now + 0.25);
            }
            return;
        }

        // Duck factor when narration is playing
        const mp3TargetVolume = isNarrationPlaying ? 0.08 : 0.35;

        if (bgmAudioUrl) {
            if (!bgmHtmlAudioRef.current || bgmHtmlAudioRef.current.dataset.src !== bgmAudioUrl) {
                if (bgmHtmlAudioRef.current) {
                    bgmHtmlAudioRef.current.pause();
                }
                const bgm = new Audio(bgmAudioUrl);
                bgm.loop = true;
                bgm.volume = mp3TargetVolume;
                bgm.dataset.src = bgmAudioUrl;
                bgmHtmlAudioRef.current = bgm;
            } else {
                bgmHtmlAudioRef.current.volume = mp3TargetVolume;
            }
            bgmHtmlAudioRef.current.play().catch(() => {});
            return;
        }

        // Procedural gentle acoustic fallback when teacher hasn't uploaded MP3 BGM yet
        const ctx = ensureAudioCtx();
        if (!ctx || !bgmGainRef.current) return;

        const now = ctx.currentTime;
        const synthTarget = isNarrationPlaying ? 0.025 : 0.12;
        bgmGainRef.current.gain.cancelScheduledValues(now);
        bgmGainRef.current.gain.setValueAtTime(bgmGainRef.current.gain.value, now);
        bgmGainRef.current.gain.linearRampToValueAtTime(synthTarget, now + 0.35);

        const playNote = () => {
            if (!audioCtxRef.current || !bgmGainRef.current || audioCtxRef.current.state !== 'running') return;
            const freq = BGM_NOTES[bgmStepRef.current % BGM_NOTES.length];
            bgmStepRef.current += 1;

            const osc = audioCtxRef.current.createOscillator();
            const filter = audioCtxRef.current.createBiquadFilter();
            const gain = audioCtxRef.current.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            filter.type = 'lowpass';
            filter.frequency.value = 760;

            const t = audioCtxRef.current.currentTime;
            gain.gain.setValueAtTime(0.001, t);
            gain.gain.linearRampToValueAtTime(0.28, t + 0.06);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(bgmGainRef.current);
            osc.start(t);
            osc.stop(t + 0.9);
        };

        playNote();
        bgmTimerRef.current = setInterval(playNote, 900);

        return () => {
            if (bgmTimerRef.current) {
                clearInterval(bgmTimerRef.current);
                bgmTimerRef.current = null;
            }
        };
    }, [bgmEnabled, bgmAudioUrl, isNarrationPlaying, ensureAudioCtx]);

    const stopSpeech = useCallback(() => {
        speechActiveRef.current = false;
        if (speechTickerRef.current) {
            clearInterval(speechTickerRef.current);
            speechTickerRef.current = null;
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try {
                window.speechSynthesis.cancel();
            } catch {
                // Ignore
            }
        }
    }, []);

    const stopHtmlAudio = useCallback(() => {
        if (narrationAudioRef.current) {
            narrationAudioRef.current.pause();
            narrationAudioRef.current.src = '';
            narrationAudioRef.current = null;
        }
    }, []);

    const stopNarration = useCallback(() => {
        stopSpeech();
        stopHtmlAudio();
        setIsNarrationPlaying(false);
        setCurrentTime(0);
    }, [stopSpeech, stopHtmlAudio]);

    const startSpeechFromIndex = useCallback(
        (chunks, startIdx) => {
            stopSpeech();
            if (!chunks.length) {
                setIsNarrationPlaying(false);
                return;
            }

            const totalSeconds = Math.max(4, Math.ceil(chunks.join(' ').split(/\s+/).length * 0.42));
            setDuration(totalSeconds);
            speechChunksRef.current = chunks;
            speechIndexRef.current = Math.max(0, Math.min(startIdx, chunks.length - 1));
            speechActiveRef.current = true;
            setIsNarrationPlaying(true);

            const perChunkSec = totalSeconds / chunks.length;
            setCurrentTime(Math.round(speechIndexRef.current * perChunkSec));

            const hasSynth = typeof window !== 'undefined' && 'speechSynthesis' in window;

            const speakNext = (idx) => {
                if (!speechActiveRef.current) return;
                if (idx >= chunks.length) {
                    speechActiveRef.current = false;
                    setIsNarrationPlaying(false);
                    setCurrentTime(totalSeconds);
                    if (speechTickerRef.current) {
                        clearInterval(speechTickerRef.current);
                        speechTickerRef.current = null;
                    }
                    return;
                }

                speechIndexRef.current = idx;
                setCurrentTime(Math.min(totalSeconds, Math.round(idx * perChunkSec)));

                if (hasSynth) {
                    const utterance = new SpeechSynthesisUtterance(chunks[idx]);
                    utterance.lang = 'id-ID';
                    utterance.rate = 0.96;
                    utterance.onend = () => {
                        if (speechActiveRef.current) speakNext(idx + 1);
                    };
                    utterance.onerror = () => {
                        speechActiveRef.current = false;
                        setIsNarrationPlaying(false);
                    };
                    try {
                        window.speechSynthesis.speak(utterance);
                    } catch {
                        // Ticker continues cleanly
                    }
                }
            };

            speechTickerRef.current = setInterval(() => {
                if (!speechActiveRef.current) return;
                setCurrentTime((prev) => {
                    const next = prev + 0.5;
                    if (!hasSynth && next >= totalSeconds) {
                        stopSpeech();
                        setIsNarrationPlaying(false);
                        return totalSeconds;
                    }
                    return Math.min(totalSeconds, next);
                });
            }, 500);

            speakNext(speechIndexRef.current);
        },
        [stopSpeech]
    );

    const playSource = useCallback(
        (source) => {
            if (!source) return;
            ensureAudioCtx();
            stopSpeech();
            stopHtmlAudio();

            setActiveSource(source);
            setCurrentTime(0);

            if (source.audioUrl) {
                const audio = new Audio(source.audioUrl);
                audio.preload = 'metadata';
                narrationAudioRef.current = audio;

                audio.addEventListener('loadedmetadata', () => {
                    if (Number.isFinite(audio.duration)) setDuration(audio.duration);
                });
                audio.addEventListener('timeupdate', () => {
                    setCurrentTime(audio.currentTime || 0);
                });
                audio.addEventListener('ended', () => {
                    setIsNarrationPlaying(false);
                    setCurrentTime(audio.duration || 0);
                });
                audio.addEventListener('error', () => {
                    stopHtmlAudio();
                    const chunks = splitNarrationChunks(source.narrationText || source.label);
                    startSpeechFromIndex(chunks, 0);
                });

                audio
                    .play()
                    .then(() => setIsNarrationPlaying(true))
                    .catch(() => setIsNarrationPlaying(false));
            } else {
                const chunks = splitNarrationChunks(source.narrationText || source.label);
                startSpeechFromIndex(chunks, 0);
            }
        },
        [ensureAudioCtx, stopSpeech, stopHtmlAudio, startSpeechFromIndex]
    );

    const setPageSource = useCallback(
        (source) => {
            if (!source) return;
            if (activeSourceRef.current?.key !== source.key) {
                stopNarration();
                setActiveSource(source);
                if (!source.audioUrl) {
                    const chunks = splitNarrationChunks(source.narrationText || source.label);
                    speechChunksRef.current = chunks;
                    speechIndexRef.current = 0;
                    setDuration(Math.max(4, Math.ceil(chunks.join(' ').split(/\s+/).length * 0.42)));
                } else {
                    setDuration(0);
                }
            }
        },
        [stopNarration]
    );

    const toggleNarration = useCallback(
        (overrideSource = null) => {
            const target = overrideSource || activeSourceRef.current;
            if (!target) return;

            if (overrideSource && activeSourceRef.current?.key !== overrideSource.key) {
                playSource(overrideSource);
                return;
            }

            if (narrationAudioRef.current) {
                if (isPlayingRef.current) {
                    narrationAudioRef.current.pause();
                    setIsNarrationPlaying(false);
                } else {
                    narrationAudioRef.current
                        .play()
                        .then(() => setIsNarrationPlaying(true))
                        .catch(() => setIsNarrationPlaying(false));
                }
                return;
            }

            if (isPlayingRef.current) {
                stopSpeech();
                setIsNarrationPlaying(false);
            } else if (target.audioUrl) {
                playSource(target);
            } else {
                const chunks = splitNarrationChunks(target.narrationText || target.label);
                startSpeechFromIndex(chunks, currentTime >= duration - 0.5 ? 0 : speechIndexRef.current);
            }
        },
        [playSource, stopSpeech, startSpeechFromIndex, currentTime, duration]
    );

    const seekTo = useCallback(
        (seconds) => {
            if (!activeSourceRef.current || duration <= 0) return;
            const clamped = Math.max(0, Math.min(seconds, duration));
            setCurrentTime(clamped);

            if (narrationAudioRef.current) {
                narrationAudioRef.current.currentTime = clamped;
                return;
            }

            const chunks = speechChunksRef.current;
            if (chunks.length > 0) {
                const idx = Math.min(chunks.length - 1, Math.floor((clamped / duration) * chunks.length));
                speechIndexRef.current = idx;
                if (isPlayingRef.current) {
                    startSpeechFromIndex(chunks, idx);
                }
            }
        },
        [duration, startSpeechFromIndex]
    );

    const toggleBgm = useCallback(() => {
        ensureAudioCtx();
        setBgmEnabled((prev) => !prev);
    }, [ensureAudioCtx]);

    const playSfx = useCallback(
        (kind) => {
            const ctx = ensureAudioCtx();
            if (!ctx) return;

            const sequences = {
                tap: [520],
                correct: [523.25, 659.25, 783.99],
                wrong: [311.13, 246.94],
                celebrate: [523.25, 659.25, 783.99, 1046.5],
            };
            const notes = sequences[kind] || sequences.tap;
            const dur = kind === 'tap' ? 0.05 : 0.11;
            const start = ctx.currentTime;

            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = kind === 'wrong' ? 'sine' : 'triangle';
                osc.frequency.value = freq;
                const t0 = start + idx * (dur * 0.85);
                gain.gain.setValueAtTime(0.001, t0);
                gain.gain.linearRampToValueAtTime(0.11, t0 + 0.015);
                gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(t0);
                osc.stop(t0 + dur + 0.02);
            });
        },
        [ensureAudioCtx]
    );

    useEffect(() => {
        return () => {
            stopSpeech();
            stopHtmlAudio();
            if (bgmHtmlAudioRef.current) {
                bgmHtmlAudioRef.current.pause();
            }
            if (bgmTimerRef.current) clearInterval(bgmTimerRef.current);
            if (audioCtxRef.current) {
                audioCtxRef.current.close().catch(() => {});
            }
        };
    }, [stopSpeech, stopHtmlAudio]);

    const value = useMemo(
        () => ({
            activeSource,
            isNarrationPlaying,
            currentTime,
            duration,
            bgmEnabled,
            setPageSource,
            playSource,
            toggleNarration,
            stopNarration,
            seekTo,
            toggleBgm,
            playSfx,
        }),
        [
            activeSource,
            isNarrationPlaying,
            currentTime,
            duration,
            bgmEnabled,
            setPageSource,
            playSource,
            toggleNarration,
            stopNarration,
            seekTo,
            toggleBgm,
            playSfx,
        ]
    );

    return <AudiobookAudioContext.Provider value={value}>{children}</AudiobookAudioContext.Provider>;
}

export function useAudiobookAudio() {
    const ctx = useContext(AudiobookAudioContext);
    if (!ctx) {
        throw new Error('useAudiobookAudio must be used inside AudiobookAudioProvider');
    }
    return ctx;
}

