import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft, ArrowRight, Bell, BookOpen, Check, CheckCircle2, ChevronLeft,
  ChevronRight, Clock3, Download, Flame, Heart, Lightbulb, Mic2,
  Share2, Sparkles, Volume2, X, Zap,
} from 'lucide-react';
import { Badge, Button } from '../components/ui';
import bimpe from '../assets/bimpe-avatar.webp';
import { cn } from '../lib/cn';
import { PhraseAudio, ToneCoachView } from './Practice';

type MomentRoute = 'home' | 'chat' | 'plan' | 'cards' | 'rehearsal' | 'feedback' | 'cheat' | 'tone';
type MissionProps = { language: string; saved: boolean; onSavePhrase: () => void; onExit: () => void; onLanguageChange: (value: string) => void };
const suggestions = ['Meeting parents', 'Market bargaining', 'Greeting grandma', 'Wedding', 'Ordering food', 'Work colleague'];
const planChecks = ['Learn the phrases', 'Rehearse with the persona', 'Get your cheat card'];
const generalGuidance = [
  'Listen first and let your host lead the conversation.',
  'When unsure, begin respectfully; follow the other person’s lead.',
];
const phraseCards = [
  { phrase: 'Ẹ ṣé', meaning: 'Thank you (respectful).', verified: true },
  { phrase: '', meaning: '', verified: false },
  { phrase: '', meaning: '', verified: false },
  { phrase: '', meaning: '', verified: false },
  { phrase: '', meaning: '', verified: false },
  { phrase: '', meaning: '', verified: false },
];
const turnPrompts = ['Opening exchange', 'Getting acquainted', 'A little context', 'Continuing the visit', 'A moment to say thanks'];

