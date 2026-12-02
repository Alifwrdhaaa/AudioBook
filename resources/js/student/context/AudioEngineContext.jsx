import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const PREFS_KEY = 'pb_audio_prefs_v1';
const SPEEDS = [0.85, 1.0, 1.25];
const BGM_NOTES = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23];

const AudioEngineContext = createContext(null);

function loadPrefs() {
    try {
        const raw = localStorage.getItem(PREFS_KEY);
        if (!raw) {
            return { playbackRate: 1.0, bgmEnabled: false, sfxEnabled: true };
        }
        const parsed = JSON.parse(raw);
        return {
            playbackRate: SPEEDS.includes(parsed.playbackRate) ? parsed.playbackRate : 1.0,
            bgmEnabled: Boolean(parsed.bgmEnabled),
            sfxEnabled: parsed.sfxEnabled !== false,
        };
    } catch {
        return { playbackRate: 1.0, bgmEnabled: false, sfxEnabled: true };
    }
}

function splitNarrationChunks(text) {
    if (!text) return [];
    const cleaned = String(text).replace(/\s+/g, ' ').trim();
    if (!cleaned) return [];
    const parts = cleaned.split(/(?<=[.!?])\s+/).filter(Boolean);
    return parts.length > 0 ? parts : [cleaned];
}

