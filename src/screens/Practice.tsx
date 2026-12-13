import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft, ArrowRight, Bookmark, BookOpen, Check, ChevronRight, CircleHelp,
  LockKeyhole, Mic2, Pause, Play, RotateCcw, Search, Sparkles,
  Volume2, X,
} from 'lucide-react';
import { Badge, Button, InputField, ProgressBar } from '../components/ui';
import bimpe from '../assets/bimpe-avatar.webp';
import { cn } from '../lib/cn';

export const REVIEWED_PHRASE = {
  id: 'ese',
  phrase: 'Ẹ ṣé',
  meaning: 'Thank you (respectful).',
  category: 'All',
  language: 'Yorùbá',
  reviewDue: true,
  mastery: 'Learning',
};

type PhraseAudioProps = { compact?: boolean; slow?: boolean; onSlow?: () => void };
export function PhraseAudio({ compact = false, slow, onSlow }: PhraseAudioProps) {
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);
  const play = () => {
    if (playing) { window.speechSynthesis?.cancel(); setPlaying(false); return; }
    setPlaying(true);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(REVIEWED_PHRASE.phrase);
      utterance.lang = 'yo-NG'; utterance.rate = slow ? .65 : .9;
      utterance.onend = () => setPlaying(false); utterance.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(utterance);
    }
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPlaying(false), 2200);
  };
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  return <div className={cn('phrase-audio-wrap', compact && 'phrase-audio-compact')} onClick={(event) => event.stopPropagation()}>
    <button className={cn('phrase-audio-button', playing && 'phrase-audio-playing')} aria-label={playing ? 'Stop audio preview' : 'Play device voice preview'} onClick={play}>{playing ? <Pause size={compact ? 14 : 17} fill="currentColor"/> : <Play size={compact ? 14 : 16} fill="currentColor"/>}<span className="audio-wave-bars" aria-hidden="true">{[9,15,11,19,12,17,8,15].map((height, i) => <i key={i} style={{ height, animationDelay: `${i * 45}ms` }}/>)}</span>{!compact && <small>{playing ? 'Playing' : 'Listen'}</small>}</button>
    {onSlow && <button className={cn('phrase-slow-button', slow && 'phrase-slow-active')} onClick={onSlow} aria-pressed={slow}>{slow ? 'Slow · on' : 'Slow audio'}</button>}
  </div>;
}

function ToneContour({ learner = false }: { learner?: boolean }) {
  return <div className="tone-graph-wrap"><svg className="tone-graph" viewBox="0 0 360 116" role="img" aria-label={learner ? 'Estimated learner pitch contour: mid tone on Ẹ, then a gentle rise on ṣé' : 'Reference pitch contour: mid tone on Ẹ, then high tone on ṣé'}>
    <line x1="38" y1="34" x2="326" y2="34" className="tone-guide tone-guide-high"/><line x1="38" y1="68" x2="326" y2="68" className="tone-guide tone-guide-mid"/>
    <text x="5" y="37" className="tone-axis-label">HIGH</text><text x="8" y="71" className="tone-axis-label">MID</text>
    {learner ? <path d="M62 67 C109 67 139 67 177 66 C218 66 256 58 298 52" className="tone-learner-path"/> : <path d="M62 68 C110 68 139 68 177 68 C218 68 254 45 298 29" className="tone-reference-path"/>}
    <circle cx="177" cy={learner ? '66' : '68'} r="4" className={learner ? 'tone-point learner-point' : 'tone-point reference-point'}/><circle cx="298" cy={learner ? '52' : '29'} r="4" className={learner ? 'tone-point learner-point' : 'tone-point reference-point'}/>
    <text x="145" y="100" className="tone-syllable-label">Ẹ <tspan>· MID</tspan></text><text x="268" y="100" className="tone-syllable-label">ṣé <tspan>· {learner ? 'GENTLE RISE' : 'HIGH'}</tspan></text>
  </svg><div className="tone-graph-legend"><span className={cn('tone-legend-line', learner && 'tone-legend-learner')}/><span>{learner ? 'Estimated learner contour' : 'Reference contour'}</span><span className="tone-legend-tone">Tone names are shown alongside the contour.</span></div></div>;
}

