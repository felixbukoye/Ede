import { useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight, BookOpen, Check, ChevronDown, ChevronRight,
  Flame, LockKeyhole, Pause, Play, Sparkles, Volume2,
  X, Zap,
} from 'lucide-react';
import bimpe from './assets/bimpe-avatar.webp';
import { Badge, Button, InputField, ProgressBar, ProgressRing } from './components/ui';
import { cn } from './lib/cn';
import { LessonCompleteView, LessonView, LearningPathView, type LessonResult } from './screens/Learning';
import { PhrasebookView, PhraseDetailView, ReviewView, ToneCoachView } from './screens/Practice';
import { MomentPrepExperience } from './screens/MomentPrep';
import { OpenConversationExperience } from './screens/OpenConversation';
import { ProgressExperience } from './screens/Progress';
import { ProfileAccountExperience, type ProfileLanguage, type ProfileView } from './screens/ProfileAccount';

type Screen = 'signin' | 'home' | 'learningPath' | 'lesson' | 'lessonComplete' | 'tone' | 'phrasebook' | 'phraseDetail' | 'moment' | 'openConversation' | 'progress' | 'achievements' | 'profile' | 'goals' | 'privacy' | 'premium' | 'settings' | 'review';
type Language = 'Yoruba' | 'Igbo' | 'Hausa' | 'Nigerian Pidgin';
type Level = 'Beginner' | 'I know a little';

const languageDetails: Record<Language, { greeting: string; phrase: string; meaning: string; lesson: string; flag: string; native: string }> = {
  Yoruba: { greeting: 'Ẹ káàárọ̀', phrase: 'Ẹ ṣé', meaning: 'Thank you (respectful).', lesson: 'Warm greetings', flag: 'Y', native: 'Yorùbá' },
  Igbo: { greeting: 'Ụtụtụ ọma', phrase: 'Daalụ nke ukwuu', meaning: 'Thank you so much.', lesson: 'Warm greetings', flag: 'I', native: 'Igbo' },
  Hausa: { greeting: 'Ina kwana', phrase: 'Na gode sosai', meaning: 'Thank you so much.', lesson: 'Warm greetings', flag: 'H', native: 'Hausa' },
  'Nigerian Pidgin': { greeting: 'How you dey?', phrase: 'I appreciate you well well', meaning: 'Thank you very much.', lesson: 'Warm greetings', flag: 'P', native: 'Nigerian Pidgin' },
};
const languages: Language[] = ['Yoruba', 'Igbo', 'Hausa', 'Nigerian Pidgin'];

