import { useMemo, useState } from 'react';
import {
  ArrowLeft, Award, BookOpen, CalendarCheck, Check,
  ChevronRight, Flame, LockKeyhole, PartyPopper, Snowflake,
  Sparkles, Target, TrendingUp, Volume2, X,
} from 'lucide-react';
import { Badge, ProgressBar } from '../components/ui';
import { cn } from '../lib/cn';
import bimpe from '../assets/bimpe-avatar.webp';

type View = 'progress' | 'achievements';
type FollowUp = 'It went well.' | 'It was okay.' | 'It was tough.';
type Props = {
  initialView: View;
  level: string;
  streak: number;
  followUp: FollowUp | null;
  onFollowUp: (answer: FollowUp) => void;
  streakFreeze: boolean;
  onStreakFreeze: (enabled: boolean) => void;
  onExit: () => void;
};

type DayActivity = { short: string; date: string; minutes: number; active: boolean; label: string };
const weeklyMinutes = [0, 5, 6, 4, 7, 8, 8];
const pronunciationScores = [71, 73, 75, 77, 79, 82];
const followUpOptions: FollowUp[] = ['It went well.', 'It was okay.', 'It was tough.'];

function getWeekDays(): DayActivity[] {
  const today = new Date();
  const mondayOffset = (today.getDay() + 6) % 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - mondayOffset);
  return weeklyMinutes.map((minutes, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return {
      short: date.toLocaleDateString('en', { weekday: 'short' }),
      date: date.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      minutes,
      active: minutes > 0,
      label: minutes > 0 ? `${minutes} minutes of learning activity` : 'No learning activity logged',
    };
  });
}