export function ToneCoachView({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const [mode, setMode] = useState<'ready' | 'recording' | 'feedback' | 'typing'>('ready');
  const [slow, setSlow] = useState(false);
  const [typed, setTyped] = useState('');
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); window.speechSynthesis?.cancel(); }, []);
  const playReference = () => {
    setPlaying(true);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance('Ẹ ṣé');
      utterance.lang = 'yo-NG'; utterance.rate = slow ? .62 : .9;
      utterance.onend = () => setPlaying(false); utterance.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(utterance);
    }
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPlaying(false), 1800);
  };
  const startPractice = () => {
    setMode('recording');
    timer.current = window.setTimeout(() => setMode('feedback'), 1450);
  };
  const resetPractice = () => { if (timer.current) window.clearTimeout(timer.current); setMode('ready'); setTyped(''); };
  const submitTyped = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (typed.trim()) setMode('feedback'); };
  return <main className="app-canvas coach-canvas"><div className="practice-frame">
    <header className="practice-topbar"><button className="practice-back" onClick={onBack} aria-label="Back"><ArrowLeft size={19}/></button><div className="practice-brand"><span className="brand-mark">è</span><span>Speak with confidence</span></div><span className="practice-step">1 / 1</span></header>
    <section className="coach-content"><div className="coach-heading"><Badge tone="blue" icon={<Volume2 size={12}/>}>TONE & PRONUNCIATION</Badge><h1>Let your words<br/><span>find their melody.</span></h1><p>Listen, notice the shape, and try it gently.</p></div>
      <article className="coach-phrase-card"><span className="coach-phrase-kicker">SAY THIS PHRASE</span><strong lang="yo">Ẹ ṣé</strong><p>Thank you (respectful).</p><div className="phrase-tone-tags"><span><i>Ẹ</i><b>MID TONE</b></span><span><i>ṣé</i><b>HIGH TONE</b></span></div><div className="coach-audio-actions"><button className={cn('coach-audio-button', playing && 'coach-audio-playing')} onClick={playReference} aria-label={playing ? 'Stop audio' : 'Play phrase audio preview'}>{playing ? <Pause size={18} fill="currentColor"/> : <Play size={17} fill="currentColor"/>}<span className="coach-waveform">{[10,16,11,19,13,17,9,15,11].map((height, i) => <i key={i} style={{ height, animationDelay: `${i * 50}ms` }}/>)}</span><span>{playing ? 'Playing preview' : 'Listen to phrase'}</span></button><button className={cn('coach-slow-button', slow && 'coach-slow-active')} onClick={() => setSlow(!slow)} aria-pressed={slow}><RotateCcw size={13}/>{slow ? 'Slow on' : 'Slow audio'}</button></div><small className="device-audio-note">Device voice preview · native sample not supplied</small></article>
      <section className="reference-contour-card"><div className="contour-card-heading"><div><span className="coach-section-label">FOLLOW THE SHAPE</span><h2>Tone contour</h2></div><span className="tone-word-mark">Ẹ <i>→</i> ṣé</span></div><ToneContour/></section>
      {mode === 'recording' ? <section className="coach-recording-state" aria-live="polite"><div className="coach-mic-pulse"><Mic2 size={24}/></div><div><strong>Listening for a moment…</strong><small>Say “Ẹ ṣé” when you’re ready</small></div><div className="coach-live-wave">{[10,19,13,23,15,18,10,22,13].map((h,i)=><i key={i} style={{height:h,animationDelay:`${i*55}ms`}}/>)}</div></section> : mode === 'feedback' ? <section className="coach-feedback"><div className="coach-feedback-top"><span className="feedback-score-icon"><Check size={16}/></span><div><span className="coach-section-label">SIMULATED PRACTICE FEEDBACK</span><h2>Good work. You’re close.</h2></div><strong className="coach-score">82<small>/100</small></strong></div><ToneContour learner/><p className="coach-correction"><Sparkles size={15}/><span><small>ONE LITTLE ADJUSTMENT</small><strong>Let ṣé rise a little.</strong></span></p><div className="coach-feedback-actions"><Button variant="secondary" onClick={resetPractice}><RotateCcw size={14}/> Try again</Button><Button onClick={onNext}>Next <ArrowRight size={15}/></Button></div><p className="simulation-note">Demo feedback only. No speech is analysed or saved.</p></section> : mode === 'typing' ? <form className="coach-typing" onSubmit={submitTyped}><div className="typing-heading"><div><strong>Try a typed practice</strong><small>This demo won’t record or analyse audio.</small></div><button type="button" onClick={() => setMode('ready')} aria-label="Close typing practice"><X size={16}/></button></div><InputField label="Type the phrase you’re practising" placeholder="Ẹ ṣé" value={typed} onChange={(event) => setTyped(event.target.value)} lang="yo"/><div className="typing-actions"><button type="button" className="typing-retry" onClick={() => setMode('ready')}><Mic2 size={14}/> Retry microphone</button><Button type="submit" disabled={!typed.trim()}>Check typed practice <ArrowRight size={14}/></Button></div></form> : <div className="coach-ready"><button className="coach-record-button" onClick={(event) => { if (event.detail === 0) startPractice(); }} onPointerDown={startPractice}><span><Mic2 size={22}/></span><strong>Hold to speak</strong><small>Press and hold for a short demo recording</small></button><div className="coach-demo-note"><CircleHelp size={14}/><span>Practice is simulated. Your voice is not recorded or retained.</span></div><button className="coach-type-link" onClick={() => setMode('typing')}>Microphone unavailable? <u>Type your practice instead</u></button></div>}
    </section>
    <footer className="practice-footer"><span><img src={bimpe} alt=""/>A gentle try is a lovely start.</span><button onClick={onNext}>Skip <ChevronRight size={14}/></button></footer>
  </div></main>;
}

