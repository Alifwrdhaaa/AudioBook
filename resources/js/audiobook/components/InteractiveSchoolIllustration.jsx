import React, { useEffect, useRef, useState } from 'react';

const STUDENTS = [
    {
        id: 'left',
        cx: 132,
        shirtColor: '#3B82D6',
        pantsColor: '#254E7B',
        bookColor: '#FFFFFF',
        greeting: 'Halo!',
        bubbleWidth: 78,
        bobClass: 'pb-student-bob-1',
        swayDelay: '0s',
        hairType: 'short',
    },
    {
        id: 'center',
        cx: 230,
        shirtColor: '#4DAE74',
        pantsColor: '#1E4E79',
        bookColor: '#FAD25A',
        greeting: 'Ayo belajar!',
        bubbleWidth: 112,
        bobClass: 'pb-student-bob-2',
        swayDelay: '0.25s',
        hairType: 'parted',
    },
    {
        id: 'right',
        cx: 328,
        shirtColor: '#F0655B',
        pantsColor: '#254E7B',
        bookColor: '#FFFFFF',
        greeting: 'Siap seru-seruan!',
        bubbleWidth: 138,
        bobClass: 'pb-student-bob-3',
        swayDelay: '0.5s',
        hairType: 'bob',
    },
];

function FourPointStar({ x, y, size = 14, color = '#F4C430', className = '' }) {
    const inner = size * 0.32;
    const d = [
        `M ${x} ${y - size}`,
        `Q ${x + inner * 0.35} ${y - inner * 0.35} ${x + size} ${y}`,
        `Q ${x + inner * 0.35} ${y + inner * 0.35} ${x} ${y + size}`,
        `Q ${x - inner * 0.35} ${y + inner * 0.35} ${x - size} ${y}`,
        `Q ${x - inner * 0.35} ${y - inner * 0.35} ${x} ${y - size}`,
        'Z',
    ].join(' ');

    return <path d={d} fill={color} className={className} />;
}

