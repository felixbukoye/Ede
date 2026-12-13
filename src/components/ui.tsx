import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, type MotionProps } from 'framer-motion';
import {
  ArrowRight, Award, BookOpen, Check, CheckCheck, CircleAlert, Info, Flame, Flag, Headphones,
  House, MessageCircle, Mic, Mic2, Pause, Play, RotateCcw, Bookmark, UserRound, Volume2, Zap,
} from 'lucide-react';
import { cn } from '../lib/cn';
import bimpeAvatar from '../assets/bimpe-avatar.webp';

type ButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof MotionProps> & MotionProps & { variant?: 'primary' | 'secondary' | 'ghost' | 'sky'; size?: 'sm' | 'md' | 'lg' };
export function Button({ children, variant = 'primary', size = 'md', className, ...props }: ButtonProps) {
  return <motion.button whileTap={{ scale: 0.97 }} whileHover={{ y: -1 }} transition={{ type: 'spring', stiffness: 420, damping: 26 }} className={cn('btn', `btn-${variant}`, `btn-${size}`, className)} {...props}>{children}</motion.button>;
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
  return <motion.button layout whileTap={{ scale: .96 }} transition={{ type: 'spring', stiffness: 420, damping: 24 }} type="button" onClick={onClick} aria-pressed={selected} className={cn('language-chip', selected && 'is-selected')}>{children}{selected && <Check size={13} />}</motion.button>;
}