const categories = ['All', 'Greetings', 'Family', 'Market', 'Food', 'Saved'] as const;
type Category = typeof categories[number];

export function PhrasebookView({ saved, onToggleSaved, onDetail, onBack, onAskBimpe }: { saved: boolean; onToggleSaved: () => void; onDetail: () => void; onBack: () => void; onAskBimpe: () => void }) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [askOpen, setAskOpen] = useState(false);
  const canShowPhrase = ['All', 'Saved'].includes(activeCategory) && (activeCategory !== 'Saved' || saved) && `${REVIEWED_PHRASE.phrase} ${REVIEWED_PHRASE.meaning}`.toLowerCase().includes(query.trim().toLowerCase());
  return <main className="app-canvas phrasebook-canvas"><div className="phrasebook-frame"><header className="practice-topbar"><button className="practice-back" onClick={onBack} aria-label="Back home"><ArrowLeft size={19}/></button><div className="practice-brand"><span className="brand-mark">è</span><span>Phrasebook</span></div><button className="phrasebook-ask" onClick={() => setAskOpen(!askOpen)}><Sparkles size={14}/> Ask Bimpe</button></header>
    <section className="phrasebook-intro"><Badge tone="purple" icon={<Bookmark size={12}/>}>YOUR WORDS, CLOSE BY</Badge><h1>A phrase for<br/><span>every moment.</span></h1><p>Keep the words you’re learning close at hand.</p></section>
    <label className="phrase-search"><Search size={17}/><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search phrases or meanings" aria-label="Search phrases or meanings"/>{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={15}/></button>}</label>
    <div className="phrase-filter-row" role="tablist" aria-label="Phrase categories">{categories.map((category) => <button key={category} role="tab" aria-selected={category === activeCategory} className={cn('phrase-filter', category === activeCategory && 'phrase-filter-active')} onClick={() => setActiveCategory(category)}>{category}{category === 'Saved' && saved && <span className="saved-count">1</span>}</button>)}</div>
    {askOpen && <div className="ask-bimpe-note"><img src={bimpe} alt="Bimpe"/><p><strong>Bimpe’s here.</strong><br/>I can help you listen to, save, or practise the reviewed phrases in your phrasebook.</p><button onClick={onAskBimpe} aria-label="Open practice with Bimpe"><ArrowRight size={15}/></button></div>}
    <div className="phrasebook-results-head"><div><span className="practice-eyebrow">{activeCategory === 'All' ? 'REVIEWED SAMPLE PHRASES' : activeCategory.toUpperCase()}</span><h2>{activeCategory === 'Saved' ? 'Saved phrases' : activeCategory === 'All' ? 'All phrases' : activeCategory}</h2></div><span>{canShowPhrase ? '1 phrase' : '0 phrases'}</span></div>
    {canShowPhrase ? <article className="phrase-row"><button className="phrase-row-main" onClick={onDetail}><span className="phrase-row-language">{REVIEWED_PHRASE.language} <i/> THANKS</span><strong lang="yo">{REVIEWED_PHRASE.phrase}</strong><span className="phrase-row-meaning">{REVIEWED_PHRASE.meaning}</span></button><div className="phrase-row-side"><PhraseAudio compact/><button className={cn('phrase-save', saved && 'phrase-save-active')} aria-label={saved ? 'Remove saved phrase' : 'Save phrase'} aria-pressed={saved} onClick={onToggleSaved}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'}/></button><span className="mastery-pill"><i/> {REVIEWED_PHRASE.mastery}</span>{REVIEWED_PHRASE.reviewDue && <span className="due-pill">Review due</span>}</div><button className="phrase-row-open" onClick={onDetail} aria-label={`Open details for ${REVIEWED_PHRASE.phrase}`}><ChevronRight size={17}/></button></article> : <section className="phrase-empty"><span className="empty-bookmark"><Bookmark size={23}/></span><h3>{query ? 'No phrase found.' : activeCategory === 'Saved' ? 'Nothing saved just yet.' : 'No reviewed phrases here yet.'}</h3><p>{query ? 'Try another search, or browse all reviewed phrases.' : activeCategory === 'Saved' ? 'Save a phrase you’d like to keep close, and it’ll show up here.' : 'We’ll add reviewed phrases here as the phrase bank is ready.'}</p>{(query || activeCategory !== 'All') && <button onClick={() => { setQuery(''); setActiveCategory('All'); }}>Browse all phrases <ArrowRight size={14}/></button>}</section>}
    <footer className="phrasebook-footer"><span><img src={bimpe} alt=""/>Only reviewed sample content appears here.</span><span>Yorùbá · Beginner 1</span></footer>
  </div></main>;
}

