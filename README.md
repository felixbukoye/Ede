# Ede Design System

A responsive, interactive reference gallery and reusable component foundation for **Ede**, an AI-powered Nigerian language learning app. The design is built around learning, speaking, and connecting—with Bimpe as a warm, encouraging practice companion.

## Run locally

```bash
npm install
npm run dev
```

Open the local Vite URL printed in the terminal. Create a production build with `npm run build` and preview it using `npm run preview`.

## Entry and Home experience

The app opens on the single-screen sign-in flow. Enter a phone number or email to reveal the six-digit verification state on the same screen; enter any code to continue in this mock experience. Home uses the requested Femi Adeyinka sample data. The language selector opens the picker sheet, and the lesson, Bimpe moment, and review shortcuts each open their corresponding destination view. The daily goal, streak, phrase audio state, and picker choices are interactive.

## Learning experience

After signing in, Home links into a five-unit Learning Path (Greetings, Family, Food and market, Numbers and money, Visiting) and offers a direct Continue shortcut to the current lesson. The path models complete, current, and locked lesson nodes, with a short locked-state explanation. Practise Tone opens a dedicated tone-practice view.

The lesson is a four-step mock exercise flow: Listen and pick, Match pairs, Build the phrase, and Say it. It includes answer feedback, a translation toggle, slow-audio control, browser speech synthesis when available, and a simulated microphone interaction. Completion updates XP, streak, daily minutes, and path progress in shared app state; Review words opens the review destination.

## Practice and Phrasebook

The tone coach follows the supplied `Ẹ ṣé` sample (meaning and mid/high syllable tones), draws reference and simulated contours as SVG, and returns the specified mock score/correction after a short simulated hold-to-speak. The demo does not request microphone access, analyse voice, or retain audio; a typing fallback and retry affordance are included. Audio uses the browser’s device speech preview where available, not a supplied native Yorùbá recording.

No PRD phrase bank was present in the repository. To honor the no-invention content requirement, the phrasebook and review deck use only the exact `Ẹ ṣé` example supplied in the request. Other category filters show a clear empty state. Phrase detail explicitly marks literal translation, example, etiquette, and regional variation as unavailable until reviewed source content is added.

## Moment Prep

The signature preparation flow links Bimpe Home → Chat → Mission Plan → six phrase cards → a five-turn rehearsal → Feedback → exportable/shareable portrait cheat card. It includes quick answers, the short phrase/etiquette/rehearsal preparation animation, checklist and reminder state, swipeable cards, simulated hold-to-speak with a typing fallback, inline hints, the sample estimate and feedback, and Phrasebook saving.

The repository still does not contain the referenced PRD phrase bank or five-turn rehearsal script. Moment Prep therefore uses only the exact reviewed `Ẹ ṣé` example already supplied; unavailable phrase/script slots are labelled instead of filled with invented Yoruba. The rehearsal is a scripted interaction shell with English scene cues, and its speaking score is a demo estimate only. Native audio assets are also absent, so audio controls use a clearly labelled device voice preview where available. Cheat-card export and sharing are implemented without recording or retaining learner audio.

## Open Conversation

Open Conversation is available from the Bimpe Home card. It includes Bimpe, selected language and learner level, tappable translated-message affordances, text and simulated microphone input, English hints, conversation starters, a typing indicator, and an end-of-chat New Words view with Phrasebook and S10 review actions.

The reviewed phrase/script bank is still missing. This demo therefore introduces only the available reviewed Yorùbá sample (`Ẹ ṣé` / “Thank you (respectful).”) and clearly labels English scripted demo messages and pending phrase/translation content for other languages. The simulated microphone does not recognize, record, or retain speech.

## Progress and Achievements

Progress and Achievements are available from Home’s Progress shortcut and streak badge. The dashboards show the requested sample totals (6-day streak, 38 minutes this week, 87 words learned, pronunciation estimate rising from 71 to 82, and Beginner 1 fluency estimate), an interactive activity calendar, animated weekly bars, a pronunciation line, missions, and the Saturday follow-up. Follow-up choice and streak-freeze state are kept in shared mock app state. Badge cards, requirements, milestone celebrations, and the freeze toggle are interactive; no rankings are used.

All analytics are explicitly demo/sample estimates rather than measured voice-analysis data.

## Profile and Account Management

The profile avatar opens S22, with language selection, daily goal, and links to Goals & reminders (S23), Bimpe & privacy (S24), Premium (S25), and Settings (S26). Goal duration, reminder time and weekdays, mission reminders, privacy preferences, mock plan selection, notifications, sound effects, and audio speed have interactive selected states. Clear-history and logout actions use confirmation dialogs; the Premium trial CTA displays a no-payment demo confirmation. Account preferences are kept in component state while navigating the profile subsections.

## What’s included

- **Foundations:** brand palette and semantic colours, Nunito / Inter / Noto Sans typography, 8px spacing scale, radii, and shadows.
- **Reusable primitives:** buttons, icon buttons, inputs, language chips, badges, progress bar and ring, tone-mark-aware phrase cards, audio controls, recording interactions, lessons, flashcards, chat, missions, checklists, persona and cheat cards, toasts, skeletons, and bottom navigation.
- **Entry and Home:** single-screen verification flow, learner dashboard, phrase playback, goal progress, streak interaction, and language picker.
- **Learning:** five-unit path, locked/current/completed lesson nodes, four exercise formats, tone practice, and lesson completion with mock shared stats.
- **Responsive layout:** mobile-first screens with safe-area-aware spacing and adaptive desktop widths.

## Design tokens

Tokens live in `src/styles/tokens.css`. Components and layouts consume these CSS custom properties rather than duplicating brand values. Shared, typed React components live in `src/components/ui.tsx`; the gallery is composed in `src/App.tsx` and styled in `src/styles/global.css`.

Nigerian language phrases use the Noto Sans stack and preserve their diacritics. The sample Yoruba pronunciation control uses the browser’s speech synthesis when available; availability of a Yorùbá voice depends on the device/browser.