export function InputField({ label, placeholder, hint, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return <label className="field"><span className="field-label">{label}</span><input className="input" placeholder={placeholder} {...props} />{hint && <span className="field-hint">{hint}</span>}</label>;
}

export function SectionHeading({ title, action }: { title: string; action?: React.ReactNode }) {
  return <div className="section-heading"><h3>{title}</h3>{action}</div>;
}

export function PhraseCard({ phrase = 'Ẹ ṣé', translation = 'Thank you (respectful).', audio = true }: { phrase?: string; translation?: string; audio?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const play = () => {
    if (playing) { window.speechSynthesis?.cancel(); setPlaying(false); return; }
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.lang = 'yo-NG';
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };
  return <article className="phrase-card">
    <div className="phrase-copy"><span className="eyebrow">YORÙBÁ · REVIEWED SAMPLE</span><div className="phrase-word" lang="yo">{phrase}</div><p>{translation}</p></div>
    {audio && <button className={cn('audio-button', playing && 'audio-playing')} onClick={play} aria-label={playing ? 'Stop device voice preview' : 'Play device voice preview'}><span className="audio-waves"><i/><i/><i/><i/><i/></span>{playing ? <Pause size={16} /> : <Volume2 size={18} />}</button>}
  </article>;
}

export function AudioButton({ compact = false }: { compact?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);
  const play = () => {
    if (playing) { window.speechSynthesis?.cancel(); setPlaying(false); return; }
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance('Ẹ ṣé');
    utterance.lang = 'yo-NG';
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPlaying(false), 3000);
  };
  return <button className={cn('audio-control', playing && 'audio-control-playing', compact && 'audio-control-compact')} aria-label={playing ? 'Stop device voice preview' : 'Play device voice preview'} onClick={play}>
    {playing ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}<span className="audio-waveform" aria-hidden="true">{[11, 17, 10, 22, 14, 19, 9, 16, 12, 21, 10, 17].map((height, i) => <i key={i} style={{ height }} />)}</span>{!compact && <span>{playing ? 'Playing' : 'Device preview'}</span>}
  </button>;
}

export function RecordingButton() {
  const [recording, setRecording] = useState(false);
  return <button className={cn('recording-button', recording && 'recording-active')} onClick={() => setRecording(!recording)} aria-pressed={recording}><span className="recording-icon">{recording ? <span className="recording-dot" /> : <Mic size={22} />}</span><span><strong>{recording ? 'Demo turn ready' : 'Start demo turn'}</strong><small>{recording ? 'No audio is captured or analysed' : 'Simulated only · no recording'}</small></span>{recording && <span className="recording-bars"><i/><i/><i/><i/></span>}</button>;
}

export function StreakBadge({ count = 7 }: { count?: number }) {
  return <div className="streak-badge"><span className="streak-icon"><Flame size={17} fill="currentColor" /></span><span><strong>{count} day streak</strong><small>Keep it going!</small></span></div>;
}

export function XpBadge({ amount = 120 }: { amount?: number }) {
  return <Badge tone="purple" icon={<Zap size={13} fill="currentColor" />}>{amount} XP</Badge>;
}

export function LessonCard({ icon = <BookOpen size={19}/>, title, description, progress, done = false }: { icon?: React.ReactNode; title: string; description: string; progress: number; done?: boolean }) {
  return <article className="lesson-card"><div className="lesson-icon">{icon}</div><div className="lesson-content"><div className="lesson-title-row"><strong>{title}</strong>{done && <span className="done-check"><Check size={13}/></span>}</div><p>{description}</p><div className="lesson-progress"><ProgressBar value={progress} /><small>{done ? 'Complete' : `${progress}%`}</small></div></div><ArrowRight size={17} className="lesson-arrow" /></article>;
}

export function ChatBubble({ children, from = 'bimpe', time }: { children: React.ReactNode; from?: 'bimpe' | 'learner'; time?: string }) {
  return <div className={cn('chat-row', from === 'learner' && 'chat-row-learner')}>
    {from === 'bimpe' && <img src={bimpeAvatar} alt="Bimpe" className="chat-avatar" />}
    <div className={cn('chat-bubble', `chat-${from}`)}><p>{children}</p>{time && <span className="chat-time">{time} {from === 'learner' && <CheckCheck size={12}/>}</span>}</div>
  </div>;
}

export function MissionCard({ title = 'Reviewed mission content pending', description = 'Approved scenario material is not available yet.', progress = 2, total = 4 }: { title?: string; description?: string; progress?: number; total?: number }) {
  return <article className="mission-card"><div className="mission-top"><Badge tone="peach" icon={<Flag size={13} />}>REAL-LIFE MISSION</Badge></div><h4>{title}</h4><p>{description}</p><div className="mission-bottom"><div className="mission-steps">{Array.from({ length: total }, (_, i) => <span key={i} className={cn(i < progress && 'step-done')}>{i < progress ? <Check size={12}/> : i + 1}</span>)}</div><span>{progress}/{total} steps</span></div></article>;
}

export function CheatCard() {
  return <article className="cheat-card"><div className="cheat-header"><span className="cheat-mark">è</span><span>QUICK CHEAT SHEET</span></div><div className="cheat-phrase" lang="yo">Ẹ ṣé</div><p>Thank you (respectful).</p><div className="cheat-footer"><AudioButton compact/><span>Yorùbá · Reviewed sample</span></div></article>;
}

export function Flashcard() {
  const [flipped, setFlipped] = useState(false);
  return <motion.button whileTap={{ scale: .985 }} transition={{ type: 'spring', stiffness: 360, damping: 24 }} className={cn('flashcard', flipped && 'flashcard-flipped')} onClick={() => setFlipped(!flipped)} aria-label="Flip vocabulary card" aria-pressed={flipped}>
    <span className="flashcard-label">{flipped ? 'MEANING' : 'TAP TO REVEAL'}</span><strong lang="yo">{flipped ? 'Thank you (respectful).' : 'Ẹ ṣé'}</strong><span className="flashcard-hint"><RotateCcw size={13}/>{flipped ? 'Ẹ ṣé · Yorùbá' : 'Try to remember'}</span>
  </motion.button>;
}

export function Checklist({ items = ['Review the phrase', 'Check the meaning', 'Finish the lesson'] }: { items?: string[] }) {
  const [checked, setChecked] = useState<number[]>([0]);
  return <div className="checklist">{items.map((item, i) => <button key={item} className={cn('checklist-row', checked.includes(i) && 'checked')} onClick={() => setChecked(checked.includes(i) ? checked.filter((n) => n !== i) : [...checked, i])}><span className="check-circle">{checked.includes(i) && <Check size={12}/>}</span><span>{item}</span></button>)}</div>;
}

export function PersonaCard() {
  return <article className="persona-card"><img src={bimpeAvatar} alt="Bimpe, your conversation partner"/><div><span className="eyebrow">YOUR PRACTICE PARTNER</span><strong>Bimpe</strong><p>Your practice companion.</p></div></article>;
}

export function Toast({ children = 'Saved.', onDismiss, tone = 'success' }: { children?: React.ReactNode; onDismiss?: () => void; tone?: 'success' | 'info' | 'error' }) {
  return <motion.div className={cn('toast', `toast-${tone}`)} role="status" aria-live="polite" initial={{ opacity: 0, y: 14, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: .2 }}><span>{tone === 'error' ? <CircleAlert size={15}/> : tone === 'info' ? <Info size={15}/> : <Check size={15}/>}</span><p>{children}</p>{onDismiss && <button onClick={onDismiss} aria-label="Dismiss notification">×</button>}</motion.div>;
}

export function BottomNav({ active = 'Home', onChange }: { active?: string; onChange?: (name: string) => void }) {
  const items = [
    { name: 'Home', icon: House }, { name: 'Learn', icon: BookOpen }, { name: 'Bimpe', icon: MessageCircle }, { name: 'Phrasebook', icon: Bookmark }, { name: 'Profile', icon: UserRound },
  ];
  return <nav className="bottom-nav ede-bottom-nav" aria-label="Main navigation">{items.map(({ name, icon: Icon }) => <motion.button key={name} whileTap={{ scale: .9 }} transition={{ type: 'spring', stiffness: 450, damping: 22 }} onClick={() => onChange?.(name)} className={cn('nav-item', active === name && 'nav-active', name === 'Bimpe' && 'nav-item-center')} aria-current={active === name ? 'page' : undefined}><span className="nav-glyph"><Icon size={name === 'Bimpe' ? 21 : 19} strokeWidth={1.9}/></span><small>{name}</small></motion.button>)}</nav>;
}

export function AppNavigationShell({ children, active, transitionKey, onNavigate }: { children: React.ReactNode; active: string; transitionKey: string; onNavigate: (name: string) => void }) {
  const navigate = (name: string) => onNavigate(name);
  return <>
    <AnimatePresence mode="wait" initial={false}><motion.div key={transitionKey} className="app-route-transition" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: .18, ease: 'easeOut' }}>{children}</motion.div></AnimatePresence>
    <div className="mobile-primary-nav"><BottomNav active={active} onChange={navigate}/></div>
  </>;
}

