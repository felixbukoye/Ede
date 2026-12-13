import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Bookmark, BookOpen, Check, ChevronRight, CircleHelp,
  LockKeyhole, MessageCircle, Mic2, Pause, Play, RotateCcw, Search,
  Volume2, X,
} from 'lucide-react';
import { Badge, Button, ProgressBar } from '../components/ui';
import bimpe from '../assets/bimpe-avatar.webp';
import { cn } from '../lib/cn';

export const REVIEWED_PHRASE = {
  id: 'ese',
  phrase: 'Ẹ ṣé',
  meaning: 'Thank you (respectful).',
  category: 'Thanks',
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

export function ToneCoachView({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  return <main className="app-canvas coach-canvas"><div className="practice-frame">
    <header className="practice-topbar"><button className="practice-back" onClick={onBack} aria-label="Back"><ArrowLeft size={19}/></button><div className="practice-brand"><span className="brand-mark">è</span><span>Tone practice</span></div></header>
    <section className="coach-content lesson-content-pending"><span><Volume2 size={22}/></span><Badge tone="blue">YORÙBÁ</Badge><h1>Pronunciation guide pending</h1><p>The reviewed phrase is in your Phrasebook. We need an approved tone guide and native audio before adding pronunciation practice.</p><Button onClick={onNext}>Go to Phrasebook <ArrowRight size={15}/></Button></section>
  </div></main>;
}

const categories = ['All', 'Thanks', 'Greetings', 'Family', 'Market', 'Food', 'Saved'] as const;
type Category = typeof categories[number];

export function PhrasebookView({ saved, onToggleSaved, onDetail, onBack, onAskBimpe }: { saved: boolean; onToggleSaved: () => void; onDetail: () => void; onBack: () => void; onAskBimpe: () => void }) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [askOpen, setAskOpen] = useState(false);
  const normalizedQuery = query.trim().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const searchablePhrase = `${REVIEWED_PHRASE.phrase} ${REVIEWED_PHRASE.meaning} ${REVIEWED_PHRASE.language} Yoruba thanks`;
  const canShowPhrase = (activeCategory === 'All' || activeCategory === REVIEWED_PHRASE.category || (activeCategory === 'Saved' && saved)) && searchablePhrase.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().includes(normalizedQuery);
  return <main className="app-canvas phrasebook-canvas"><div className="phrasebook-frame"><header className="practice-topbar"><button className="practice-back" onClick={onBack} aria-label="Back home"><ArrowLeft size={19}/></button><div className="practice-brand"><span className="brand-mark">è</span><span>Phrasebook</span></div><button className="phrasebook-ask" onClick={() => setAskOpen(!askOpen)}><MessageCircle size={14}/> Ask Bimpe</button></header>
    <section className="phrasebook-intro"><Badge tone="purple" icon={<Bookmark size={12}/>}>YOUR PHRASEBOOK</Badge><h1>Words worth<br/><span>keeping close.</span></h1><p>Your reviewed phrases, together in one place.</p></section>
    <section className="phrasebook-summary" aria-label="Phrasebook summary"><div><span className="phrasebook-summary-icon"><BookOpen size={16}/></span><span><strong>1</strong><small>reviewed phrase</small></span></div><i/><div><span className="phrasebook-summary-icon saved-summary-icon"><Bookmark size={15}/></span><span><strong>{saved ? '1' : '0'}</strong><small>saved</small></span></div><span className="phrasebook-language-tag">YORÙBÁ</span></section>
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
    <section className="detail-hero"><Badge tone="blue">YORÙBÁ · REVIEWED SAMPLE</Badge><strong lang="yo">Ẹ ṣé</strong><p>Thank you (respectful).</p><PhraseAudio/><small className="device-audio-note">Device voice preview · no native audio supplied</small></section>
    <section className="detail-breakdown"><div className="detail-section-heading"><div><span className="practice-eyebrow">PRONUNCIATION</span><h2>Reviewed guide pending</h2></div></div><p className="review-help-note">We’ll add pronunciation details when an approved guide is available.</p></section>
    <section className="detail-note-grid"><article><span className="detail-note-icon"><BookOpen size={15}/></span><div><strong>Additional meaning</strong><p>Not included in the reviewed sample.</p></div></article><article><span className="detail-note-icon etiquette-note"><CircleHelp size={15}/></span><div><strong>Example & etiquette</strong><p>No reviewed example sentence or etiquette note supplied.</p></div></article><article><span className="detail-note-icon region-note"><CircleHelp size={15}/></span><div><strong>Regional variation</strong><p>No regional variation supplied for this sample.</p></div></article></section>
    <div className="detail-integrity-note">This phrase uses only the reviewed sample wording. More detail will appear when verified source content is available.</div>
    <footer className="detail-actions"><Button variant="secondary" onClick={onToggleSaved}><Bookmark size={15} fill={saved ? 'currentColor' : 'none'}/>{saved ? 'Saved' : 'Save phrase'}</Button><Button onClick={onPractice}><Mic2 size={16}/> Practise <ArrowRight size={15}/></Button></footer>
  </div></main>;
}

export function ReviewView({ onBack, onPhrasebook }: { onBack: () => void; onPhrasebook: () => void }) {
  const [face, setFace] = useState<'front' | 'back'>('front');
  const [complete, setComplete] = useState(false);
  const [rating, setRating] = useState('');
  if (complete) return <main className="app-canvas review-canvas"><div className="review-frame"><header className="practice-topbar"><button className="practice-back" onClick={onBack} aria-label="Back"><ArrowLeft size={19}/></button><div className="practice-brand"><span className="brand-mark">è</span><span>Review</span></div></header><section className="review-complete"><div className="review-complete-icon"><Check size={27}/></div><Badge tone="green">REVIEW COMPLETE</Badge><h1>Review complete.</h1><p>You reviewed the available sample phrase.</p><div className="review-done-stat"><Check size={15}/> 1 phrase reviewed</div><Button onClick={onPhrasebook}>Back to phrasebook <ArrowRight size={15}/></Button><button className="review-home-link" onClick={onBack}>Back home</button></section></div></main>;
  return <main className="app-canvas review-canvas"><div className="review-frame"><header className="practice-topbar"><button className="practice-back" onClick={onBack} aria-label="Back home"><ArrowLeft size={19}/></button><div className="practice-brand"><span className="brand-mark">è</span><span>Review words</span></div><button className="review-help" aria-label="Review help"><CircleHelp size={17}/></button></header>
    <section className="review-intro"><Badge tone="peach" icon={<RotateCcw size={12}/>}>A LITTLE RECALL</Badge><h1>Let’s bring it<br/><span>back to mind.</span></h1><p>Take your time. There’s no test here.</p><div className="review-progress-label"><span>Card 1 of 1 <i/> {rating ? `${rating} last time` : 'Sample deck'}</span><span>1 phrase</span></div><ProgressBar value={0}/></section>
    <div className="flashcard-stage" onClick={() => setFace(face === 'front' ? 'back' : 'front')} role="button" tabIndex={0} aria-label={face === 'front' ? 'Reveal phrase meaning' : 'Show phrase front again'} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setFace(face === 'front' ? 'back' : 'front'); } }}><div className={cn('review-flashcard', face === 'back' && 'flashcard-back')}><div className="flashcard-face flashcard-face-front"><span className="flashcard-top-label">YORÙBÁ · REVIEWED SAMPLE</span><strong lang="yo">Ẹ ṣé</strong><span className="flashcard-flip-hint">Tap to reveal <RotateCcw size={13}/></span></div><div className="flashcard-face flashcard-face-back"><span className="flashcard-top-label">MEANING</span><strong>Thank you<br/>(respectful).</strong><p>The reviewed sample marks this as a respectful thank-you.</p><span className="flashcard-flip-hint">Tap to see phrase <RotateCcw size={13}/></span></div></div></div>{face === 'front' && <div className="review-audio-control"><PhraseAudio compact/></div>}
    <section className="review-ratings"><span>How did that feel?</span><div>{[['Again','Again'],['Hard','Hard'],['Good','Good'],['Easy','Easy']].map(([key,label]) => <button key={key} className={cn('review-rating', `rating-${key.toLowerCase()}`)} onClick={() => { setRating(label); setComplete(true); }}><strong>{label}</strong><small>{key === 'Again' ? 'Not yet' : key === 'Hard' ? 'A little tricky' : key === 'Good' ? 'Got it' : 'Easy recall'}</small></button>)}</div></section>
    <p className="review-privacy"><LockKeyholeIcon/>This review is private to this demo. No voice is stored.</p>
  </div></main>;
}

function LockKeyholeIcon() { return <span className="review-lock-mark"><LockKeyhole size={12}/></span>; }
