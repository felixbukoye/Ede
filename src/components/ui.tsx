import { useState } from 'react';
import {
  ArrowRight, BookOpen, Check, CheckCheck, ChevronDown, Flame, Headphones,
  House, Mic, Mic2, Pause, Play, RotateCcw, Sparkles, UserRound, Volume2, Zap,
} from 'lucide-react';
import { cn } from '../lib/cn';
import bimpeAvatar from '../assets/bimpe-avatar.webp';

export function Button({ children, variant = 'primary', size = 'md', className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'sky'; size?: 'sm' | 'md' | 'lg' }) {
  return <button className={cn('btn', `btn-${variant}`, `btn-${size}`, className)} {...props}>{children}</button>;
}

export function IconButton({ children, label, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button className={cn('icon-btn', className)} aria-label={label} title={label} {...props}>{children}</button>;
}

export function Badge({ children, tone = 'purple', icon, className }: { children: React.ReactNode; tone?: 'purple' | 'blue' | 'peach' | 'yellow' | 'pink' | 'green'; icon?: React.ReactNode; className?: string }) {
  return <span className={cn('badge', `badge-${tone}`, className)}>{icon}{children}</span>;
}

export function ProgressBar({ value, color = 'purple', className }: { value: number; color?: 'purple' | 'blue' | 'green'; className?: string }) {
  return <div className={cn('progress-track', className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span className={`progress-fill fill-${color}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>;
}

export function ProgressRing({ value, label = 'daily goal' }: { value: number; label?: string }) {
  const safe = Math.min(100, Math.max(0, value));
  return <div className="progress-ring" style={{ '--progress': `${safe * 3.6}deg` } as React.CSSProperties}><div className="ring-inner"><strong>{safe}%</strong><span>{label}</span></div></div>;
}

export function LanguageChip({ children, selected = false, onClick }: { children: React.ReactNode; selected?: boolean; onClick?: () => void }) {
  return <button onClick={onClick} className={cn('language-chip', selected && 'is-selected')}>{children}{selected && <Check size={13} />}</button>;
}

export function InputField({ label, placeholder, hint, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return <label className="field"><span className="field-label">{label}</span><input className="input" placeholder={placeholder} {...props} />{hint && <span className="field-hint">{hint}</span>}</label>;
}

export function SectionHeading({ title, action }: { title: string; action?: React.ReactNode }) {
  return <div className="section-heading"><h3>{title}</h3>{action}</div>;
}

export function PhraseCard({ phrase = 'Ẹ ṣé', translation = 'Thank you (respectful).', audio = true, tone = 'high' }: { phrase?: string; translation?: string; audio?: boolean; tone?: 'high' | 'mid' | 'low' }) {
  const [playing, setPlaying] = useState(false);
  const play = () => {
    setPlaying(true);
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.lang = 'yo-NG';
      utterance.onend = () => setPlaying(false);
      utterance.onerror = () => setPlaying(false);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
    window.setTimeout(() => setPlaying(false), 2200);
  };
  return <article className="phrase-card">
    <div className="phrase-copy"><span className="eyebrow">YORÙBÁ · {tone.toUpperCase()} TONE</span><div className="phrase-word" lang="yo">{phrase}</div><p>{translation}</p></div>
    <div className="tone-visual" aria-label={`${tone} tone contour`}><svg viewBox="0 0 84 28" role="img"><path d={tone === 'high' ? 'M3 23 C18 21 20 7 34 6 S54 7 81 4' : tone === 'low' ? 'M3 4 C20 6 25 21 42 22 S64 21 81 24' : 'M3 14 C20 13 24 14 40 14 S61 15 81 14'} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg><span>{tone} tone</span></div>
    {audio && <button className={cn('audio-button', playing && 'audio-playing')} onClick={play} aria-label={`Play pronunciation of ${phrase}`}><span className="audio-waves"><i/><i/><i/><i/><i/></span>{playing ? <Pause size={16} /> : <Volume2 size={18} />}</button>}
  </article>;
}

export function AudioButton({ compact = false }: { compact?: boolean }) {
  const [playing, setPlaying] = useState(false);
  return <button className={cn('audio-control', playing && 'audio-control-playing', compact && 'audio-control-compact')} aria-label={playing ? 'Pause audio' : 'Play audio'} onClick={() => { setPlaying(!playing); window.setTimeout(() => setPlaying(false), 1800); }}>
    {playing ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}<span className="audio-waveform">{[11, 17, 10, 22, 14, 19, 9, 16, 12, 21, 10, 17].map((height, i) => <i key={i} style={{ height }} />)}</span>{!compact && <span>{playing ? 'Playing' : 'Listen'}</span>}
  </button>;
}

export function RecordingButton() {
  const [recording, setRecording] = useState(false);
  return <button className={cn('recording-button', recording && 'recording-active')} onClick={() => setRecording(!recording)} aria-pressed={recording}><span className="recording-icon">{recording ? <span className="recording-dot" /> : <Mic size={22} />}</span><span><strong>{recording ? 'Listening…' : 'Hold to speak'}</strong><small>{recording ? 'Tap to finish your practice' : 'Your turn to say it aloud'}</small></span>{recording && <span className="recording-bars"><i/><i/><i/><i/></span>}</button>;
}

export function StreakBadge({ count = 7 }: { count?: number }) {
  return <div className="streak-badge"><span className="streak-icon"><Flame size={17} fill="currentColor" /></span><span><strong>{count} day streak</strong><small>Keep it going!</small></span></div>;
}

export function XpBadge({ amount = 120 }: { amount?: number }) {
  return <Badge tone="purple" icon={<Zap size={13} fill="currentColor" />}>{amount} XP</Badge>;
}

export function LessonCard({ icon = '👋', title, description, progress, done = false }: { icon?: string; title: string; description: string; progress: number; done?: boolean }) {
  return <article className="lesson-card"><div className="lesson-icon">{icon}</div><div className="lesson-content"><div className="lesson-title-row"><strong>{title}</strong>{done && <span className="done-check"><Check size={13}/></span>}</div><p>{description}</p><div className="lesson-progress"><ProgressBar value={progress} /><small>{done ? 'Complete' : `${progress}%`}</small></div></div><ArrowRight size={17} className="lesson-arrow" /></article>;
}

export function ChatBubble({ children, from = 'bimpe', time }: { children: React.ReactNode; from?: 'bimpe' | 'learner'; time?: string }) {
  return <div className={cn('chat-row', from === 'learner' && 'chat-row-learner')}>
    {from === 'bimpe' && <img src={bimpeAvatar} alt="Bimpe" className="chat-avatar" />}
    <div className={cn('chat-bubble', `chat-${from}`)}><p>{children}</p>{time && <span className="chat-time">{time} {from === 'learner' && <CheckCheck size={12}/>}</span>}</div>
  </div>;
}

export function MissionCard({ title = 'Greet your auntie', description = 'Practise a warm greeting for a family visit.', progress = 2, total = 4 }: { title?: string; description?: string; progress?: number; total?: number }) {
  return <article className="mission-card"><div className="mission-top"><Badge tone="peach" icon={<Sparkles size={13} />}>REAL-LIFE MISSION</Badge><button className="dots-button" aria-label="Mission options"><ChevronDown size={17}/></button></div><h4>{title}</h4><p>{description}</p><div className="mission-bottom"><div className="mission-steps">{Array.from({ length: total }, (_, i) => <span key={i} className={cn(i < progress && 'step-done')}>{i < progress ? <Check size={12}/> : i + 1}</span>)}</div><span>{progress}/{total} steps</span></div></article>;
}

export function CheatCard() {
  return <article className="cheat-card"><div className="cheat-header"><span className="cheat-mark">è</span><span>QUICK CHEAT SHEET</span><button className="cheat-share" aria-label="Share cheat sheet"><ArrowRight size={15}/></button></div><div className="cheat-phrase" lang="yo">Ẹ káàárọ̀</div><p>Good morning (respectful)</p><div className="cheat-footer"><AudioButton compact/><span>Yorùbá · Greetings</span></div></article>;
}

export function Flashcard() {
  const [flipped, setFlipped] = useState(false);
  return <button className={cn('flashcard', flipped && 'flashcard-flipped')} onClick={() => setFlipped(!flipped)} aria-label="Flip vocabulary card">
    <span className="flashcard-label">{flipped ? 'MEANING' : 'TAP TO REVEAL'}</span><strong lang="yo">{flipped ? 'Thank you' : 'Ẹ ṣé'}</strong><span className="flashcard-hint"><RotateCcw size={13}/>{flipped ? 'Ẹ ṣé · Yoruba' : 'Try to remember'}</span>
  </button>;
}

export function Checklist({ items = ['Choose a greeting', 'Practise with Bimpe', 'Say it with confidence'] }: { items?: string[] }) {
  const [checked, setChecked] = useState<number[]>([0]);
  return <div className="checklist">{items.map((item, i) => <button key={item} className={cn('checklist-row', checked.includes(i) && 'checked')} onClick={() => setChecked(checked.includes(i) ? checked.filter((n) => n !== i) : [...checked, i])}><span className="check-circle">{checked.includes(i) && <Check size={12}/>}</span><span>{item}</span></button>)}</div>;
}

export function PersonaCard() {
  return <article className="persona-card"><img src={bimpeAvatar} alt="Bimpe, your conversation partner"/><div><span className="eyebrow">YOUR PRACTICE PARTNER</span><strong>Aunty Bimpe</strong><p>Warm, patient & always in your corner.</p></div><span className="online-dot" aria-label="Available"/></article>;
}

export function Toast({ children = 'Lovely work! Your progress is saved.', onDismiss }: { children?: React.ReactNode; onDismiss?: () => void }) {
  return <div className="toast"><span><Check size={15}/></span><p>{children}</p><button onClick={onDismiss} aria-label="Dismiss notification">×</button></div>;
}

export function BottomNav({ active = 'Learn', onChange }: { active?: string; onChange?: (name: string) => void }) {
  const items = [
    { name: 'Home', icon: House }, { name: 'Learn', icon: BookOpen }, { name: 'Speak', icon: Mic2 }, { name: 'Missions', icon: Sparkles }, { name: 'Profile', icon: UserRound },
  ];
  return <nav className="bottom-nav" aria-label="Main navigation">{items.map(({ name, icon: Icon }) => <button key={name} onClick={() => onChange?.(name)} className={cn('nav-item', active === name && 'nav-active')}><span className="nav-glyph"><Icon size={18} strokeWidth={1.8}/></span><small>{name}</small></button>)}</nav>;
}

export function SkeletonLoader() {
  return <div className="skeleton-card" aria-label="Loading content"><span className="skeleton skeleton-title"/><span className="skeleton skeleton-copy"/><span className="skeleton skeleton-copy short"/><span className="skeleton skeleton-bar"/></div>;
}

export function AudioIcon() { return <Headphones size={17} />; }