export function ProgressExperience({ initialView, level, streak, followUp, onFollowUp, streakFreeze, onStreakFreeze, onExit }: Props) {
  const [view, setView] = useState<View>(initialView);
  const days = useMemo(getWeekDays, []);
  const [selectedDay, setSelectedDay] = useState(days[days.length - 1]);
  const [celebration, setCelebration] = useState('');
  const [expandedAchievement, setExpandedAchievement] = useState<string | null>(null);
  const activeDays = days.filter((day) => day.active).length;
  const earnedBadgeCount = 2 + (streak >= 7 ? 1 : 0);
  const currentLevel = level === 'Beginner' ? 'Beginner 1' : level;
  const showCelebration = (message: string) => {
    setCelebration(message);
    window.setTimeout(() => setCelebration(''), 2600);
  };
  const openAchievement = (id: string, unlocked: boolean, requirement: string, title: string) => {
    setExpandedAchievement((current) => current === id ? null : id);
    showCelebration(unlocked ? `${title} — lovely work, you earned this!` : requirement);
  };

  return <main className="app-canvas progress-canvas"><div className="progress-frame">
    <header className="progress-topbar"><button className="progress-back" onClick={onExit} aria-label="Back home"><ArrowLeft size={19}/></button><a className="brand progress-brand" href="#progress"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></a><span className="progress-top-user"><img src={bimpe} alt=""/>Femi</span></header>
    <section className="progress-intro"><Badge tone="purple" icon={<Sparkles size={12}/>}>YOUR LEARNING JOURNEY</Badge><h1>{view === 'progress' ? <>Look how far<br/><span>you’ve come.</span></> : <>Little wins,<br/><span>worth celebrating.</span></>}</h1><p>Small steps are adding up, Femi. Here’s your progress at a glance.</p></section>
    <nav className="progress-tabs" aria-label="Progress and achievements"><button className={cn(view === 'progress' && 'progress-tab-active')} onClick={() => setView('progress')} aria-current={view === 'progress' ? 'page' : undefined}><TrendingUp size={15}/> Progress</button><button className={cn(view === 'achievements' && 'progress-tab-active')} onClick={() => setView('achievements')} aria-current={view === 'achievements' ? 'page' : undefined}><Award size={15}/> Achievements & streak</button></nav>

    {view === 'progress' ? <section className="progress-dashboard">
      <section className="progress-streak-card"><div className="streak-flame-art"><Flame size={23} fill="currentColor"/><span>✦</span></div><div><span className="progress-micro-label">CURRENT STREAK</span><div className="streak-value"><strong>{streak}</strong><span>days</span></div><small>{streak} little days of showing up.</small></div><button onClick={() => setView('achievements')}>See milestones <ChevronRight size={14}/></button></section>

      <section className="progress-panel streak-calendar-panel"><div className="progress-panel-head"><div><span className="progress-micro-label">STREAK CALENDAR</span><h2>Your recent rhythm</h2></div><span className="calendar-summary"><CalendarCheck size={14}/>{activeDays} active days</span></div><div className="streak-calendar-grid">{days.map((day, index) => <button key={`${day.short}-${index}`} className={cn('streak-day', day.active && 'streak-day-active', selectedDay === day && 'streak-day-selected')} onClick={() => setSelectedDay(day)} aria-pressed={selectedDay === day} aria-label={`${day.short}, ${day.date}: ${day.label}`}><span>{day.short}</span><i>{day.active ? <Check size={13}/> : <span className="day-empty-dot"/>}</i><small>{day.date.split(' ')[1]}</small></button>)}</div><div className="selected-day-detail"><span className={cn('activity-dot', selectedDay.active && 'activity-dot-active')}/><strong>{selectedDay.short}, {selectedDay.date}</strong><span>{selectedDay.label}</span></div></section>

      <div className="progress-metrics-grid"><section className="progress-panel weekly-panel"><div className="progress-panel-head"><div><span className="progress-micro-label">WEEKLY LEARNING TIME</span><h2>38 <small>min</small></h2></div><span className="metric-icon metric-icon-purple"><Volume2 size={16}/></span></div><div className="weekly-chart" role="img" aria-label="Weekly learning minutes: Monday zero, Tuesday five, Wednesday six, Thursday four, Friday seven, Saturday eight, Sunday eight. Total 38 minutes."><div className="chart-y-labels"><span>10</span><span>5</span><span>0</span></div><div className="chart-plot">{days.map((day, index) => <div className="weekly-chart-day" key={`${day.short}-${index}`}><div className="weekly-bar-track"><i className={cn(day.minutes > 0 && 'weekly-bar-active')} style={{ '--bar-height': `${Math.max(day.minutes * 10, 3)}%`, animationDelay: `${index * 75}ms` } as React.CSSProperties}/></div><span>{day.short[0]}</span></div>)}</div></div><span className="chart-footnote">Minutes learned each day · this week</span></section>

        <section className="progress-panel words-panel"><span className="progress-micro-label">WORDS LEARNED</span><div className="words-stat"><div><strong>87</strong><span>words</span></div><span className="metric-icon metric-icon-peach"><BookOpen size={17}/></span></div><p>Every word is another little connection.</p><div className="word-dots" aria-hidden="true">{Array.from({length: 14}, (_, index) => <i key={index} className={index < 10 ? 'word-dot-learned' : ''}/>)}</div></section></div>

      <section className="progress-panel pronunciation-panel"><div className="progress-panel-head"><div><span className="progress-micro-label">PRONUNCIATION TREND</span><h2>A lovely upward line</h2></div><span className="pronunciation-growth"><TrendingUp size={15}/> +11 points</span></div><div className="pronunciation-chart"><div className="pronunciation-y-axis"><span>85</span><span>78</span><span>71</span></div><svg viewBox="0 0 480 140" role="img" aria-label="Estimated pronunciation scores rising from 71 to 82 over six practice sessions"><defs><linearGradient id="scoreArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#bf83dc" stopOpacity=".2"/><stop offset="1" stopColor="#bf83dc" stopOpacity="0"/></linearGradient></defs><path className="score-grid-line" d="M16 28H468M16 70H468M16 112H468"/><path className="score-area" d="M22 112 L105 100 L188 88 L271 74 L354 58 L446 40 L446 122 L22 122Z"/><path className="score-line" d="M22 112 L105 100 L188 88 L271 74 L354 58 L446 40"/>{pronunciationScores.map((score,index)=><circle key={score} className="score-point" cx={22 + index * 84.8} cy={112 - ((score - 71) / 11) * 72} r="4"><title>{`Estimated score: ${score}`}</title></circle>)}</svg></div><div className="pronunciation-labels"><span>Practice 1</span><span>Practice 3</span><span>Practice 6</span></div><p className="estimate-disclaimer"><Sparkles size={13}/> Estimated demo feedback · not a recorded voice analysis.</p></section>

      <section className="progress-panel fluency-panel"><div className="fluency-icon"><Target size={18}/></div><div className="fluency-content"><div className="fluency-head"><div><span className="progress-micro-label">FLUENCY ESTIMATE</span><h2>{currentLevel}</h2></div><span className="estimate-pill">ESTIMATE</span></div><p>You’re growing a strong foundation. Next up: <strong>{currentLevel === 'Beginner 1' ? 'Beginner 2' : 'your next level'}</strong>.</p><ProgressBar value={62}/><div className="fluency-progress-label"><span>Progress towards next level</span><strong>About 62%</strong></div><small>Learning estimate for this demo—not a formal assessment.</small></div></section>

      <section className="progress-panel missions-panel"><div className="progress-panel-head"><div><span className="progress-micro-label">MOMENT PREP</span><h2>Missions</h2></div><span className="mission-snapshot-label">YOUR MOMENTS</span></div><div className="mission-progress-row"><span className="mission-status-dot mission-status-done"><Check size={11}/></span><div><strong>Meet the parents</strong><small>Completed · Saturday, 4:00 pm</small></div><Badge tone="green">DONE</Badge></div><div className="mission-progress-row"><span className="mission-status-dot mission-status-next"><Sparkles size={12}/></span><div><strong>Your next moment</strong><small>Upcoming · Whenever you’re ready</small></div><span className="mission-upcoming-tag">UP NEXT</span></div></section>

      <section className="follow-up-card"><div className="follow-up-avatar"><img src={bimpe} alt="Bimpe"/><Sparkles size={13}/></div><div className="follow-up-copy"><span className="progress-micro-label">A LITTLE CHECK-IN</span><h2>How did Saturday go?</h2><p>{followUp ? 'Thanks for sharing that with me. I’m here for the next little step.' : 'I’d love to hear how your moment went.'}</p></div><div className="follow-up-options" role="group" aria-label="How did Saturday go?">{followUpOptions.map((option) => <button key={option} className={cn(followUp === option && 'follow-up-selected')} onClick={() => onFollowUp(option)} aria-pressed={followUp === option}>{followUp === option && <Check size={13}/>} {option}</button>)}</div></section>
      <div className="progress-data-note">A friendly demo snapshot. Learning time and vocabulary totals are sample data.</div>
    </section> : <section className="achievements-dashboard">
      <section className="achievement-streak-hero"><div className="achievement-streak-emblem"><Flame size={29} fill="currentColor"/><span>✦</span></div><div className="achievement-streak-copy"><span className="progress-micro-label">RIGHT NOW</span><h2>{streak} day streak</h2><p>One little session at a time. You’re making it a habit.</p></div><div className="achievement-mini-stat"><strong>{activeDays}</strong><small>active days<br/>this week</small></div></section>
      <section className="progress-panel milestones-panel"><div className="progress-panel-head"><div><span className="progress-micro-label">YOUR STREAK MILESTONES</span><h2>Little landmarks</h2></div><span className="milestone-note">Tap a milestone</span></div><div className="milestone-list">{[{days:3,label:'3 days',reached:streak>=3},{days:7,label:'7 days',reached:streak>=7},{days:14,label:'14 days',reached:streak>=14},{days:30,label:'30 days',reached:streak>=30}].map((item) => <button key={item.days} className={cn('milestone-item',item.reached&&'milestone-reached')} onClick={() => showCelebration(item.reached ? `${item.label} of showing up — that’s lovely!` : `${item.days - streak} more ${item.days - streak === 1 ? 'day' : 'days'} until your ${item.label} milestone.`)}><span className="milestone-token">{item.reached ? <Check size={14}/> : <Flame size={14}/>}</span><span>{item.label}</span><small>{item.reached ? 'Reached' : `${Math.max(0,item.days-streak)} to go`}</small></button>)}</div></section>
      <section className="progress-panel badges-panel"><div className="progress-panel-head"><div><span className="progress-micro-label">YOUR ACHIEVEMENTS</span><h2>Every first counts</h2></div><span className="badge-count-label">{earnedBadgeCount} of 4 earned</span></div><div className="achievement-badge-grid">{[
        {id:'first-phrase',title:'First phrase',subtitle:'A word to keep close',icon:<BookOpen size={20}/>,color:'lilac',unlocked:true,requirement:'Save your first reviewed phrase.'},
        {id:'seven-day',title:'7-day streak',subtitle:'A week of little wins',icon:<Flame size={20}/>,color:'peach',unlocked:streak>=7,requirement:'Reach a 7-day learning streak.'},
        {id:'first-mission',title:'First mission',subtitle:'Ready for real life',icon:<Sparkles size={20}/>,color:'mint',unlocked:true,requirement:'Complete your first Moment Prep mission.'},
        {id:'tone-master',title:'Tone master',subtitle:'Finding your melody',icon:<Volume2 size={20}/>,color:'blue',unlocked:false,requirement:'Practise tones in five learning sessions.'},
      ].map((badge) => <button key={badge.id} className={cn('achievement-badge-card',`badge-${badge.color}`,!badge.unlocked&&'badge-locked',expandedAchievement===badge.id&&'badge-expanded')} onClick={() => openAchievement(badge.id,badge.unlocked,badge.requirement,badge.title)} aria-expanded={expandedAchievement===badge.id}><span className="badge-art">{badge.unlocked ? badge.icon : <><span className="badge-lock-icon">{badge.icon}</span><LockKeyhole className="badge-lock-overlay" size={13}/></>}</span><strong>{badge.title}</strong><small>{badge.unlocked?'Earned':badge.subtitle}</small>{expandedAchievement===badge.id&&<span className="achievement-requirement">{badge.unlocked?'You earned this by showing up.':`To unlock: ${badge.requirement}`}</span>}</button>)}</div></section>
      <section className="progress-panel streak-freeze-panel"><span className="streak-freeze-icon"><Snowflake size={18}/></span><div className="streak-freeze-copy"><strong>Streak freeze</strong><small>{streakFreeze?'On · saved in this demo':'Off · toggle to turn on'}</small></div><button role="switch" aria-checked={streakFreeze} className={cn('streak-freeze-toggle',streakFreeze&&'freeze-toggle-on')} onClick={() => onStreakFreeze(!streakFreeze)}><i/></button></section>
      <p className="achievement-disclaimer">Achievements and streak controls are sample app state for this demo. No rankings or public comparisons.</p>
    </section>}

    {celebration && <div className="progress-celebration" role="status"><span><PartyPopper size={17}/></span><p>{celebration}</p><button onClick={() => setCelebration('')} aria-label="Dismiss celebration"><X size={14}/></button></div>}
    <footer className="progress-footer"><span><img src={bimpe} alt=""/>One little step at a time, Femi.</span><span>{currentLevel} <i/> {streak} day streak</span></footer>
  </div></main>;
}
