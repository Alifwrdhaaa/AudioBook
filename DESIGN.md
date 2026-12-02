# DESIGN.md: Petualangan Bahasa (Tactile Storybook)

Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

## 1. Visual Identity & Direction
- **Product:** Petualangan Bahasa (`audiobook.my.id`), interactive educational audiobook platform for 5th-grade elementary students (Kelas 5 SD, Kurikulum Merdeka).
- **Visual Language:** Tactile Storybook. Warm paper surfaces, deep legible ink, crisp `2px` outlines, and physical hard-offset shadows that resemble printed activity books and wooden classroom flashcards.
- **Identity Motif:** Tactile storybook card with `2px solid #18222F` border, `0 4px 0 0 #18222F` bottom edge, and physical press state (`active:translate-y-[2px] active:shadow-none`).

## 2. Verified WCAG AA Color Tokens
| Token | Hex | Usage & Paired Foreground | Verified Contrast | Reason (R-31) |
| :--- | :--- | :--- | :--- | :--- |
| `sb-paper` | `#FAF8F3` | Primary canvas background with `#18222F` ink | 15.12:1 (AA/AAA) | Warm off-white paper reduces harsh screen glare for 5th-grade readers. |
| `sb-sand` | `#F3EFE6` | Secondary recessed surfaces with `#18222F` / `#475569` | >= 6.5:1 (AA) | Separates navigation rails, headers, and inactive tabs without heavy drop shadows. |
| `sb-ink` | `#18222F` | Primary headings, body text, and crisp `2px` borders | 15.12:1 on paper | High-legibility charcoal ink anchors the storybook print aesthetic. |
| `sb-slate` | `#475569` | Supporting descriptions and secondary metadata | 7.14:1 on paper | Readable muted tone that preserves clear visual hierarchy under headings. |
| `sb-forest` | `#167A4B` | Primary CTAs and Fakta indicators (`#FFFFFF` text) | 5.36:1 (AA) | Calm forest green communicates completion and verifiable facts without neon glare. |
| `sb-forest-border` | `#1E8E5A` | Progress fill bars, borders, and large bold accents | N/A (non-text >= 3:1) | Matches the platform green accent while keeping `#167A4B` for normal text buttons. |
| `sb-cobalt` | `#2563EB` | Opini indicators, active step markers, and focus rings (`#FFFFFF` text) | 5.17:1 (AA) | Distinct blue contrasts clearly against green so Fakta and Opini never rely on shape alone. |
| `sb-amber` | `#F59E0B` | Gamified rewards, XP, and streaks (`#18222F` text ONLY) | 7.47:1 (AA) | Warm gold signals achievement and streaks with guaranteed dark-ink legibility. |
| `sb-coral` | `#E11D48` | Error alerts and incorrect quiz answers (`#FFFFFF` text) | 4.70:1 (AA) | High-visibility coral communicates gentle correction paired with icon and text. |

Soft badge pairings:
- Forest soft: `#ECFDF5` background + `#065F46` text.
- Cobalt soft: `#EFF6FF` background + `#1E40AF` text.
- Amber soft: `#FEF3C7` background + `#92400E` text.
- Coral soft: `#FFF1F2` background + `#9F1239` text.

## 3. Typography (R-06)
- **Headings (`font-display`):** `Fredoka` (weights `600`, `700`). Rounded, friendly geometry evokes children's storybooks while staying crisp at display sizes.
- **Body & UI (`font-reading`):** `Lexend` (weights `400`, `500`, `600`, `700`). Designed specifically to reduce visual crowding and improve reading fluency for elementary learners.

## 4. Scale, Radii & Elevation (R-11, R-12, R-19)
- **Border Radius Scale:**
  - Cards & book covers: `rounded-2xl` (`16px`).
  - Buttons, inputs & answer choices: `rounded-xl` (`12px`).
  - Status badges & tags: `rounded-lg` (`8px`).
- **Elevation:** Only clickable controls and active module cards carry hard-offset shadows (`0 4px 0 0`); static reading sections stay flat on `#FFFFFF` or `#F3EFE6` so hierarchy remains obvious.
- **Motion (DIAL 2):** State-bound only (button press, card flip reveal, step change, active audio equalizer bars that pause immediately when audio stops). Respects `prefers-reduced-motion: reduce`.
- **Icons (R-04):** Crisp `lucide-react` (`strokeWidth={2.25}`) in React and matching inline SVG icons in Blade. Zero raw emojis or generic AI icons (`Sparkles`, `Wand`, `Bot`, `Orbit`).