export function PhraseDetailView({ saved, onToggleSaved, onBack, onPractice }: { saved: boolean; onToggleSaved: () => void; onBack: () => void; onPractice: () => void }) {
  return <main className="app-canvas detail-canvas"><div className="phrase-detail-frame"><header className="practice-topbar"><button className="practice-back" onClick={onBack} aria-label="Back to phrasebook"><ArrowLeft size={19}/></button><div className="practice-brand"><span className="brand-mark">è</span><span>Phrase detail</span></div><button className={cn('detail-save-top', saved && 'is-saved')} onClick={onToggleSaved} aria-pressed={saved} aria-label={saved ? 'Unsave phrase' : 'Save phrase'}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'}/></button></header>
    <section className="detail-hero"><Badge tone="blue">YORÙBÁ · THANKS</Badge><strong lang="yo">Ẹ ṣé</strong><p>Thank you (respectful).</p><PhraseAudio/><small className="device-audio-note">Device voice preview · native sample not supplied</small><div className="detail-tone-labels"><span><b>Ẹ</b> Mid tone</span><span><b>ṣé</b> High tone</span></div></section>
    <section className="detail-breakdown"><div className="detail-section-heading"><div><span className="practice-eyebrow">SAY IT IN PARTS</span><h2>Tone, syllable by syllable</h2></div><span className="tone-word-mark">Ẹ <i>→</i> ṣé</span></div><ToneContour/><div className="syllable-breakdown"><div><strong lang="yo">Ẹ</strong><span>Mid tone</span><i className="tone-flat-mini"/></div><div><strong lang="yo">ṣé</strong><span>High tone</span><i className="tone-rise-mini"/></div></div></section>
    <section className="detail-note-grid"><article><span className="detail-note-icon"><BookOpen size={15}/></span><div><strong>Literal translation</strong><p>Not included in the reviewed sample.</p></div></article><article><span className="detail-note-icon etiquette-note"><Sparkles size={15}/></span><div><strong>Example & etiquette</strong><p>No reviewed example sentence or etiquette note supplied.</p></div></article><article><span className="detail-note-icon region-note"><CircleHelp size={15}/></span><div><strong>Regional variation</strong><p>No regional variation supplied for this sample.</p></div></article></section>
    <div className="detail-integrity-note">This phrase uses only the reviewed sample wording. More detail will appear when verified source content is available.</div>
    <footer className="detail-actions"><Button variant="secondary" onClick={onToggleSaved}><Bookmark size={15} fill={saved ? 'currentColor' : 'none'}/>{saved ? 'Saved' : 'Save phrase'}</Button><Button onClick={onPractice}><Mic2 size={16}/> Practise <ArrowRight size={15}/></Button></footer>
  </div></main>;
}

