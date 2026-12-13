import { useState, type ReactNode } from 'react';
import {
  ArrowLeft, ArrowRight, Bell, Check, ChevronRight, Crown,
  CheckCircle2, Headphones, LockKeyhole, LogOut, Moon, ShieldCheck, UserRound,
  Volume2, X,
} from 'lucide-react';
import { Badge, Button } from '../components/ui';
import { cn } from '../lib/cn';
import bimpe from '../assets/bimpe-avatar.webp';

export type ProfileView = 'profile' | 'goals' | 'privacy' | 'premium' | 'settings';
export type ProfileLanguage = 'Yorùbá' | 'Igbo' | 'Hausa' | 'Nigerian Pidgin';
type Goal = 5 | 10 | 15 | 20;
type Props = {
  view: ProfileView;
  name: string;
  contact: string;
  language: ProfileLanguage;
  level: string;
  dailyGoal: Goal;
  onDailyGoal: (goal: Goal) => void;
  onLanguageChange: (language: ProfileLanguage) => void;
  onNavigate: (view: ProfileView) => void;
  onExit: () => void;
  onLogout: () => void;
};

const languages: ProfileLanguage[] = ['Yorùbá', 'Igbo', 'Hausa', 'Nigerian Pidgin'];
const goalOptions: Goal[] = [5, 10, 15, 20];
const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const timeOptions = ['6:00 AM', '6:30 AM', '7:00 AM', '7:30 AM', '8:00 AM', '12:00 PM', '5:30 PM', '7:00 PM', '8:00 PM'];