export function MomentPrepExperience({ language, saved, onSavePhrase, onExit, onLanguageChange }: MissionProps) {
  const [route, setRoute] = useState<MomentRoute>('home');
  const [request, setRequest] = useState('');
  const [tone, setTone] = useState('Very respectful');
  const [duration, setDuration] = useState('20 minutes');
  const [chatStep, setChatStep] = useState(0);
  const [replies, setReplies] = useState<string[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [prepStep, setPrepStep] = useState(0);
  const [planProgress, setPlanProgress] = useState<number[]>([]);
  const [reminder, setReminder] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [slowAudio, setSlowAudio] = useState(false);
  const [turn, setTurn] = useState(0);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [responseReady, setResponseReady] = useState(false);
  const [textMode, setTextMode] = useState(false);
  const [typedResponse, setTypedResponse] = useState('');
  const [hintOpen, setHintOpen] = useState(false);
  const [hintTurns, setHintTurns] = useState<number[]>([]);
  const [shareMessage, setShareMessage] = useState('');
  const touchStart = useRef<number | null>(null);
  const recordingTimer = useRef<number | null>(null);
  const recordingActive = useRef(false);
  const responseInput = useRef<HTMLInputElement>(null);
  const isParentsScenario = /parent/i.test(request);
  const missionTitle = isParentsScenario ? 'Meet the parents' : request || 'Your moment';
  const personaName = isParentsScenario ? 'Mrs Ogunbiyi' : 'Conversation partner';
  const personaContext = isParentsScenario ? 'Tolu’s mother · A five-turn rehearsal' : 'A five-turn scripted practice';

  useEffect(() => {
    if (!preparing) return;
    let next = 0;
    const timer = window.setInterval(() => {
      next += 1;
      setPrepStep(next);
      if (next >= 3) {
        window.clearInterval(timer);
        window.setTimeout(() => { setPreparing(false); setRoute('plan'); }, 420);
      }
    }, 560);
    return () => window.clearInterval(timer);
  }, [preparing]);
  useEffect(() => () => { if (recordingTimer.current) window.clearTimeout(recordingTimer.current); }, []);

  const beginChat = (prompt: string) => {
    setRequest(prompt.trim() || 'I’d like help preparing for a conversation.');
    setReplies([]); setChatStep(0); setPreparing(false); setPrepStep(0);
    setRoute('chat');
  };
  const chooseChatAnswer = (value: string) => {
    setReplies((messages) => [...messages, value]);
    if (chatStep === 0) { setTone(value); setChatStep(1); }
    else { setDuration(value); setPreparing(true); }
  };
  const beginRecording = () => {
    if (recordingActive.current || responseReady) return;
    recordingActive.current = true;
    setIsRecording(true);
    recordingTimer.current = window.setTimeout(() => { recordingActive.current = false; setIsRecording(false); setResponseReady(true); setTranscript((items) => [...items, 'Simulated response — no audio captured.']); }, 1450);
  };
  const stopRecording = () => {
    if (!recordingActive.current) return;
    if (recordingTimer.current) window.clearTimeout(recordingTimer.current);
    recordingActive.current = false;
    setIsRecording(false); setResponseReady(true); setTranscript((items) => [...items, 'Simulated response — no audio captured.']);
  };
  const submitResponse = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!typedResponse.trim()) return;
    setTranscript((items) => [...items, typedResponse.trim()]);
    moveToNextTurn();
  };
  const moveToNextTurn = () => {
    if (turn >= 4) { setResponseReady(false); setIsRecording(false); setRoute('feedback'); return; }
    setTurn((value) => value + 1); setResponseReady(false); setIsRecording(false); recordingActive.current=false; setTypedResponse(''); setHintOpen(false); setTextMode(false);
  };
  const revealHint = () => {
    setHintOpen((open) => !open);
    if (!hintTurns.includes(turn)) setHintTurns((items) => [...items, turn]);
  };
  const downloadCheatCard = () => {
    const canvas = renderCheatCardCanvas(language, missionTitle);
    const link = document.createElement('a');
    link.download = `ede-${missionTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-cheat-card.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setShareMessage('Your pocket card is saved as an image.');
  };
  const shareCard = async () => {
    const canvas = renderCheatCardCanvas(language, missionTitle);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) { setShareMessage('Use Save image to keep a copy of your card.'); return; }
    const file = new File([blob], `ede-${missionTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-cheat-card.png`, { type: 'image/png' });
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `Ede · ${missionTitle}`, text: `My Ede pocket phrase card for ${missionTitle.toLowerCase()}.` });
        setShareMessage('Shared your pocket card.');
      } else if (navigator.share) {
        await navigator.share({ title: `Ede · ${missionTitle}`, text: `${language === 'Yorùbá' ? 'Ẹ ṣé — Thank you (respectful). ' : ''}A pocket phrase card from Ede. Save the image to view all six cards.` });
        setShareMessage('Shared your pocket card.');
      } else {
        await navigator.clipboard.writeText(`Ede · ${missionTitle}${language === 'Yorùbá' ? ' — Ẹ ṣé: Thank you (respectful).' : ` — Reviewed ${language} phrases are pending.`}`);
        setShareMessage('Card details copied. Use Save image for the picture.');
      }
    } catch {
      setShareMessage('Sharing was cancelled. Your card is ready to save instead.');
    }
  };

  if (route === 'tone') return <ToneCoachView onBack={() => setRoute('cards')} onNext={() => { setCardIndex((index) => Math.min(5,index+1)); setRoute('cards'); }} />;

  return <main className="app-canvas moment-canvas"><div className="moment-frame">
    <header className="moment-topbar"><button className="moment-back" onClick={route === 'home' ? onExit : () => setRoute(route === 'chat' ? 'home' : route === 'plan' ? 'chat' : route === 'cards' ? 'plan' : route === 'rehearsal' ? 'cards' : route === 'feedback' ? 'rehearsal' : 'feedback')} aria-label={route === 'home' ? 'Close moment prep' : 'Go back'}>{route === 'home' ? <X size={18}/> : <ArrowLeft size={19}/>}</button><a className="brand moment-brand" href="#moment"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></a><div className="moment-top-right"><span><Flame size={14} fill="currentColor"/> 6</span><span><Zap size={13} fill="currentColor"/> 1,240</span></div></header>

    {route === 'home' && <section className="bimpe-home-screen"><div className="bimpe-welcome"><div className="bimpe-intro-avatar"><img src={bimpe} alt="Bimpe"/><span className="bimpe-online"/></div><span className="bimpe-welcome-label">YOUR PRACTICE PARTNER</span><h1>What moment are<br/>you preparing for?</h1><p>Tell me a little about it. We’ll get you ready together.</p></div><form className="moment-prompt-form" onSubmit={(event) => { event.preventDefault(); beginChat(request); }}><label htmlFor="moment-prompt">YOUR MOMENT</label><textarea id="moment-prompt" rows={3} value={request} onChange={(event) => setRequest(event.target.value)} placeholder="I’m meeting someone important…"/><div className="moment-form-footer"><label className="moment-language"><span>LEARNING</span><select value={language} aria-label="Select learning language" onChange={(event)=>onLanguageChange(event.target.value)}>{['Yorùbá','Igbo','Hausa','Nigerian Pidgin'].map((item)=><option key={item} value={item}>{item}</option>)}</select><ChevronRight size={14}/></label><button type="submit" className="moment-send" disabled={!request.trim()} aria-label="Start preparing"><ArrowRight size={19}/></button></div></form><div className="suggested-moments"><div className="moment-section-head"><span>OR PICK A MOMENT</span><small>Tap to start</small></div><div className="moment-chip-grid">{suggestions.map((item) => <button key={item} onClick={() => beginChat(item)}>{item}<ChevronRight size={13}/></button>)}</div></div><button className="just-chat-link" onClick={() => beginChat(request || 'I’d like help preparing for a conversation.')}><span><Sparkles size={15}/></span><span><strong>Just chat with Bimpe</strong><small>We can figure out the moment together.</small></span><ArrowRight size={16}/></button><div className="recent-missions"><div className="moment-section-head"><span>RECENT MISSIONS</span><small>Your practice, picked up</small></div><button onClick={() => beginChat('Meeting parents')}><span className="recent-mission-mark"><Heart size={15}/></span><span><strong>Meet the parents</strong><small>Yorùbá · Ready to continue</small></span><ChevronRight size={16}/></button></div></section>}

    {route === 'chat' && <section className="moment-chat-screen"><div className="moment-chat-header"><div className="chat-bimpe-avatar"><img src={bimpe} alt="Bimpe"/><span/></div><div><strong>Bimpe</strong><small>Your patient practice partner</small></div><Badge tone="green">HERE WITH YOU</Badge></div><div className="chat-scroll-area"><div className="moment-chat-date">LET’S PREPARE, TOGETHER</div><div className="moment-chat-message chat-learner"><span>{request}</span></div><div className="moment-chat-message chat-bimpe"><img src={bimpe} alt=""/><span>Nice. We’ll make a little room to prepare.</span></div>{replies.map((reply,index)=><div className="moment-chat-message chat-learner" key={`${reply}-${index}`}><span>{reply}</span></div>)}{!preparing && <div className="chat-question-wrap" key={chatStep}><div className="moment-chat-message chat-bimpe"><img src={bimpe} alt=""/><span>{chatStep === 0 ? 'How formal should it be?' : 'How long do you have?'}</span></div><div className="chat-answer-chips">{(chatStep === 0 ? ['Very respectful', 'Relaxed'] : ['10 minutes', '20 minutes', '30 minutes']).map((item) => <button key={item} onClick={() => chooseChatAnswer(item)}>{item}<ArrowRight size={13}/></button>)}</div></div>}{preparing && <div className="chat-prep-card"><span className="prep-orbit"><Sparkles size={16}/></span><div><strong>Putting your mission together</strong><small>A little plan, made just for this moment.</small></div><div className="prep-steps">{['Choosing phrases', 'Adding etiquette', 'Setting up your rehearsal'].map((label,index)=><span key={label} className={cn(index < prepStep && 'prep-step-done', index === prepStep && 'prep-step-active')}><i>{index < prepStep ? <Check size={11}/> : <span/>}</i>{label}</span>)}</div></div>}</div><div className="chat-compose-hint"><span><img src={bimpe} alt=""/>Two little questions, then we’ll make your plan.</span><span>Just for you</span></div></section>}

    {route === 'plan' && <section className="mission-plan-screen"><div className="mission-plan-heading"><Badge tone="purple" icon={<Sparkles size={12}/>}>YOUR MOMENT, MADE READY</Badge><h1>{isParentsScenario?<>Meet the<br/><span>parents.</span></>:<span>{missionTitle}</span>}</h1><p>A little preparation for a meaningful hello. You have {duration.toLowerCase()} to get ready.</p></div><div className="mission-meta"><span><BookOpen size={15}/><strong>6</strong> phrases</span><i/><span><Clock3 size={15}/><strong>12</strong> minutes</span><i/><span><span className="calendar-day">SAT</span><strong>4:00 pm</strong></span></div><section className="mission-checklist-card"><div className="mission-plan-section-head"><div><span className="moment-eyebrow">YOUR THREE LITTLE STEPS</span><h2>A plan that feels doable.</h2></div><span className="mission-check-count">{planProgress.length}/3</span></div><div className="mission-checklist">{planChecks.map((item,index)=>{ const done=planProgress.includes(index); return <button key={item} className={cn('mission-check-row',done&&'mission-check-done')} onClick={()=>setPlanProgress((items)=>done?items.filter((n)=>n!==index):[...items,index])}><span>{done&&<Check size={14}/>}</span><strong>{item}</strong><small>{index===0?'A few helpful words':index===1?'Practise it like a real chat':'Keep your phrases close'}</small><i>{index+1}</i></button>;})}</div></section><section className="mission-etiquette"><div className="etiquette-top"><span><Sparkles size={15}/></span><div><small>GENERAL GUIDANCE</small><h2>A gentle reminder</h2></div></div><ul>{generalGuidance.map((tip)=><li key={tip}><CheckCircle2 size={15}/><span>{tip}</span></li>)}</ul></section><button className={cn('mission-reminder',reminder&&'reminder-active')} onClick={()=>setReminder(!reminder)} aria-pressed={reminder}><span className="reminder-icon"><Bell size={16}/></span><span><strong>Remind me on Saturday</strong><small>{reminder?'Your reminder is on':'A gentle nudge before you go'}</small></span><i className="toggle-track"><b/></i></button><Button className="mission-start" onClick={()=>{setCardIndex(0);setRoute('cards');}}>Start mission <ArrowRight size={17}/></Button><p className="general-note">Guidance is general; follow your host’s lead.</p></section>}

    {route === 'cards' && <section className="phrase-card-screen"><div className="phrase-card-progress-head"><div><span className="moment-eyebrow">YOUR MISSION PHRASES</span><h1>A phrase at a time.</h1></div><span>{cardIndex+1} <i>/</i> 6</span></div><div className="mission-card-progress-dots" aria-label={`Phrase ${cardIndex+1} of 6`}>{phraseCards.map((_,index)=><i key={index} className={cn(index===cardIndex&&'dot-active',index<cardIndex&&'dot-done')}/>)}</div><div className="swipe-hint"><ChevronLeft size={13}/> Swipe to move between cards <ChevronRight size={13}/></div><article className="mission-phrase-card" onTouchStart={(event)=>{touchStart.current=event.touches[0]?.clientX??null;}} onTouchEnd={(event)=>{if(touchStart.current===null)return;const delta=(event.changedTouches[0]?.clientX??touchStart.current)-touchStart.current;if(Math.abs(delta)>55)setCardIndex((value)=>Math.max(0,Math.min(5,value+(delta<0?1:-1))));touchStart.current=null;}}><span className="phrase-card-index">PHRASE {String(cardIndex+1).padStart(2,'0')} · {phraseCards[cardIndex]?.verified&&language==='Yorùbá'?'YORÙBÁ':language.toUpperCase()}</span>{phraseCards[cardIndex]?.verified&&language==='Yorùbá'?<><strong className="mission-phrase-word" lang="yo">Ẹ ṣé</strong><p className="mission-phrase-meaning">Thank you (respectful).</p><div className="mission-card-tone"><span><b>Ẹ</b> MID TONE</span><i>→</i><span><b>ṣé</b> HIGH TONE</span></div><div className="mission-phrase-audio"><PhraseAudio slow={slowAudio} onSlow={()=>setSlowAudio(!slowAudio)}/><small>Device voice preview · native sample not supplied</small></div><div className="mission-etiquette-note"><Sparkles size={14}/><span><strong>Respectful wording</strong><small>The reviewed meaning identifies this phrase as respectful.</small></span></div></>:<div className="mission-phrase-pending"><span><BookOpen size={22}/></span><strong>Phrase content awaiting review</strong><p>This card will appear when the approved phrase bank is added.</p></div>}<span className="mission-card-source">ONE PHRASE · KEEP IT CLOSE</span></article><div className="phrase-practice-row"><Button variant="secondary" onClick={()=>setRoute('tone')}><Mic2 size={15}/> Practise saying it</Button><Button onClick={()=>{if(cardIndex<5)setCardIndex(cardIndex+1);else{setTurn(0);setTranscript([]);setRoute('rehearsal');}}}>Got it <Check size={15}/></Button></div><button className="phrase-skip" onClick={()=>{if(cardIndex<5)setCardIndex(cardIndex+1);else{setTurn(0);setTranscript([]);setRoute('rehearsal');}}}>Next phrase <ArrowRight size={13}/></button></section>}

    {route === 'rehearsal' && <section className="rehearsal-screen"><div className="rehearsal-topline"><div><span className="moment-eyebrow">YOUR PRACTICE VISIT</span><h1>{isParentsScenario?`Meet ${personaName}.`:`Prepare for ${missionTitle}.`}</h1><p>{personaContext}</p></div><span className="rehearsal-turn-count">{turn+1}<i>/</i>5</span></div><div className="rehearsal-scene"><span className="scene-icon"><Heart size={16}/></span><span>You’re meeting someone important. Take a breath; this is just practice.</span></div><div className="script-source-note"><span className="source-info">i</span><span>The reviewed five-turn script isn’t in the project yet. No unverified lines are shown.</span></div><div className="conversation-transcript">{transcript.map((line,index)=><div className="transcript-learner" key={`${line}-${index}`}><span>{line}</span></div>)}<div className="persona-line"><span className="persona-initials" aria-label={personaName}>{isParentsScenario?'MO':'CP'}</span><div className="persona-bubble"><span className="persona-name">{personaName.toUpperCase()} · TURN {turn+1}</span><strong>{turnPrompts[turn]}</strong><p>Reviewed {language} line awaiting the approved rehearsal script.</p><small>English translation not supplied.</small></div></div></div>{hintOpen&&<div className="rehearsal-hint"><span><Lightbulb size={15}/></span><p><strong>A little phrase to keep close</strong><br/>{language==='Yorùbá'?<><b lang="yo">Ẹ ṣé</b> · Thank you (respectful). Use only when a thank-you fits.</>:`No reviewed ${language} phrase has been supplied for this turn.`}</p><button onClick={()=>setHintOpen(false)} aria-label="Close hint"><X size={14}/></button></div>}{textMode?<form className="rehearsal-text-fallback" onSubmit={submitResponse}><label htmlFor="rehearsal-reply">Type your response</label><div><input id="rehearsal-reply" ref={responseInput} value={typedResponse} onChange={(event)=>setTypedResponse(event.target.value)} placeholder="Write it in your own words…"/><button type="submit" disabled={!typedResponse.trim()} aria-label="Submit response"><ArrowRight size={17}/></button></div><small>Typed demo only. No voice is retained.</small></form>:<div className="rehearsal-controls"><button className={cn('rehearsal-mic',isRecording&&'rehearsal-mic-live',responseReady&&'rehearsal-mic-done')} onClick={(event)=>{if(event.detail===0){if(isRecording)stopRecording();else beginRecording();}}} onPointerDown={beginRecording} onPointerUp={stopRecording} onPointerCancel={stopRecording} disabled={responseReady}>{isRecording?<span className="mic-stop"/>:responseReady?<Check size={19}/>:<Mic2 size={20}/>}</button><span><strong>{isRecording?'Listening for a moment…':responseReady?'Your demo turn is ready':'Hold to speak'}</strong><small>{responseReady?'Continue when you’re ready':'Simulated practice · no speech recognition'}</small></span><button className="rehearsal-hint-button" onClick={revealHint}><Lightbulb size={15}/> Hint{hintTurns.length>0&&<i>{hintTurns.length}</i>}</button></div>}<div className="rehearsal-bottom-actions"><button onClick={()=>setTextMode(!textMode)}>{textMode?<Mic2 size={14}/>:<span className="keyboard-icon">⌨</span>}{textMode?'Use microphone demo':'Type instead'}</button>{responseReady&&<Button onClick={moveToNextTurn}>{turn===4?'Finish rehearsal':'Next turn'} <ArrowRight size={15}/></Button>}</div></section>}

    {route === 'feedback' && <section className="rehearsal-feedback-screen"><div className="feedback-score-orbit"><div className="feedback-score"><span>ESTIMATED SCORE</span><strong>84</strong><small>/100</small></div><span className="score-spark score-spark-a">✦</span><span className="score-spark score-spark-b">✳</span></div><Badge tone="green" icon={<Check size={12}/>}>REHEARSAL COMPLETE</Badge><h1>You showed up<br/>beautifully.</h1><div className="feedback-meta-grid"><div><strong>5/5</strong><small>turns completed</small></div><div><strong>{hintTurns.length}</strong><small>hints used</small></div></div><section className="feedback-notes"><article className="went-well"><span><Check size={15}/></span><div><strong>What went well</strong><p>Your greeting was clear.</p><p>You said your name smoothly.</p></div></article><article className="one-fix"><span><Sparkles size={14}/></span><div><strong>One little thing to try</strong><p>{language==='Yorùbá'?<>Keep <b>ṣé</b> rising in <b lang="yo">Ẹ ṣé</b>.</>:'A language-specific correction needs an approved phrase sample.'}</p></div></article></section><div className="repeat-phrases"><span className="moment-eyebrow">TWO PHRASES TO REPEAT</span><div><button onClick={()=>{setCardIndex(0);setRoute('cards');}}><span lang={language==='Yorùbá'?'yo':undefined}>{language==='Yorùbá'?'Ẹ ṣé':'Reviewed phrase pending'}</span><small>{language==='Yorùbá'?'Thank you (respectful).':`No reviewed ${language} phrase supplied.`}</small>{language==='Yorùbá'?<Volume2 size={15}/>:<BookOpen size={15}/>}</button><button onClick={()=>{setCardIndex(1);setRoute('cards');}}><span>Phrase 2</span><small>Reviewed phrase pending PRD content.</small><BookOpen size={15}/></button></div></div><div className="feedback-actions"><Button variant="secondary" onClick={()=>{setTurn(0);setTranscript([]);setRoute('rehearsal');}}><RotateCcwIcon/> Try again</Button><Button onClick={()=>setRoute('cheat')}>Get my cheat card <ArrowRight size={15}/></Button></div></section>}

    {route === 'cheat' && <section className="cheat-card-screen"><div className="cheat-screen-heading"><Badge tone="purple" icon={<Sparkles size={12}/>}>YOUR POCKET REFERENCE</Badge><h1>Take a little<br/><span>confidence with you.</span></h1><p>{language==='Yorùbá'?'One verified phrase in this demo card; the rest await the reviewed PRD bank.':`No reviewed ${language} phrase content is available yet.`}</p></div><article className="pocket-card"><div className="pocket-card-top"><span className="pocket-logo">è</span><span>EDE <small>· YOUR POCKET PHRASES</small></span><span className="pocket-card-star">✦</span></div><div className="pocket-card-title"><span>MISSION CARD</span><h2>{missionTitle}</h2><p>{language} · {language==='Yorùbá'?'One reviewed sample, at your pace.':'Reviewed phrase content is pending.'}</p></div><div className="pocket-phrase-list">{phraseCards.map((item,index)=><div className="pocket-phrase-row" key={index}><span className="pocket-phrase-index">0{index+1}</span>{item.verified&&language==='Yorùbá'?<><div><strong lang="yo">Ẹ ṣé <small>Ẹ · MID　 ṣé · HIGH</small></strong><span>Thank you (respectful).</span></div><span className="pocket-tone-mark">↗</span></>:<div className="pocket-pending"><strong>Reviewed phrase pending</strong><span>Awaiting approved phrase and meaning</span></div>}</div>)}</div><div className="pocket-etiquette"><span><Sparkles size={14}/></span><div><small>GENERAL REMINDER</small><p>Listen first and let your host lead the conversation.</p></div></div><footer className="pocket-footer">SIX ESSENTIALS · <b>{language==='Yorùbá'?'1':'0'} REVIEWED {language.toUpperCase()} SAMPLES AVAILABLE</b></footer></article><div className="cheat-card-actions"><Button variant="secondary" onClick={downloadCheatCard}><Download size={15}/> Save image</Button><Button variant="secondary" onClick={shareCard}><Share2 size={15}/> Share</Button>{language==='Yorùbá'?<Button className={saved?'cheat-saved':''} onClick={()=>{if(!saved)onSavePhrase();setShareMessage(saved?'Ẹ ṣé is already in your Phrasebook.':'Ẹ ṣé added to your Phrasebook.');}}>{saved?<Check size={15}/>:<BookOpen size={15}/>} {saved?'Added to Phrasebook':'Add Ẹ ṣé to Phrasebook'}</Button>:<Button disabled><BookOpen size={15}/> Phrasebook phrase pending</Button>}</div>{shareMessage&&<div className="cheat-action-toast" role="status"><Check size={14}/>{shareMessage}<button onClick={()=>setShareMessage('')} aria-label="Dismiss">×</button></div>}<button className="cheat-return" onClick={onExit}>Back to Ede <ChevronRight size={14}/></button></section>}

    <footer className="moment-experience-footer"><span><img src={bimpe} alt=""/>One little step at a time, Femi.</span>{route!=='home'&&route!=='feedback'&&route!=='cheat'&&<span>{language} · {tone}</span>}</footer>
  </div></main>;
}

function renderCheatCardCanvas(language: string, missionTitle: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#9144C7'; ctx.fillRect(0, 0, canvas.width, 270);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px Nunito, sans-serif'; ctx.fillText('è  Ede', 74, 95);
  ctx.font = 'bold 24px Inter, sans-serif'; ctx.fillStyle = '#f1e5fa'; ctx.fillText('YOUR POCKET CHEAT CARD', 78, 152);
  ctx.font = 'bold 48px Nunito, sans-serif'; ctx.fillStyle = '#ffffff'; ctx.fillText(missionTitle, 74, 222, 920);
  let y = 330;
  phraseCards.forEach((item, index) => {
    ctx.fillStyle = '#faf7fc'; ctx.beginPath(); ctx.roundRect(64, y, 952, 135, 24); ctx.fill();
    ctx.fillStyle = '#b96de8'; ctx.font = 'bold 22px Inter, sans-serif'; ctx.fillText(String(index + 1).padStart(2, '0'), 92, y + 44);
    if (item.verified && language === 'Yorùbá') {
      ctx.fillStyle = '#202027'; ctx.font = 'bold 44px "Noto Sans", sans-serif'; ctx.fillText(item.phrase, 158, y + 61);
      ctx.fillStyle = '#777782'; ctx.font = '24px Inter, sans-serif'; ctx.fillText(item.meaning, 158, y + 102);
    } else {
      ctx.fillStyle = '#918999'; ctx.font = 'bold 23px Inter, sans-serif'; ctx.fillText('Reviewed phrase pending', 158, y + 58);
      ctx.font = '18px Inter, sans-serif'; ctx.fillText('Awaiting approved PRD phrase and meaning', 158, y + 96);
    }
    y += 151;
  });
  ctx.fillStyle = '#f1e5fa'; ctx.beginPath(); ctx.roundRect(64, 1260, 952, 175, 24); ctx.fill();
  ctx.fillStyle = '#9144C7'; ctx.font = 'bold 22px Inter, sans-serif'; ctx.fillText('A GENERAL REMINDER', 94, 1308);
  ctx.fillStyle = '#514958'; ctx.font = '25px Inter, sans-serif'; ctx.fillText('Listen first and let your host lead the conversation.', 94, 1360);
  ctx.fillText('Use a respectful tone; follow the other person’s lead.', 94, 1403);
  ctx.fillStyle = '#918899'; ctx.font = '18px Inter, sans-serif'; ctx.fillText(`Sample content card · verified ${language} phrases: ${language === 'Yorùbá' ? '1' : '0'} of 6`, 76, 1520);
  return canvas;
}

function RotateCcwIcon(){return <span className="retry-symbol" aria-hidden="true">↺</span>;}
