# DESIGN.md: Petualangan Bahasa (Canva Mint Storybook)

Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

## 1. Visual Identity & Direction
- **Product:** Petualangan Bahasa (`audiobook.my.id`), interactive elementary audiobook learning platform (Kelas 5 SD) without student login friction.
- **Visual Language:** Clean Canva-style pastel mint canvas (`#EBF7F3`) framing crisp white content sheets (`#FFFFFF`, `rounded-3xl`, border `#D9ECE6`) with colorful semantic action pills.
- **Identity Motif:** Centered white storybook card with soft pastel sub-cards, rounded bold headings (`Fredoka`), and tactile bottom-border press states on buttons.

## 2. Verified WCAG AA Color Tokens
| Token | Hex | Usage & Paired Foreground | Reason (R-31) |
| :--- | :--- | :--- | :--- |
| `canva-canvas` | `#EBF7F3` | Main soft mint page background with `#1E293B` text (13.33:1) | Gentle pastel canvas keeps young readers focused without stark white glare. |
| `canva-surface` | `#FFFFFF` | Main rounded-3xl learning card with `#1E293B` text (14.63:1) | Crisp card frames each page cleanly above the mint background. |
| `canva-border` | `#D9ECE6` | Card outline and bottom depth shadow | Matches the Canva mint border language softly. |
| `canva-green` | `#288453` | Primary `Mulai Belajar` / `LANJUTKAN` buttons (`#FFFFFF` text, 4.65:1) | Meets WCAG AA normal-text contrast while preserving fresh Canva green tone. |
| `canva-greenBright` | `#3AA76D` | Large accent bars, icons, and progress fills | Energetic green highlight for completion and progress tracks. |
| `canva-blue` | `#1C64C2` | Active nav pill & `FAKTA` button (`#FFFFFF` text) | Vivid sky-cobalt blue meeting AA contrast across all text sizes. |
| `canva-blueBright` | `#2277E0` | Secondary borders and focus highlights | Matches Canva pill tab accent. |
| `canva-yellow` | `#F4BE37` | `AUDIO PEMBUKA` / `AUDIO MATERI` & `Musik ON` (`#1E293B` text ONLY, 8.55:1) | Warm golden audio buttons stay legible with deep slate ink. |
| `canva-coral` | `#D93838` | `OPINI` quiz option & gentle error alert (`#FFFFFF` text, 4.59:1) | Clear contrast against blue options while passing WCAG AA. |
| Pastel cards | `#ECF9F2`, `#EEF6FF`, `#FFF8E6`, `#FFF1EB` | Numbered Tujuan cards, callouts, and interactive cards (`#1E293B` text) | Scannable pastel separation for 5th-grade readers. |

## 3. Typography & Icons
- **Display (`font-display`):** `Fredoka` (`600`, `700`) for approachable elementary headings.
- **Body (`font-sans`):** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) for clean reading legibility.
- **Icons:** Uniform `lucide-react` SVG icons (`strokeWidth={2.25}`).