function AudioWaveBadge() {
    return (
        <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border-2 border-[#BCE8D1] shadow-canva-soft text-xs font-nunito font-extrabold text-[#18314F]"
            aria-live="polite"
        >
            <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                <span className="w-1 h-3 rounded-full bg-[#3FA368] pb-wave-bar pb-wave-1" />
                <span className="w-1 h-3.5 rounded-full bg-[#2574DB] pb-wave-bar pb-wave-2" />
                <span className="w-1 h-2.5 rounded-full bg-[#3FA368] pb-wave-bar pb-wave-3" />
                <span className="w-1 h-3.5 rounded-full bg-[#F4BE37] pb-wave-bar pb-wave-4" />
            </span>
            <span>Narasi diputar</span>
        </div>
    );
}

export default function InteractiveSchoolIllustration({
    coverImageUrl,
    chapterTitle,
    isNarrating = false,
    onInteract,
}) {
    const [hoveredId, setHoveredId] = useState(null);
    const [tappedBubbleId, setTappedBubbleId] = useState(null);
    const [hoppingId, setHoppingId] = useState(null);
    const [schoolWiggling, setSchoolWiggling] = useState(false);
    const [burstKey, setBurstKey] = useState(0);

    const timersRef = useRef([]);

    const registerTimer = (fn, delay) => {
        const id = setTimeout(fn, delay);
        timersRef.current.push(id);
        return id;
    };

    useEffect(() => {
        return () => {
            timersRef.current.forEach((id) => clearTimeout(id));
            timersRef.current = [];
        };
    }, []);

    if (coverImageUrl) {
        return (
            <div className="relative w-full max-w-[440px] mx-auto">
                <div className="rounded-3xl border-2 border-[#D9ECE6] overflow-hidden bg-[#ECF9F2] shadow-canva-soft pb-float-gentle">
                    <img
                        src={coverImageUrl}
                        alt={`Sampul ${chapterTitle || 'Bab Pembelajaran'}`}
                        width="640"
                        height="480"
                        fetchpriority="high"
                        className="w-full aspect-[4/3] object-cover"
                    />
                </div>
                {isNarrating && (
                    <div className="absolute bottom-3 right-3">
                        <AudioWaveBadge />
                    </div>
                )}
            </div>
        );
    }

    const triggerStudentInteraction = (studentId, fromClick = false) => {
        setHoppingId(studentId);
        registerTimer(() => {
            setHoppingId((prev) => (prev === studentId ? null : prev));
        }, 560);

        if (fromClick) {
            onInteract?.();
            setTappedBubbleId(studentId);
            registerTimer(() => {
                setTappedBubbleId((prev) => (prev === studentId ? null : prev));
            }, 2400);
        }
    };

    const triggerSceneSparkle = () => {
        onInteract?.();
        setSchoolWiggling(true);
        setBurstKey((prev) => prev + 1);
        registerTimer(() => {
            setSchoolWiggling(false);
        }, 520);
    };

    const activeBubbleId = hoveredId || tappedBubbleId;
    const activeStudent = STUDENTS.find((s) => s.id === activeBubbleId) || null;

    return (
        <div className="relative w-full max-w-[440px] mx-auto select-none">
            <svg
                viewBox="0 0 460 365"
                className="w-full h-auto overflow-visible"
                role="img"
                aria-label="Ilustrasi gedung sekolah dan tiga siswa sedang belajar"
            >
                {/* Mint oval grass base */}
                <ellipse cx="230" cy="314" rx="198" ry="34" fill="#CBECE1" />

                {/* Sun (top-right) */}
                <g
                    role="button"
                    tabIndex={0}
                    aria-label="Matahari hangat, klik untuk efek kilau"
                    onClick={triggerSceneSparkle}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            triggerSceneSparkle();
                        }
                    }}
                    className="cursor-pointer focus:outline-none"
                >
                    <circle cx="380" cy="68" r="35" fill="#FDE68A" className="pb-sun-pulse" />
                    <circle
                        cx="380"
                        cy="68"
                        r="24"
                        fill="#FBC943"
                        stroke="#E0A51E"
                        strokeWidth="3"
                        className={schoolWiggling ? 'pb-school-wiggle' : ''}
                        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    />
                </g>

                {/* Idle twinkle 4-point stars */}
                <FourPointStar x={74} y={84} size={15} color="#F4C430" className="pb-sparkle-1" />
                <FourPointStar x={402} y={248} size={13} color="#F4C430" className="pb-sparkle-2" />

                {/* Extra burst stars when school or sun clicked */}
                {burstKey > 0 && (
                    <g key={burstKey} aria-hidden="true">
                        <FourPointStar x={122} y={52} size={12} color="#F4C430" className="pb-sparkle-burst" />
                        <FourPointStar x={346} y={118} size={14} color="#F4C430" className="pb-sparkle-burst" />
                    </g>
                )}

                {/* School Building */}
                <g
                    role="button"
                    tabIndex={0}
                    aria-label="Gedung Sekolah, klik untuk interaksi kilau"
                    onClick={triggerSceneSparkle}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            triggerSceneSparkle();
                        }
                    }}
                    className={`cursor-pointer focus:outline-none pb-school-group ${schoolWiggling ? 'pb-school-wiggle' : ''}`}
                >
                    {/* Main cream walls */}
                    <rect
                        x="108"
                        y="138"
                        width="244"
                        height="162"
                        rx="12"
                        fill="#FFF8D6"
                        stroke="#1E4E79"
                        strokeWidth="6"
                        strokeLinejoin="round"
                    />

                    {/* Gable wall fill under triangle roof */}
                    <polygon
                        points="230,68 356,142 104,142"
                        fill="#FFF8D6"
                        stroke="#1E4E79"
                        strokeWidth="6"
                        strokeLinejoin="round"
                    />

                    {/* Sky blue triangular roof */}
                    <polygon
                        points="230,54 374,144 86,144"
                        fill="#6CB4EE"
                        stroke="#1E4E79"
                        strokeWidth="6"
                        strokeLinejoin="round"
                    />
                    {/* Roof ridge accent */}
                    <path
                        d="M 230 54 L 374 144 L 352 144 L 230 70 L 108 144 L 86 144 Z"
                        fill="#549FE0"
                        stroke="#1E4E79"
                        strokeWidth="5"
                        strokeLinejoin="round"
                    />

                    {/* Curved white signboard plaque */}
                    <path
                        d="M 152 132 Q 230 118 308 132 L 308 164 Q 230 156 152 164 Z"
                        fill="#FFFFFF"
                        stroke="#1E4E79"
                        strokeWidth="5"
                        strokeLinejoin="round"
                    />
                    <text
                        x="230"
                        y="150"
                        textAnchor="middle"
                        fill="#398856"
                        fontSize="21"
                        fontWeight="700"
                        letterSpacing="1.4"
                        style={{ fontFamily: "'Fredoka', system-ui, sans-serif" }}
                    >
                        SEKOLAH
                    </text>

                    {/* Left Window */}
                    <g>
                        <rect
                            x="130"
                            y="186"
                            width="46"
                            height="48"
                            rx="8"
                            fill="#A8D5FA"
                            stroke="#1E4E79"
                            strokeWidth="5"
                            strokeLinejoin="round"
                        />
                        <line x1="153" y1="186" x2="153" y2="234" stroke="#1E4E79" strokeWidth="4" />
                        <line x1="130" y1="210" x2="176" y2="210" stroke="#1E4E79" strokeWidth="4" />
                    </g>

                    {/* Right Window */}
                    <g>
                        <rect
                            x="284"
                            y="186"
                            width="46"
                            height="48"
                            rx="8"
                            fill="#A8D5FA"
                            stroke="#1E4E79"
                            strokeWidth="5"
                            strokeLinejoin="round"
                        />
                        <line x1="307" y1="186" x2="307" y2="234" stroke="#1E4E79" strokeWidth="4" />
                        <line x1="284" y1="210" x2="330" y2="210" stroke="#1E4E79" strokeWidth="4" />
                    </g>

                    {/* Coral Door */}
                    <path
                        d="M 198 300 L 198 208 Q 198 188 230 188 Q 262 188 262 208 L 262 300 Z"
                        fill="#F47C63"
                        stroke="#1E4E79"
                        strokeWidth="5.5"
                        strokeLinejoin="round"
                    />
                    <circle cx="247" cy="248" r="4.5" fill="#FAD25A" stroke="#1E4E79" strokeWidth="2.5" />
                </g>

                {/* Subtle narration soundwave arcs beside roof when narrating */}
                {isNarrating && (
                    <g stroke="#2574DB" strokeWidth="3" strokeLinecap="round" fill="none" aria-hidden="true">
                        <path d="M 88 190 Q 76 206 88 222" opacity="0.65" />
                        <path d="M 76 180 Q 60 206 76 232" opacity="0.45" />
                        <path d="M 372 190 Q 384 206 372 222" opacity="0.65" />
                        <path d="M 384 180 Q 400 206 384 232" opacity="0.45" />
                    </g>
                )}

                {/* Ground shadows beneath 3 students */}
                {STUDENTS.map((s) => (
                    <ellipse
                        key={`shadow-${s.id}`}
                        cx={s.cx}
                        cy="322"
                        rx="30"
                        ry="7"
                        fill="#A7DCC9"
                    />
                ))}

                {/* 3 Interactive Students */}
                {STUDENTS.map((s) => {
                    const isHopping = hoppingId === s.id;
                    const motionClass = isHopping
                        ? 'pb-student-hop'
                        : isNarrating
                        ? 'pb-narrate-sway'
                        : s.bobClass;

                    const motionStyle =
                        isNarrating && !isHopping ? { animationDelay: s.swayDelay } : undefined;

                    return (
                        <g
                            key={s.id}
                            role="button"
                            tabIndex={0}
                            aria-label={`Siswa menyapa: ${s.greeting}`}
                            onMouseEnter={() => {
                                setHoveredId(s.id);
                                triggerStudentInteraction(s.id, false);
                            }}
                            onMouseLeave={() => {
                                setHoveredId((prev) => (prev === s.id ? null : prev));
                            }}
                            onClick={() => triggerStudentInteraction(s.id, true)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    triggerStudentInteraction(s.id, true);
                                }
                            }}
                            className={`cursor-pointer focus:outline-none ${motionClass}`}
                            style={motionStyle}
                        >
                            {/* Shoes & Legs */}
                            <rect
                                x={s.cx - 15}
                                y="294"
                                width="11"
                                height="22"
                                rx="4"
                                fill={s.pantsColor}
                                stroke="#1E4E79"
                                strokeWidth="4"
                            />
                            <rect
                                x={s.cx + 4}
                                y="294"
                                width="11"
                                height="22"
                                rx="4"
                                fill={s.pantsColor}
                                stroke="#1E4E79"
                                strokeWidth="4"
                            />
                            <ellipse
                                cx={s.cx - 11}
                                cy="318"
                                rx="9"
                                ry="5"
                                fill="#1E4E79"
                            />
                            <ellipse
                                cx={s.cx + 11}
                                cy="318"
                                rx="9"
                                ry="5"
                                fill="#1E4E79"
                            />

                            {/* Torso / Shirt */}
                            <path
                                d={`M ${s.cx - 22} 252 Q ${s.cx} 244 ${s.cx + 22} 252 L ${s.cx + 25} 296 Q ${s.cx} 302 ${s.cx - 25} 296 Z`}
                                fill={s.shirtColor}
                                stroke="#1E4E79"
                                strokeWidth="4.5"
                                strokeLinejoin="round"
                            />
                            {/* White shirt collar */}
                            <path
                                d={`M ${s.cx - 9} 249 L ${s.cx} 258 L ${s.cx + 9} 249`}
                                fill="none"
                                stroke="#FFFFFF"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />

                            {/* Left & Right Arms holding Book */}
                            <path
                                d={`M ${s.cx - 22} 260 Q ${s.cx - 28} 276 ${s.cx - 16} 280`}
                                fill="none"
                                stroke="#1E4E79"
                                strokeWidth="4.5"
                                strokeLinecap="round"
                            />
                            <path
                                d={`M ${s.cx + 22} 260 Q ${s.cx + 28} 276 ${s.cx + 16} 280`}
                                fill="none"
                                stroke="#1E4E79"
                                strokeWidth="4.5"
                                strokeLinecap="round"
                            />

                            {/* Held Book / Paper */}
                            <rect
                                x={s.cx - 17}
                                y="268"
                                width="34"
                                height="23"
                                rx="4"
                                fill={s.bookColor}
                                stroke="#1E4E79"
                                strokeWidth="3.8"
                                strokeLinejoin="round"
                            />
                            <line
                                x1={s.cx - 9}
                                y1="276"
                                x2={s.cx + 9}
                                y2="276"
                                stroke="#1E4E79"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                            />
                            <line
                                x1={s.cx - 9}
                                y1="283"
                                x2={s.cx + 6}
                                y2="283"
                                stroke="#1E4E79"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                            />
                            {/* Hands gripping sides of book */}
                            <circle cx={s.cx - 17} cy="279" r="4.5" fill="#FCD5B5" stroke="#1E4E79" strokeWidth="3" />
                            <circle cx={s.cx + 17} cy="279" r="4.5" fill="#FCD5B5" stroke="#1E4E79" strokeWidth="3" />

                            {/* Back Hair for right student (bob) */}
                            {s.hairType === 'bob' && (
                                <path
                                    d={`M ${s.cx - 25} 218 Q ${s.cx - 28} 244 ${s.cx - 16} 248 L ${s.cx + 16} 248 Q ${s.cx + 28} 244 ${s.cx + 25} 218 Z`}
                                    fill="#25364A"
                                    stroke="#1E4E79"
                                    strokeWidth="4"
                                />
                            )}

                            {/* Head */}
                            <circle
                                cx={s.cx}
                                cy="222"
                                r="23"
                                fill="#FCD5B5"
                                stroke="#1E4E79"
                                strokeWidth="4.5"
                            />

                            {/* Front Hair */}
                            {s.hairType === 'short' && (
                                <path
                                    d={`M ${s.cx - 22} 218 Q ${s.cx - 18} 195 ${s.cx} 195 Q ${s.cx + 18} 195 ${s.cx + 22} 218 Q ${s.cx + 10} 206 ${s.cx} 211 Q ${s.cx - 12} 206 ${s.cx - 22} 218 Z`}
                                    fill="#25364A"
                                    stroke="#1E4E79"
                                    strokeWidth="4"
                                    strokeLinejoin="round"
                                />
                            )}
                            {s.hairType === 'parted' && (
                                <path
                                    d={`M ${s.cx - 23} 219 Q ${s.cx - 20} 194 ${s.cx} 194 Q ${s.cx + 20} 194 ${s.cx + 23} 219 Q ${s.cx + 8} 205 ${s.cx + 2} 213 Q ${s.cx - 8} 204 ${s.cx - 23} 219 Z`}
                                    fill="#25364A"
                                    stroke="#1E4E79"
                                    strokeWidth="4"
                                    strokeLinejoin="round"
                                />
                            )}
                            {s.hairType === 'bob' && (
                                <path
                                    d={`M ${s.cx - 23} 218 Q ${s.cx - 20} 194 ${s.cx} 194 Q ${s.cx + 20} 194 ${s.cx + 23} 218 Q ${s.cx + 12} 208 ${s.cx} 208 Q ${s.cx - 12} 208 ${s.cx - 23} 218 Z`}
                                    fill="#25364A"
                                    stroke="#1E4E79"
                                    strokeWidth="4"
                                    strokeLinejoin="round"
                                />
                            )}

                            {/* Eyes */}
                            <circle cx={s.cx - 8} cy="222" r="2.6" fill="#1E4E79" />
                            <circle cx={s.cx + 8} cy="222" r="2.6" fill="#1E4E79" />

                            {/* Rosy Cheeks */}
                            <ellipse cx={s.cx - 13} cy="227" rx="3.5" ry="2" fill="#F89B9B" opacity="0.7" />
                            <ellipse cx={s.cx + 13} cy="227" rx="3.5" ry="2" fill="#F89B9B" opacity="0.7" />

                            {/* Happy Smile */}
                            <path
                                d={`M ${s.cx - 6} 230 Q ${s.cx} 236 ${s.cx + 6} 230`}
                                fill="none"
                                stroke="#1E4E79"
                                strokeWidth="3"
                                strokeLinecap="round"
                            />
                        </g>
                    );
                })}

                {/* Speech Bubble above active student */}
                {activeStudent && (() => {
                    const w = activeStudent.bubbleWidth;
                    const halfW = w / 2;
                    const bx = Math.max(10 + halfW, Math.min(450 - halfW, activeStudent.cx));
                    const by = 152;
                    return (
                        <g key={`bubble-${activeStudent.id}`} className="pb-bubble-pop pointer-events-none" aria-hidden="true">
                            <rect
                                x={bx - halfW}
                                y={by}
                                width={w}
                                height="32"
                                rx="14"
                                fill="#FFFFFF"
                                stroke="#1E4E79"
                                strokeWidth="3"
                            />
                            <polygon
                                points={`${activeStudent.cx - 6},${by + 30} ${activeStudent.cx + 6},${by + 30} ${activeStudent.cx},${by + 40}`}
                                fill="#FFFFFF"
                                stroke="#1E4E79"
                                strokeWidth="2.8"
                                strokeLinejoin="round"
                            />
                            <line
                                x1={activeStudent.cx - 5}
                                y1={by + 30}
                                x2={activeStudent.cx + 5}
                                y2={by + 30}
                                stroke="#FFFFFF"
                                strokeWidth="4"
                            />
                            <text
                                x={bx}
                                y={by + 20.5}
                                textAnchor="middle"
                                fill="#18314F"
                                fontSize="13"
                                fontWeight="800"
                                style={{ fontFamily: "'Nunito', system-ui, sans-serif" }}
                            >
                                {activeStudent.greeting}
                            </text>
                        </g>
                    );
                })()}
            </svg>

            {isNarrating && (
                <div className="mt-1 flex justify-center lg:justify-end">
                    <AudioWaveBadge />
                </div>
            )}
        </div>
    );
}