function App() {
  const [screen, setScreen] = useState<Screen>('signin');
  const [lessonTitle, setLessonTitle] = useState('Warm greetings');
  const [lessonProgress, setLessonProgress] = useState(38);
  const [completedLessons, setCompletedLessons] = useState<string[]>(['Saying hello']);
  const [lessonResult, setLessonResult] = useState<LessonResult>({ correct: 4, total: 4 });
  const [savedPhrases, setSavedPhrases] = useState<string[]>([]);
  const [xp, setXp] = useState(1240);
  const [streak, setStreak] = useState(6);
  const [verification, setVerification] = useState(false);
  const [contact, setContact] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [language, setLanguage] = useState<Language>('Yoruba');
  const [level, setLevel] = useState<Level>('Beginner');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draftLanguage, setDraftLanguage] = useState<Language>('Yoruba');
  const [draftLevel, setDraftLevel] = useState<Level>('Beginner');
  const [minutes, setMinutes] = useState(6);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<5 | 10 | 15 | 20>(10);
  const [playing, setPlaying] = useState(false);
  const [followUpResponse, setFollowUpResponse] = useState<'It went well.' | 'It was okay.' | 'It was tough.' | null>(null);
  const [streakFreeze, setStreakFreeze] = useState(false);
  const details = languageDetails[language];
  const greeting = details.greeting;
  const currentLesson = ['Saying hello', 'Warm greetings', 'Say it with respect'].find((title) => !completedLessons.includes(title)) ?? 'Warm greetings';

  const openLesson = (title = currentLesson) => { setLessonTitle(title); setLessonProgress(completedLessons.includes(title) ? 100 : title === 'Warm greetings' ? 38 : 0); setScreen('lesson'); };
  const finishLesson = (result: LessonResult) => { setLessonResult(result); setCompletedLessons((previous) => previous.includes(lessonTitle) ? previous : [...previous, lessonTitle]); setLessonProgress(100); setXp((value) => value + 35); setStreak((value) => value + 1); setMinutes((value) => Math.min(dailyGoalMinutes, value + 1)); setScreen('lessonComplete'); };
  const requestCode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (contact.trim()) setVerification(true);
  };
  const setDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    setOtp((previous) => previous.map((item, i) => i === index ? digit : item));
    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
  };
  const handleOtpKey = (index: number, key: string) => {
    if (key === 'Backspace' && !otp[index] && index > 0) otpRefs.current[index - 1]?.focus();
  };
  const openLanguagePicker = () => {
    setDraftLanguage(language);
    setDraftLevel(level);
    setSheetOpen(true);
  };
  const startLanguage = () => {
    setLanguage(draftLanguage);
    setLevel(draftLevel);
    setSheetOpen(false);
  };
  const playPhrase = () => {
    if (playing) {
      window.speechSynthesis?.cancel();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(details.phrase);
      utterance.lang = language === 'Yoruba' ? 'yo-NG' : language === 'Igbo' ? 'ig-NG' : 'ha-NG';
      utterance.onend = () => setPlaying(false);
      utterance.onerror = () => setPlaying(false);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
    window.setTimeout(() => setPlaying(false), 2300);
  };
  if (screen === 'signin') return <main className="entry-shell">
    <div className="entry-glow entry-glow-one"/><div className="entry-glow entry-glow-two"/>
    <section className="signin-card" aria-label="Sign in to Ede">
      <a className="brand entry-brand" href="#" aria-label="Ede home"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></a>
      <div className="signin-copy"><Badge tone="purple" icon={<Sparkles size={13}/>}>YOUR NEXT CONVERSATION STARTS HERE</Badge><h1>{verification ? 'You’re nearly in.' : 'A little closer to home.'}</h1><p>{verification ? `We sent a six-digit code to ${contact}. Enter it below to continue.` : 'Learn the words that bring you closer to the people you love.'}</p></div>
      <form onSubmit={verification ? (event) => { event.preventDefault(); setScreen('home'); } : requestCode}>
        {!verification ? <><InputField label="Phone number or email" placeholder="e.g. 080 1234 5678 or you@email.com" value={contact} onChange={(event) => setContact(event.target.value)} autoComplete="email" required/><Button type="submit" className="signin-submit">Continue <ArrowRight size={17}/></Button></> : <><div className="otp-label-row"><span className="input-label">6-digit verification code</span><button type="button" className="edit-contact" onClick={() => setVerification(false)}>Edit contact</button></div><div className="otp-grid" role="group" aria-label="Six-digit verification code">{otp.map((digit, index) => <input key={index} ref={(element) => { otpRefs.current[index] = element; }} className="otp-digit" aria-label={`Digit ${index + 1}`} inputMode="numeric" autoComplete={index === 0 ? 'one-time-code' : 'off'} maxLength={1} value={digit} onChange={(event) => setDigit(index, event.target.value)} onKeyDown={(event) => handleOtpKey(index, event.key)} onPaste={(event) => { const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6).split(''); if (digits.length) { event.preventDefault(); setOtp(Array.from({ length: 6 }, (_, i) => digits[i] ?? '')); otpRefs.current[Math.min(digits.length, 5)]?.focus(); } }}/>)}</div><Button type="submit" className="signin-submit">Verify & continue <ArrowRight size={17}/></Button><p className="resend-note">Didn’t get a code? <button type="button" onClick={() => setOtp(['', '', '', '', '', ''])}>Resend code</button></p></>}
      </form>
      <div className="signin-terms"><LockKeyhole size={14}/><span>By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</span></div>
      <div className="signin-bottom"><img src={bimpe} alt="Bimpe"/><span>And Bimpe will be right here when you need her.</span></div>
    </section>
    <div className="entry-footer">Made for every voice, every day <span>·</span> <span className="entry-footer-language">Àṣẹ</span></div>
  </main>;

  if (screen === 'profile' || screen === 'goals' || screen === 'privacy' || screen === 'premium' || screen === 'settings') return <ProfileAccountExperience view={screen as ProfileView} name="Femi Adeyinka" contact={contact} language={details.native as ProfileLanguage} level={level === 'Beginner' ? 'Beginner 1' : level} dailyGoal={dailyGoalMinutes} onDailyGoal={setDailyGoalMinutes} onLanguageChange={(value) => setLanguage(value === 'Yorùbá' ? 'Yoruba' : value)} onNavigate={(next) => setScreen(next)} onExit={() => setScreen('home')} onLogout={() => { setVerification(false); setScreen('signin'); }} />;
  if (screen === 'learningPath') return <LearningPathView completedLessons={completedLessons} xp={xp} streak={streak} onBack={() => setScreen('home')} onLesson={openLesson} onTone={() => setScreen('tone')} />;
  if (screen === 'lesson') return <LessonView title={lessonTitle} progress={lessonProgress} onProgress={setLessonProgress} onBack={() => setScreen('learningPath')} onComplete={finishLesson} languageLabel={details.native} />;
  if (screen === 'lessonComplete') return <LessonCompleteView result={lessonResult} streak={streak} xpEarned={35} onContinue={() => setScreen('learningPath')} onReview={() => setScreen('review')} />;
  if (screen === 'tone') return <ToneCoachView onBack={() => setScreen('learningPath')} onNext={() => setScreen('phrasebook')} />;
  if (screen === 'phrasebook') return <PhrasebookView saved={savedPhrases.includes('ese')} onToggleSaved={() => setSavedPhrases((items) => items.includes('ese') ? items.filter((item) => item !== 'ese') : [...items, 'ese'])} onDetail={() => setScreen('phraseDetail')} onBack={() => setScreen('home')} onAskBimpe={() => setScreen('moment')} />;
  if (screen === 'phraseDetail') return <PhraseDetailView saved={savedPhrases.includes('ese')} onToggleSaved={() => setSavedPhrases((items) => items.includes('ese') ? items.filter((item) => item !== 'ese') : [...items, 'ese'])} onBack={() => setScreen('phrasebook')} onPractice={() => setScreen('tone')} />;
  if (screen === 'review') return <ReviewView onBack={() => setScreen('home')} onPhrasebook={() => setScreen('phrasebook')} />;
  if (screen === 'moment') return <MomentPrepExperience language={details.native} saved={savedPhrases.includes('ese')} onSavePhrase={() => setSavedPhrases((items) => items.includes('ese') ? items : [...items, 'ese'])} onExit={() => setScreen('home')} onLanguageChange={(value) => setLanguage(value === 'Igbo' ? 'Igbo' : value === 'Hausa' ? 'Hausa' : value === 'Nigerian Pidgin' ? 'Nigerian Pidgin' : 'Yoruba')} />;
  if (screen === 'openConversation') return <OpenConversationExperience language={details.native} level={level === 'Beginner' ? 'Beginner 1' : level} saved={savedPhrases.includes('ese')} onSavePhrase={() => setSavedPhrases((items) => items.includes('ese') ? items : [...items, 'ese'])} onReviewNow={() => setScreen('review')} onExit={() => setScreen('home')} />;
  if (screen === 'progress' || screen === 'achievements') return <ProgressExperience initialView={screen} level={level === 'Beginner' ? 'Beginner 1' : level} streak={streak} followUp={followUpResponse} onFollowUp={setFollowUpResponse} streakFreeze={streakFreeze} onStreakFreeze={setStreakFreeze} onExit={() => setScreen('home')} />;

  return <main className="app-canvas"><div className="app-frame home-frame">
    <header className="home-header"><div className="home-brand-line"><a className="brand home-brand" href="#home"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></a><div className="home-header-badges"><button className="home-streak" onClick={() => setScreen('achievements')} aria-label={`${streak} day streak, view achievements`}><Flame size={17} fill="currentColor"/><strong>{streak}</strong><small>days</small></button><span className="home-xp"><Zap size={14} fill="currentColor"/><strong>{xp.toLocaleString()}</strong><small>XP</small></span><button className="home-avatar" onClick={() => setScreen('profile')} aria-label="Open Femi Adeyinka profile">F</button></div></div>
      <div className="home-greeting"><div><span className="greeting-native" lang={language === 'Yoruba' ? 'yo' : undefined}>{greeting} <span className="greeting-wave">✦</span></span><h1>Femi Adeyinka</h1><span className="learner-level">{details.native} <i/> {level === 'Beginner' ? 'Beginner 1' : 'I know a little'}</span></div><button className="home-language-selector" onClick={openLanguagePicker} aria-haspopup="dialog"><span className="language-avatar">{details.flag}</span><span><small>LEARNING</small><strong>{details.native}</strong></span><ChevronDown size={16}/></button></div>
    </header>

    <section className="goal-card home-section" aria-labelledby="goal-heading"><div className="goal-copy"><span className="home-eyebrow">A LITTLE EVERY DAY</span><h2 id="goal-heading">Your daily goal</h2><p>You’re building a lovely habit.</p><button className="minute-update" onClick={() => setMinutes((value) => Math.min(dailyGoalMinutes, value + 1))} disabled={minutes >= dailyGoalMinutes} aria-label="Add one minute to today's goal"><span>+</span> Log a minute</button></div><div className="goal-progress"><ProgressRing value={Math.round(minutes / dailyGoalMinutes * 100)} label={`of ${dailyGoalMinutes} min`}/><span className="goal-minutes"><strong>{minutes}</strong><i>/</i>{dailyGoalMinutes} min</span></div><div className="goal-spark goal-spark-one">✦</div><div className="goal-spark goal-spark-two">✳</div></section>

    <section className="home-section continue-section"><div className="home-section-heading"><div><span className="home-eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>Continue learning</h2></div><button className="path-shortcut" onClick={() => setScreen('learningPath')}>Learning path <ChevronRight size={13}/></button></div><article className="continue-card"><div className="continue-illustration"><span className="book-emoji">👋🏾</span><span className="illustration-orbit orbit-one"/><span className="illustration-orbit orbit-two"/><span className="illustration-star">✦</span></div><div className="continue-info"><Badge tone="blue" icon={<BookOpen size={12}/>}>{details.native} · {level === 'Beginner' ? 'BEGINNER 1' : 'PRACTICE'}</Badge><h3>{currentLesson}</h3><p>Greetings that make someone feel at home.</p><div className="lesson-progress-line"><ProgressBar value={lessonProgress} color="blue"/><span>{lessonProgress}%</span></div><Button onClick={() => openLesson(currentLesson)}>Continue <ChevronRight size={16}/></Button></div></article></section>

    <section className="bimpe-moment home-section"><div className="moment-copy"><span className="moment-kicker"><Sparkles size={13}/> A MOMENT WITH BIMPE</span><h2>Got a moment<br/>coming up?</h2><p>Let’s help you prepare.</p><Button className="moment-cta" onClick={() => setScreen('moment')}>Prepare a moment <ArrowRight size={16}/></Button><button className="open-chat-home-link" onClick={() => setScreen('openConversation')}>Or have a little chat with Bimpe <ChevronRight size={13}/></button></div><div className="moment-art"><div className="moment-halo"/><img src={bimpe} alt="Bimpe, your warm and encouraging practice partner"/><span className="moment-chat-bubble">You’ve got this! <HeartGlyph/></span><span className="moment-confetti confetti-a">✦</span><span className="moment-confetti confetti-b">✳</span></div></section>

    <div className="home-two-up home-section"><section className="phrase-day"><div className="mini-section-heading"><span className="phrase-day-icon"><Volume2 size={15}/></span><div><span className="home-eyebrow">A LITTLE SOMETHING TO SAY</span><h2>Phrase of the day</h2></div></div><div className="phrase-day-content"><span className="phrase-day-language">{details.native.toUpperCase()} <i/> TODAY’S PHRASE</span><div className="phrase-day-word" lang={language === 'Yoruba' ? 'yo' : undefined}>{details.phrase}</div><p>{details.meaning}</p><button className={cn('phrase-play', playing && 'phrase-is-playing')} aria-label={playing ? 'Stop phrase audio' : `Play ${details.phrase}`} onClick={playPhrase}>{playing ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}<span className="phrase-wave" aria-hidden="true">{[9,15,11,19,12,17,8,15,11,19,12,16].map((height, index) => <i key={index} style={{ height: `${height}px`, animationDelay: `${index * 45}ms` }}/>)}</span><small>{playing ? 'Playing' : 'Listen'}</small></button></div></section>
      <button className="review-card" onClick={() => setScreen('review')}><span className="review-deco review-deco-one">✳</span><span className="review-deco review-deco-two">✦</span><div className="review-top"><span className="review-icon"><BookOpen size={17}/></span><ArrowRight size={17} className="review-arrow"/></div><span className="home-eyebrow">A QUICK REFRESH</span><h2>Review</h2><p><strong>12</strong> words are ready when you are.</p><span className="review-shortcut">Review phrases <ChevronRight size={14}/></span></button>
    </div>

    <footer className="home-footer"><span className="footer-bimpe-dot"><img src={bimpe} alt=""/></span><span>You’re showing up, Femi. That’s what counts.</span><button className="home-phrasebook-link" onClick={() => setScreen('phrasebook')}>Phrasebook <ChevronRight size={13}/></button><button className="home-phrasebook-link" onClick={() => setScreen('progress')}>Progress <ChevronRight size={13}/></button><span className="footer-heart">♥</span></footer>
  </div>

  {sheetOpen && <div className="sheet-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSheetOpen(false); }}><section className="language-sheet" role="dialog" aria-modal="true" aria-labelledby="language-sheet-title"><div className="sheet-handle"/><div className="sheet-header"><div><span className="home-eyebrow">YOUR NEXT CHAPTER</span><h2 id="language-sheet-title">Choose your language</h2><p>You can change this whenever you like.</p></div><button className="sheet-close" onClick={() => setSheetOpen(false)} aria-label="Close language picker"><X size={19}/></button></div><div className="language-options" role="radiogroup" aria-label="Choose a language">{languages.map((option) => <button key={option} className={cn('language-option', draftLanguage === option && 'language-option-selected')} role="radio" aria-checked={draftLanguage === option} onClick={() => setDraftLanguage(option)}><span className={`option-mark option-${languageDetails[option].flag.toLowerCase()}`}>{languageDetails[option].flag}</span><span className="option-label"><strong>{option}</strong><small>{languageDetails[option].native}</small></span><span className="option-check">{draftLanguage === option && <Check size={15}/>}</span></button>)}</div><div className="level-picker"><span className="home-eyebrow">WHERE ARE YOU STARTING FROM?</span><div className="level-options">{(['Beginner', 'I know a little'] as Level[]).map((option) => <button key={option} className={cn('level-option', draftLevel === option && 'level-option-selected')} onClick={() => setDraftLevel(option)}>{option}{draftLevel === option && <Check size={14}/>}</button>)}</div></div><Button className="start-language" onClick={startLanguage}>Start learning <ArrowRight size={17}/></Button><p className="sheet-note">A new language, at your own pace. 💜</p></section></div>}
  </main>;
}

function HeartGlyph() { return <span aria-hidden="true">♡</span>; }

export default App;