export function AudioEngineProvider({ children }) {
    const initialPrefs = useMemo(() => loadPrefs(), []);
    const [currentTrack, setCurrentTrack] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [playbackRate, setPlaybackRateState] = useState(initialPrefs.playbackRate);
    const [bgmEnabled, setBgmEnabled] = useState(initialPrefs.bgmEnabled);
    const [sfxEnabled, setSfxEnabled] = useState(initialPrefs.sfxEnabled);
    const [audioNotice, setAudioNotice] = useState('');

    const htmlAudioRef = useRef(null);
    const audioCtxRef = useRef(null);
    const bgmGainRef = useRef(null);
    const bgmTimerRef = useRef(null);
    const bgmStepRef = useRef(0);

    const speechChunksRef = useRef([]);
    const speechIndexRef = useRef(0);
    const speechActiveRef = useRef(false);
    const speechTickerRef = useRef(null);
    const playbackRateRef = useRef(playbackRate);
    const isPlayingRef = useRef(isPlaying);

    useEffect(() => {
        playbackRateRef.current = playbackRate;
    }, [playbackRate]);

    useEffect(() => {
        isPlayingRef.current = isPlaying;
    }, [isPlaying]);

    useEffect(() => {
        try {
            localStorage.setItem(
                PREFS_KEY,
                JSON.stringify({ playbackRate, bgmEnabled, sfxEnabled })
            );
        } catch {
            // Ignore storage quota errors safely
        }
    }, [playbackRate, bgmEnabled, sfxEnabled]);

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

    // Automatic BGM Ducking whenever narration plays
    useEffect(() => {
        const ctx = audioCtxRef.current;
        const gainNode = bgmGainRef.current;
        if (!ctx || !gainNode) return;

        const targetGain = bgmEnabled ? (isPlaying ? 0.035 : 0.14) : 0.0;
        const now = ctx.currentTime;
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(gainNode.gain.value, now);
        gainNode.gain.linearRampToValueAtTime(targetGain, now + 0.35);
    }, [bgmEnabled, isPlaying]);

    // Gentle acoustic BGM note scheduler
    useEffect(() => {
        if (!bgmEnabled) {
            if (bgmTimerRef.current) {
                clearInterval(bgmTimerRef.current);
                bgmTimerRef.current = null;
            }
            return;
        }

        const ctx = ensureAudioCtx();
        if (!ctx || !bgmGainRef.current) return;

        const playBgmNote = () => {
            if (!audioCtxRef.current || !bgmGainRef.current) return;
            if (audioCtxRef.current.state !== 'running') return;

            const freq = BGM_NOTES[bgmStepRef.current % BGM_NOTES.length];
            bgmStepRef.current += 1;

            const osc = audioCtxRef.current.createOscillator();
            const filter = audioCtxRef.current.createBiquadFilter();
            const noteGain = audioCtxRef.current.createGain();

            osc.type = 'triangle';
            osc.frequency.value = freq;

            filter.type = 'lowpass';
            filter.frequency.value = 780;

            const now = audioCtxRef.current.currentTime;
            noteGain.gain.setValueAtTime(0.001, now);
            noteGain.gain.linearRampToValueAtTime(0.28, now + 0.06);
            noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

            osc.connect(filter);
            filter.connect(noteGain);
            noteGain.connect(bgmGainRef.current);

            osc.start(now);
            osc.stop(now + 0.9);
        };

        playBgmNote();
        bgmTimerRef.current = setInterval(playBgmNote, 900);

        return () => {
            if (bgmTimerRef.current) {
                clearInterval(bgmTimerRef.current);
                bgmTimerRef.current = null;
            }
        };
    }, [bgmEnabled, ensureAudioCtx]);

    const playTone = useCallback(
        (frequencies, durationPerNote = 0.09, type = 'sine', volume = 0.14) => {
            if (!sfxEnabled) return;
            const ctx = ensureAudioCtx();
            if (!ctx) return;

            const startBase = ctx.currentTime;
            frequencies.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = type;
                osc.frequency.value = freq;

                const t0 = startBase + idx * (durationPerNote * 0.85);
                gain.gain.setValueAtTime(0.001, t0);
                gain.gain.linearRampToValueAtTime(volume, t0 + 0.015);
                gain.gain.exponentialRampToValueAtTime(0.001, t0 + durationPerNote);

                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(t0);
                osc.stop(t0 + durationPerNote + 0.02);
            });
        },
        [sfxEnabled, ensureAudioCtx]
    );

    const playTap = useCallback(() => playTone([520], 0.05, 'triangle', 0.08), [playTone]);
    const playFlip = useCallback(() => playTone([440, 587], 0.06, 'sine', 0.09), [playTone]);
    const playCorrect = useCallback(() => playTone([523.25, 659.25, 783.99], 0.11, 'triangle', 0.12), [playTone]);
    const playWrong = useCallback(() => playTone([311.13, 246.94], 0.14, 'sine', 0.1), [playTone]);
    const playCelebrate = useCallback(
        () => playTone([523.25, 659.25, 783.99, 1046.5], 0.13, 'triangle', 0.13),
        [playTone]
    );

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
                // Ignore synthesis errors
            }
        }
    }, []);

    const stopHtmlAudio = useCallback(() => {
        if (htmlAudioRef.current) {
            htmlAudioRef.current.pause();
            htmlAudioRef.current.src = '';
            htmlAudioRef.current = null;
        }
    }, []);

    const startSpeechFromIndex = useCallback(
        (chunks, startIndex) => {
            stopSpeech();
            if (!chunks.length) {
                setIsPlaying(false);
                return;
            }

            const totalSeconds = Math.max(4, Math.ceil(chunks.join(' ').split(/\s+/).length * 0.42));
            setDuration(totalSeconds);
            speechChunksRef.current = chunks;
            speechIndexRef.current = Math.max(0, Math.min(startIndex, chunks.length - 1));
            speechActiveRef.current = true;
            setIsPlaying(true);

            const perChunkSec = totalSeconds / chunks.length;
            setCurrentTime(Math.round(speechIndexRef.current * perChunkSec));

            const hasSynth = typeof window !== 'undefined' && 'speechSynthesis' in window;

            const speakNext = (idx) => {
                if (!speechActiveRef.current) return;
                if (idx >= chunks.length) {
                    speechActiveRef.current = false;
                    setIsPlaying(false);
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
                    utterance.rate = playbackRateRef.current;
                    utterance.onend = () => {
                        if (speechActiveRef.current) {
                            speakNext(idx + 1);
                        }
                    };
                    utterance.onerror = () => {
                        if (speechActiveRef.current) {
                            speechActiveRef.current = false;
                            setIsPlaying(false);
                        }
                    };
                    try {
                        window.speechSynthesis.speak(utterance);
                    } catch {
                        // Fallback ticker handles progression if speech synthesis throws
                    }
                }
            };

            speechTickerRef.current = setInterval(() => {
                if (!speechActiveRef.current) return;
                setCurrentTime((prev) => {
                    const next = prev + 0.5 * playbackRateRef.current;
                    if (!hasSynth && next >= totalSeconds) {
                        stopSpeech();
                        setIsPlaying(false);
                        return totalSeconds;
                    }
                    return Math.min(totalSeconds, next);
                });
            }, 500);

            speakNext(speechIndexRef.current);
        },
        [stopSpeech]
    );

    const startHtmlAudio = useCallback(
        (track, autoPlay) => {
            stopHtmlAudio();
            const audio = new Audio(track.audio_url);
            audio.preload = 'metadata';
            audio.playbackRate = playbackRateRef.current;
            htmlAudioRef.current = audio;

            audio.addEventListener('loadedmetadata', () => {
                if (Number.isFinite(audio.duration)) {
                    setDuration(audio.duration);
                }
            });

            audio.addEventListener('timeupdate', () => {
                setCurrentTime(audio.currentTime || 0);
            });

            audio.addEventListener('ended', () => {
                setIsPlaying(false);
                setCurrentTime(audio.duration || 0);
            });

            audio.addEventListener('error', () => {
                stopHtmlAudio();
                const chunks = splitNarrationChunks(track.narration_text || track.title);
                speechChunksRef.current = chunks;
                const estDuration = Math.max(4, Math.ceil((track.narration_text || track.title || '').split(/\s+/).length * 0.42));
                setDuration(estDuration);
                setAudioNotice('File audio tidak dapat dimuat. Menggunakan pembaca suara teks.');
                if (autoPlay && chunks.length > 0) {
                    startSpeechFromIndex(chunks, 0);
                } else {
                    setIsPlaying(false);
                }
            });

            if (autoPlay) {
                audio
                    .play()
                    .then(() => {
                        setIsPlaying(true);
                        setAudioNotice('');
                    })
                    .catch(() => {
                        setIsPlaying(false);
                    });
            }
        },
        [stopHtmlAudio, startSpeechFromIndex]
    );

    const loadTrack = useCallback(
        (track, autoPlay = true) => {
            if (!track) return;
            ensureAudioCtx();
            stopSpeech();
            stopHtmlAudio();

            setCurrentTrack(track);
            setCurrentTime(0);
            setAudioNotice('');

            if (track.audio_url) {
                setDuration(0);
                startHtmlAudio(track, autoPlay);
            } else {
                const chunks = splitNarrationChunks(track.narration_text || track.title);
                speechChunksRef.current = chunks;
                speechIndexRef.current = 0;
                const est = Math.max(4, Math.ceil(chunks.join(' ').split(/\s+/).length * 0.42));
                setDuration(est);
                if (autoPlay && chunks.length > 0) {
                    startSpeechFromIndex(chunks, 0);
                } else {
                    setIsPlaying(false);
                }
            }
        },
        [ensureAudioCtx, stopSpeech, stopHtmlAudio, startHtmlAudio, startSpeechFromIndex]
    );

    const togglePlay = useCallback(() => {
        if (!currentTrack) return;
        ensureAudioCtx();
        playTap();

        if (htmlAudioRef.current) {
            if (isPlayingRef.current) {
                htmlAudioRef.current.pause();
                setIsPlaying(false);
            } else {
                htmlAudioRef.current
                    .play()
                    .then(() => setIsPlaying(true))
                    .catch(() => setIsPlaying(false));
            }
            return;
        }

        const chunks = speechChunksRef.current.length
            ? speechChunksRef.current
            : splitNarrationChunks(currentTrack.narration_text || currentTrack.title);

        if (isPlayingRef.current) {
            stopSpeech();
            setIsPlaying(false);
        } else {
            const startIdx = currentTime >= duration - 0.5 ? 0 : speechIndexRef.current;
            startSpeechFromIndex(chunks, startIdx);
        }
    }, [currentTrack, ensureAudioCtx, playTap, currentTime, duration, stopSpeech, startSpeechFromIndex]);

    const seekTo = useCallback(
        (seconds) => {
            if (!currentTrack || duration <= 0) return;
            const clamped = Math.max(0, Math.min(seconds, duration));
            setCurrentTime(clamped);

            if (htmlAudioRef.current) {
                htmlAudioRef.current.currentTime = clamped;
                return;
            }

            const chunks = speechChunksRef.current;
            if (chunks.length > 0) {
                const ratio = clamped / duration;
                const nextIdx = Math.min(chunks.length - 1, Math.floor(ratio * chunks.length));
                speechIndexRef.current = nextIdx;
                if (isPlayingRef.current) {
                    startSpeechFromIndex(chunks, nextIdx);
                }
            }
        },
        [currentTrack, duration, startSpeechFromIndex]
    );

    const skipSeconds = useCallback(
        (delta) => {
            playTap();
            seekTo(currentTime + delta);
        },
        [playTap, seekTo, currentTime]
    );

    const setPlaybackRate = useCallback(
        (rate) => {
            if (!SPEEDS.includes(rate)) return;
            playTap();
            setPlaybackRateState(rate);
            if (htmlAudioRef.current) {
                htmlAudioRef.current.playbackRate = rate;
            } else if (isPlayingRef.current && speechChunksRef.current.length > 0) {
                startSpeechFromIndex(speechChunksRef.current, speechIndexRef.current);
            }
        },
        [playTap, startSpeechFromIndex]
    );

    const cyclePlaybackRate = useCallback(() => {
        const idx = SPEEDS.indexOf(playbackRate);
        const next = SPEEDS[(idx + 1) % SPEEDS.length];
        setPlaybackRate(next);
    }, [playbackRate, setPlaybackRate]);

    const toggleBgm = useCallback(() => {
        ensureAudioCtx();
        playTap();
        setBgmEnabled((prev) => !prev);
    }, [ensureAudioCtx, playTap]);

    const toggleSfx = useCallback(() => {
        ensureAudioCtx();
        setSfxEnabled((prev) => !prev);
    }, [ensureAudioCtx]);

    useEffect(() => {
        return () => {
            stopSpeech();
            stopHtmlAudio();
            if (bgmTimerRef.current) clearInterval(bgmTimerRef.current);
            if (audioCtxRef.current) {
                audioCtxRef.current.close().catch(() => {});
            }
        };
    }, [stopSpeech, stopHtmlAudio]);

    const value = useMemo(
        () => ({
            currentTrack,
            isPlaying,
            currentTime,
            duration,
            playbackRate,
            speeds: SPEEDS,
            bgmEnabled,
            sfxEnabled,
            audioNotice,
            loadTrack,
            togglePlay,
            seekTo,
            skipSeconds,
            setPlaybackRate,
            cyclePlaybackRate,
            toggleBgm,
            toggleSfx,
            playTap,
            playFlip,
            playCorrect,
            playWrong,
            playCelebrate,
        }),
        [
            currentTrack,
            isPlaying,
            currentTime,
            duration,
            playbackRate,
            bgmEnabled,
            sfxEnabled,
            audioNotice,
            loadTrack,
            togglePlay,
            seekTo,
            skipSeconds,
            setPlaybackRate,
            cyclePlaybackRate,
            toggleBgm,
            toggleSfx,
            playTap,
            playFlip,
            playCorrect,
            playWrong,
            playCelebrate,
        ]
    );

    return <AudioEngineContext.Provider value={value}>{children}</AudioEngineContext.Provider>;
}

export function useAudioEngine() {
    const ctx = useContext(AudioEngineContext);
    if (!ctx) {
        throw new Error('useAudioEngine must be used inside AudioEngineProvider');
    }
    return ctx;
}