export function ReviewView({ onBack, onPhrasebook }: { onBack: () => void; onPhrasebook: () => void }) {
  const [face, setFace] = useState<'front' | 'back'>('front');
  const [complete, setComplete] = useState(false);
  const [rating, setRating] = useState('');
  if (complete) return <main className="app-canvas review-canvas"><div className="review-frame"><header className="practice-topbar"><button className="practice-back" onClick={onBack} aria-label="Back"><ArrowLeft size={19}/></button><div className="practice-brand"><span className="brand-mark">è</span><span>Review</span></div></header><section className="review-complete"><div className="review-complete-icon"><Check size={27}/></div><Badge tone="green">REVIEW COMPLETE</Badge><h1>One phrase<br/>better remembered.</h1><p>You reviewed the available sample phrase. Every little recall helps.</p><div className="review-done-stat"><Check size={15}/> 1 phrase reviewed</div><Button onClick={onPhrasebook}>Back to phrasebook <ArrowRight size={15}/></Button><button className="review-home-link" onClick={onBack}>Back home</button></section></div></main>;
  return <main className="app-canvas review-canvas"><div className="review-frame"><header className="practice-topbar"><button className="practice-back" onClick={onBack} aria-label="Back home"><ArrowLeft size={19}/></button><div className="practice-brand"><span className="brand-mark">è</span><span>Review words</span></div><button className="review-help" aria-label="Review help"><CircleHelp size={17}/></button></header>
    <section className="review-intro"><Badge tone="peach" icon={<RotateCcw size={12}/>}>A LITTLE RECALL</Badge><h1>Let’s bring it<br/><span>back to mind.</span></h1><p>Take your time. There’s no test here.</p><div className="review-progress-label"><span>Card 1 of 1 <i/> {rating ? `${rating} last time` : 'Sample deck'}</span><span>1 phrase</span></div><ProgressBar value={0}/></section>
    <div className="flashcard-stage" onClick={() => setFace(face === 'front' ? 'back' : 'front')} role="button" tabIndex={0} aria-label={face === 'front' ? 'Reveal phrase meaning' : 'Show phrase front again'} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setFace(face === 'front' ? 'back' : 'front'); } }}><div className={cn('review-flashcard', face === 'back' && 'flashcard-back')}><div className="flashcard-face flashcard-face-front"><span className="flashcard-top-label">YORÙBÁ · SAY IT OUT LOUD</span><strong lang="yo">Ẹ ṣé</strong><span className="flashcard-flip-hint">Tap to reveal <RotateCcw size={13}/></span></div><div className="flashcard-face flashcard-face-back"><span className="flashcard-top-label">MEANING</span><strong>Thank you<br/>(respectful).</strong><p>The reviewed sample marks this as a respectful thank-you.</p><span className="flashcard-flip-hint">Tap to see phrase <RotateCcw size={13}/></span></div></div></div>{face === 'front' && <div className="review-audio-control"><PhraseAudio compact/></div>}
    <section className="review-ratings"><span>How did that feel?</span><div>{[['Again','Again'],['Hard','Hard'],['Good','Good'],['Easy','Easy']].map(([key,label]) => <button key={key} className={cn('review-rating', `rating-${key.toLowerCase()}`)} onClick={() => { setRating(label); setComplete(true); }}><strong>{label}</strong><small>{key === 'Again' ? 'Not yet' : key === 'Hard' ? 'A little tricky' : key === 'Good' ? 'Got it' : 'Easy recall'}</small></button>)}</div></section>
    <p className="review-privacy"><LockKeyholeIcon/>This review is private to this demo. No voice is stored.</p>
  </div></main>;
}

function LockKeyholeIcon() { return <span className="review-lock-mark"><LockKeyhole size={12}/></span>; }
