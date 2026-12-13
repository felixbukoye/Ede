# Ede design system

Ede's shared mobile-first design foundations live in `src/styles/tokens.css`, `src/styles/global.css`, and `src/components/ui.tsx`. New screens should build on these rather than introduce one-off palettes, spacing, or interaction patterns.

## Foundations

- **Colour and type:** use the `--ede-*` CSS variables. Nunito is for headings, Inter for interface copy, and Noto Sans for Yoruba, Igbo, and Hausa phrases. Latin Extended font files are loaded from `src/main.tsx` for tone marks and diacritics.
- **Layout:** use the 8px spacing scale, 20px page gutters, 16px card padding, 24px section gaps, and the shared card, button, and input radii.
- **Mobile:** the app shell supports safe-area insets and reserves space for the fixed five-item navigation. The main interface is tuned for a 390 × 844px viewport and scales to wider layouts.
- **Motion:** use Framer Motion for restrained press, route, and sheet transitions. CSS handles progress and audio waveform motion. All motion respects `prefers-reduced-motion`.

## Shared components

`src/components/ui.tsx` exports the common interface primitives: `Button`, `InputField`, `LanguageChip`, `ProgressBar`, `ProgressRing`, `StreakBadge`, `XpBadge`, `LessonCard`, `PhraseCard`, `AudioButton`, `RecordingButton`, `HoldToSpeakButton`, `ToneContour`, `Flashcard`, `ChatBubble`, `MissionCard`, `Checklist`, `PersonaCard`, `AchievementBadge`, `CheatCard`, `Toast`, `BottomSheet`, and `SkeletonLoader`.

`AppNavigationShell` adds the persistent **Home · Learn · Bimpe · Phrasebook · Profile** navigation and a subtle screen transition. The Bimpe action is the raised circular centre control. Use it for authenticated top-level screens; keep it off sign-in and focused lesson/detail flows.

```tsx
import { Button, PhraseCard, ToneContour } from './components/ui';

<PhraseCard phrase="Ẹ ṣé" translation="Thank you (respectful)." />
<ToneContour label="Yorùbá tone contour" />
<Button variant="secondary">Review phrase</Button>
```

## Interaction and accessibility

- Use semantic buttons and labels, visible keyboard focus, and a minimum 44px target for primary controls.
- Give progress indicators accessible values and keep language phrases in the appropriate `lang` attribute.
- Microphone practice in the demo is simulated; do not imply recording, transcription, or analysis unless those capabilities are actually implemented.
- Prefer short transitions and preserve a usable static state when reduced motion is enabled.
- Keep content status explicit: reviewed material, device-generated voice previews, and demo/sample data must not be presented as native recordings or live learner analytics.