export function ProfileAccountExperience({ view, name, contact, language, level, dailyGoal, onDailyGoal, onLanguageChange, onNavigate, onExit, onLogout }: Props) {
  const [languageSheetOpen, setLanguageSheetOpen] = useState(false);
  const [draftLanguage, setDraftLanguage] = useState<ProfileLanguage>(language);
  const [reminderTime, setReminderTime] = useState('7:30 AM');
  const [selectedDays, setSelectedDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [missionReminder, setMissionReminder] = useState(true);
  const [keepRecordings, setKeepRecordings] = useState(false);
  const [adaptLessons, setAdaptLessons] = useState(true);
  const [showEtiquette, setShowEtiquette] = useState(true);
  const [clearDialog, setClearDialog] = useState(false);
  const [historyCleared, setHistoryCleared] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('FREE');
  const [trialNotice, setTrialNotice] = useState(false);
  const [notificationDaily, setNotificationDaily] = useState(true);
  const [notificationUpdates, setNotificationUpdates] = useState(false);
  const [soundEffects, setSoundEffects] = useState(true);
  const [audioSpeed, setAudioSpeed] = useState('Normal');
  const [logoutDialog, setLogoutDialog] = useState(false);
  const isMain = view === 'profile';
  const title: Record<ProfileView, string> = { profile: 'Your profile', goals: 'Goals & reminders', privacy: 'Bimpe & privacy', premium: 'Premium options', settings: 'Settings' };

  const toggleDay = (day: string) => setSelectedDays((current) => current.includes(day) ? current.filter((item) => item !== day) : [...current, day]);
  const openLanguagePicker = () => { setDraftLanguage(language); setLanguageSheetOpen(true); };
  const chooseLanguage = () => { onLanguageChange(draftLanguage); setLanguageSheetOpen(false); };

  return <main className="app-canvas account-canvas"><div className="account-frame">
    <header className="account-topbar"><button className="account-back" onClick={isMain ? onExit : () => onNavigate('profile')} aria-label={isMain ? 'Back home' : 'Back to profile'}><ArrowLeft size={19}/></button><span className="brand account-brand"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></span><span className="account-top-title">{title[view]}</span></header>

    {view === 'profile' && <section className="profile-overview-screen"><div className="profile-welcome"><div className="profile-avatar" aria-label={`${name} profile avatar`}><span>{name.split(/\s+/).map((part) => part[0]).slice(0,2).join('').toUpperCase()}</span><i/></div><Badge tone="purple" icon={<UserRound size={12}/>}>YOUR EDE ACCOUNT</Badge><h1>{name}</h1><p>Manage your language, goals and account.</p></div>
      <button className="profile-language-card" onClick={openLanguagePicker}><span className="account-row-icon language-row-icon">{language === 'Yorùbá' ? 'Y' : language === 'Igbo' ? 'I' : language === 'Hausa' ? 'H' : 'P'}</span><span><small>ACTIVE LEARNING LANGUAGE</small><strong>{language}</strong><em>{level}</em></span><ChevronRight size={17}/></button>
      <div className="profile-daily-goal"><span className="account-row-icon goal-row-icon"><Moon size={17}/></span><div><small>DAILY LEARNING GOAL</small><strong>{dailyGoal} minutes a day</strong></div><button onClick={() => onNavigate('goals')}>Change <ChevronRight size={13}/></button></div>
      <div className="profile-navigation"><span className="account-section-label">YOUR ACCOUNT</span><NavigationRow icon={<Bell size={17}/>} title="Goals & reminders" description="Choose your daily rhythm" onClick={() => onNavigate('goals')} color="lavender"/><NavigationRow icon={<ShieldCheck size={17}/>} title="Bimpe & privacy" description="Your preferences and history" onClick={() => onNavigate('privacy')} color="mint"/><NavigationRow icon={<Crown size={17}/>} title="Premium" description="More room to keep learning" onClick={() => onNavigate('premium')} color="peach"/><NavigationRow icon={<Headphones size={17}/>} title="Settings" description="Notifications, sound & account" onClick={() => onNavigate('settings')} color="blue"/></div>
      <div className="profile-soft-footer"><img src={bimpe} alt=""/><span>Bimpe’s here whenever you need her.</span></div>
    </section>}

    {view === 'goals' && <section className="account-detail-screen"><div className="account-screen-intro"><span className="account-section-label">S23 · MAKE IT YOURS</span><h1>Daily goals</h1><p>Choose a daily learning target and reminder schedule.</p></div><section className="account-settings-card"><div className="account-card-title"><span className="account-row-icon goal-row-icon"><Moon size={17}/></span><div><strong>Daily learning goal</strong><small>How long would you like to learn each day?</small></div></div><div className="goal-choice-grid" role="group" aria-label="Daily learning goal">{goalOptions.map((goal) => <button key={goal} className={cn('goal-choice',dailyGoal===goal&&'goal-choice-selected')} onClick={() => onDailyGoal(goal)} aria-pressed={dailyGoal===goal}><strong>{goal}</strong><small>minutes</small>{dailyGoal===goal&&<Check size={14}/>}</button>)}</div></section><section className="account-settings-card reminder-card"><div className="account-card-title"><span className="account-row-icon reminder-row-icon"><Bell size={17}/></span><div><strong>Daily reminder</strong><small>Choose when reminders should appear.</small></div></div><label className="account-select-label" htmlFor="reminder-time">REMINDER TIME</label><select id="reminder-time" className="account-select" value={reminderTime} onChange={(event)=>setReminderTime(event.target.value)}>{timeOptions.map((time)=><option key={time} value={time}>{time}</option>)}</select><span className="account-select-hint">Your reminder time is set to {reminderTime}.</span><div className="account-days-label">DAYS OF THE WEEK</div><div className="account-weekdays" role="group" aria-label="Reminder days">{weekDays.map((day)=><button key={day} className={cn('account-weekday',selectedDays.includes(day)&&'weekday-selected')} onClick={()=>toggleDay(day)} aria-pressed={selectedDays.includes(day)}>{day.slice(0,1)}</button>)}</div><div className="weekday-full-labels" aria-hidden="true">{weekDays.map((day)=><span key={day}>{day}</span>)}</div></section><section className="account-settings-card"><PreferenceSwitch icon={<Bell size={16}/>} title="Mission reminders" description="Before a scheduled practice session." checked={missionReminder} onChange={setMissionReminder}/></section><div className="account-save-note"><Check size={14}/> Your choices are saved in this demo.</div></section>}

    {view === 'privacy' && <section className="account-detail-screen"><div className="account-screen-intro"><span className="account-section-label">S24 · YOUR PREFERENCES</span><h1>Privacy controls</h1><p>Review the demo’s recording and personalization settings.</p></div><section className="account-settings-card privacy-settings-list"><PreferenceSwitch icon={<Volume2 size={16}/>} title="Keep my voice recordings" description="Off by default. The demo does not capture voice." checked={keepRecordings} onChange={setKeepRecordings}/><div className="account-card-divider"/><PreferenceSwitch icon={<Bell size={16}/>} title="Use my progress to adapt lessons" description="Help shape what you practise next." checked={adaptLessons} onChange={setAdaptLessons}/><div className="account-card-divider"/><PreferenceSwitch icon={<Check size={16}/>} title="Show etiquette notes" description="Include gentle context with reviewed phrases." checked={showEtiquette} onChange={setShowEtiquette}/></section><section className="how-bimpe-works"><span className="bimpe-works-avatar"><img src={bimpe} alt="Bimpe"/></span><div><span className="account-section-label">HOW BIMPE WORKS</span><p>This demo includes one reviewed phrase. It does not provide native audio or voice analysis.</p></div></section><section className="clear-history-card"><div><strong>Bimpe history</strong><small>Chat messages aren’t saved between screens in this demo.</small></div><button onClick={()=>{setHistoryCleared(false);setClearDialog(true);}}>Clear Bimpe History <X size={14}/></button></section>{historyCleared&&<div className="account-inline-success" role="status"><Check size={14}/> Bimpe history cleared for this demo.</div>}<div className="privacy-demo-note"><LockKeyhole size={13}/> Voice recordings are not captured or retained by this demo.</div></section>}

    {view === 'premium' && <section className="account-detail-screen premium-screen"><div className="premium-hero"><span className="premium-spark"><Crown size={17}/></span><Badge tone="purple">PREMIUM OPTIONS</Badge><h1>Plan options</h1><p>Demo plans only. No payment will be processed.</p></div><div className="premium-plan-list" role="radiogroup" aria-label="Choose a plan">{[
      {name:'FREE',price:'Free',unit:'',detail:'One Moment Prep mission per week.',tag:'Free'},
      {name:'PREMIUM MONTHLY',price:'₦2,500',unit:'/month',detail:'Unlimited missions and tone practice.',tag:'Flexible'},
      {name:'ANNUAL',price:'₦20,000',unit:'/year',detail:'All Premium benefits, for a full year.',tag:'Best yearly value'},
    ].map((plan) => <button key={plan.name} className={cn('premium-plan-card',selectedPlan===plan.name&&'premium-plan-selected',plan.name==='PREMIUM MONTHLY'&&'premium-plan-featured')} role="radio" aria-checked={selectedPlan===plan.name} onClick={()=>{setSelectedPlan(plan.name);setTrialNotice(false);}}><span className="premium-plan-radio">{selectedPlan===plan.name&&<i/>}</span><span className="premium-plan-copy"><span className="premium-plan-name">{plan.name}</span><span className="premium-plan-detail">{plan.detail}</span></span><span className="premium-price"><strong>{plan.price}</strong><small>{plan.unit}</small></span><span className="premium-plan-tag">{plan.tag}</span></button>)}</div><section className="premium-benefits"><span className="account-section-label">PREMIUM INCLUDES</span><div><BenefitItem>Unlimited Moment Prep missions</BenefitItem><BenefitItem>Unlimited tone coach</BenefitItem><BenefitItem>Offline learning packs</BenefitItem><BenefitItem>No ads</BenefitItem></div></section><Button className="premium-trial-button" onClick={()=>setTrialNotice(true)}>Preview plan <ArrowRight size={16}/></Button><p className="premium-no-payment">Demo only · No payment details or subscription are collected.</p>{trialNotice&&<div className="premium-demo-notice" role="status"><CheckCircle2 size={15}/> {selectedPlan === 'FREE' ? 'Free plan selected.' : `${selectedPlan === 'ANNUAL' ? 'Annual' : 'Premium Monthly'} demo preview ready.`} No payment was made.</div>}</section>}

    {view === 'settings' && <section className="account-detail-screen settings-screen"><div className="account-screen-intro"><span className="account-section-label">S26 · YOUR PREFERENCES</span><h1>Settings</h1><p>Manage account preferences.</p></div><section className="account-settings-card"><span className="account-section-label">ACCOUNT</span><div className="registered-contact"><span className="contact-initial-mark">{contact ? contact.trim()[0]?.toUpperCase() : 'F'}</span><span><small>REGISTERED PHONE OR EMAIL</small><strong>{contact || 'Not provided in this demo'}</strong></span></div></section><section className="account-settings-card settings-options-card"><span className="account-section-label">NOTIFICATIONS</span><PreferenceSwitch icon={<Bell size={16}/>} title="Daily learning reminders" description="Your chosen time and days." checked={notificationDaily} onChange={setNotificationDaily}/><div className="account-card-divider"/><PreferenceSwitch icon={<Bell size={16}/>} title="New words & lesson updates" description="A note when new practice is ready." checked={notificationUpdates} onChange={setNotificationUpdates}/></section><section className="account-settings-card settings-options-card"><span className="account-section-label">SOUND & PLAYBACK</span><PreferenceSwitch icon={<Volume2 size={16}/>} title="Sound effects" description="Small sounds for taps and progress." checked={soundEffects} onChange={setSoundEffects}/><div className="account-card-divider"/><label className="audio-speed-row"><span><strong>Default audio speed</strong><small>Choose how phrase audio plays.</small></span><select className="account-speed-select" value={audioSpeed} onChange={(event)=>setAudioSpeed(event.target.value)}><option>Normal</option><option>Slow</option></select></label></section><button className="logout-button" onClick={()=>setLogoutDialog(true)}><LogOut size={16}/> Log out</button><div className="settings-demo-note">Settings apply to this demo session only.</div></section>}

    <footer className="account-footer"><span><img src={bimpe} alt=""/>Ede account settings</span><span>{language} · {level}</span></footer>
  </div>
  {languageSheetOpen&&<div className="sheet-backdrop account-language-backdrop" onMouseDown={(event)=>{if(event.target===event.currentTarget)setLanguageSheetOpen(false);}}><section className="language-sheet" role="dialog" aria-modal="true" aria-labelledby="account-language-title"><div className="sheet-handle"/><div className="sheet-header"><div><h2 id="account-language-title">Choose your language</h2><p>Select a language for your lessons.</p></div><button className="sheet-close" onClick={()=>setLanguageSheetOpen(false)} aria-label="Close language picker"><X size={19}/></button></div><div className="language-options" role="radiogroup" aria-label="Choose an active learning language">{languages.map((item)=>{const flag=item==='Yorùbá'?'Y':item==='Igbo'?'I':item==='Hausa'?'H':'P';return <button key={item} className={cn('language-option',draftLanguage===item&&'language-option-selected')} role="radio" aria-checked={draftLanguage===item} onClick={()=>setDraftLanguage(item)}><span className={`option-mark option-${flag.toLowerCase()}`}>{flag}</span><span className="option-label"><strong>{item}</strong><small>{item}</small></span><span className="option-check">{draftLanguage===item&&<Check size={15}/>}</span></button>;})}</div><Button className="start-language" onClick={chooseLanguage}>Save language <ArrowRight size={16}/></Button></section></div>}
  {clearDialog&&<ConfirmDialog title="Clear Bimpe History?" description="Bimpe messages are not stored between screens in this demo. Confirm to clear any conversation history held in this session. Saved phrases and learning progress stay as they are." confirmLabel="Clear history" onCancel={()=>setClearDialog(false)} onConfirm={()=>{setHistoryCleared(true);setClearDialog(false);}}/>}
  {logoutDialog&&<ConfirmDialog title="Log out of Ede?" description="You can sign back in to this demo." confirmLabel="Log out" destructive onCancel={()=>setLogoutDialog(false)} onConfirm={()=>{setLogoutDialog(false);onLogout();}}/>}
  </main>;
}

function NavigationRow({icon,title,description,onClick,color}:{icon:ReactNode;title:string;description:string;onClick:()=>void;color:string}) { return <button className="profile-navigation-row" onClick={onClick}><span className={`account-row-icon nav-icon-${color}`}>{icon}</span><span className="profile-navigation-copy"><strong>{title}</strong><small>{description}</small></span><ChevronRight size={17}/></button>; }
function PreferenceSwitch({icon,title,description,checked,onChange}:{icon:ReactNode;title:string;description:string;checked:boolean;onChange:(value:boolean)=>void}) { return <div className="preference-switch-row"><span className="preference-icon">{icon}</span><span className="preference-copy"><strong>{title}</strong><small>{description}</small></span><button role="switch" aria-checked={checked} className={cn('preference-switch',checked&&'preference-switch-on')} onClick={()=>onChange(!checked)}><i/></button></div>; }
function BenefitItem({children}:{children:ReactNode}) { return <span className="premium-benefit-item"><Check size={13}/>{children}</span>; }
function ConfirmDialog({title,description,confirmLabel,destructive,onCancel,onConfirm}:{title:string;description:string;confirmLabel:string;destructive?:boolean;onCancel:()=>void;onConfirm:()=>void}) { return <div className="account-dialog-backdrop" onMouseDown={(event)=>{if(event.target===event.currentTarget)onCancel();}}><section className="account-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="account-dialog-title"><button className="account-dialog-close" onClick={onCancel} aria-label="Close dialog"><X size={16}/></button><span className={cn('account-dialog-icon',destructive&&'dialog-icon-destructive')}>{destructive?<LogOut size={18}/>:<LockKeyhole size={18}/>}</span><h2 id="account-dialog-title">{title}</h2><p>{description}</p><div><button className="account-dialog-cancel" onClick={onCancel}>Cancel</button><button className={cn('account-dialog-confirm',destructive&&'dialog-confirm-destructive')} onClick={onConfirm}>{confirmLabel}</button></div></section></div>; }