export function ToneContour({ label = 'Yorùbá tone contour', points = '8,42 42,20 78,35 112,12 148,32' }: { label?: string; points?: string }) {
  return <figure className="tone-contour"><svg viewBox="0 0 156 56" role="img" aria-label={label}><path className="tone-contour-guide" d="M4 12H152M4 28H152M4 44H152"/><polyline points={points} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><circle cx="8" cy="42" r="3"/><circle cx="42" cy="20" r="3"/><circle cx="78" cy="35" r="3"/><circle cx="112" cy="12" r="3"/><circle cx="148" cy="32" r="3"/></svg><figcaption>{label}</figcaption></figure>;
}

export function HoldToSpeakButton({ onHoldStart, onHoldEnd, disabled = false, label = 'Hold to speak' }: { onHoldStart?: () => void; onHoldEnd?: () => void; disabled?: boolean; label?: string }) {
  const holding = useRef(false);
  const [isHolding, setIsHolding] = useState(false);
  const start = () => { if (disabled || holding.current) return; holding.current = true; setIsHolding(true); onHoldStart?.(); };
  const stop = () => { if (!holding.current) return; holding.current = false; setIsHolding(false); onHoldEnd?.(); };
  return <motion.button type="button" className={cn('hold-to-speak', isHolding && 'is-holding')} whileTap={{ scale: .96 }} disabled={disabled} aria-label={label} aria-pressed={isHolding} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); start(); }} onPointerUp={stop} onPointerCancel={stop} onPointerLeave={stop} onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); start(); } }} onKeyUp={(event) => { if (event.key === ' ' || event.key === 'Enter') stop(); }}><span className="hold-to-speak-icon"><Mic2 size={21}/></span><span>{label}</span><small>Simulated practice · no audio stored</small></motion.button>;
}

export function AchievementBadge({ title, unlocked = false }: { title: string; unlocked?: boolean }) {
  return <div className={cn('achievement-badge', unlocked && 'achievement-badge-unlocked')}><span>{unlocked ? <Check size={17}/> : <Award size={17}/>}</span><strong>{title}</strong></div>;
}

export function BottomSheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return <AnimatePresence>{open && <motion.div className="design-sheet-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><motion.section className="design-bottom-sheet" role="dialog" aria-modal="true" aria-label={title} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}><div className="sheet-handle"/><header><h2>{title}</h2><button type="button" onClick={onClose} aria-label="Close sheet">×</button></header>{children}</motion.section></motion.div>}</AnimatePresence>;
}

export function SkeletonLoader() {
  return <div className="skeleton-card" aria-label="Loading content"><span className="skeleton skeleton-title"/><span className="skeleton skeleton-copy"/><span className="skeleton skeleton-copy short"/><span className="skeleton skeleton-bar"/></div>;
}

export function AudioIcon() { return <Headphones size={17} />; }
