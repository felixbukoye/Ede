import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft, ArrowRight, Bell, BookOpen, Check,
  ChevronRight, Clock3, Download, Lightbulb, Mic2,
  Info, MessageCircle, Share2, X,
} from 'lucide-react';
import { Badge, Button } from '../components/ui';
import bimpe from '../assets/bimpe-avatar.webp';
import { cn } from '../lib/cn';
import { PhraseAudio, ToneCoachView } from './Practice';

type MomentRoute = 'home' | 'chat' | 'plan' | 'cards' | 'rehearsal' | 'feedback' | 'cheat' | 'tone';
type MissionProps = { language: string; saved: boolean; onSavePhrase: () => void; onExit: () => void; onLanguageChange: (value: string) => void };
const planChecks = ['Review available phrases', 'Open the demo rehearsal', 'View content status'];
const phraseCards = [{ phrase: 'Ẹ ṣé', meaning: 'Thank you (respectful).', verified: true }];
const turnPrompts = ['Turn 1', 'Turn 2', 'Turn 3', 'Turn 4', 'Turn 5'];

export function MomentPrepExperience({ language, saved, onSavePhrase, onExit, onLanguageChange }: MissionProps) {
  const [route, setRoute] = useState<MomentRoute>('home');
  const [request, setRequest] = useState('');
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
  const recordingTimer = useRef<number | null>(null);
  const recordingActive = useRef(false);
  const responseInput = useRef<HTMLInputElement>(null);
  const missionTitle = request || 'Conversation practice';
  const personaName = 'Practice partner';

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
    setRequest(prompt.trim() || 'Conversation practice');
    setReplies([]); setChatStep(0); setPreparing(false); setPrepStep(0);
    setRoute('chat');
  };
  const chooseChatAnswer = (value: string) => {
    setReplies((messages) => [...messages, value]);
    if (chatStep === 0) { setChatStep(1); }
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
        await navigator.share({ title: `Ede · ${missionTitle}`, text: `${language === 'Yorùbá' ? 'Ẹ ṣé — Thank you (respectful). ' : ''}A pocket phrase card from Ede.` });
        setShareMessage('Shared your pocket card.');
      } else {
        await navigator.clipboard.writeText(`Ede · ${missionTitle}${language === 'Yorùbá' ? ' — Ẹ ṣé: Thank you (respectful).' : ` — Reviewed ${language} phrases are pending.`}`);
        setShareMessage('Card details copied. Use Save image for the picture.');
      }
    } catch {
      setShareMessage('Sharing was cancelled. Your card is ready to save instead.');
    }
  };

  if (route === 'tone') return <ToneCoachView onBack={() => setRoute('cards')} onNext={() => setRoute('cards')} />;

  return <main className="app-canvas moment-canvas"><div className="moment-frame">
    <header className="moment-topbar"><button className="moment-back" onClick={route === 'home' ? onExit : () => setRoute(route === 'chat' ? 'home' : route === 'plan' ? 'chat' : route === 'cards' ? 'plan' : route === 'rehearsal' ? 'cards' : route === 'feedback' ? 'rehearsal' : 'feedback')} aria-label={route === 'home' ? 'Close moment prep' : 'Go back'}>{route === 'home' ? <X size={18}/> : <ArrowLeft size={19}/>}</button><span className="brand moment-brand"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></span></header>

    {route === 'home' && <section className="bimpe-home-screen"><div className="bimpe-welcome"><div className="bimpe-intro-avatar"><img src={bimpe} alt="Bimpe"/><span className="bimpe-online"/></div><span className="bimpe-welcome-label">YOUR PRACTICE PARTNER</span><h1>What do you want<br/>to practise?</h1><p>Describe the conversation you want to practise.</p></div><form className="moment-prompt-form" onSubmit={(event) => { event.preventDefault(); beginChat(request); }}><label htmlFor="moment-prompt">YOUR MOMENT</label><textarea id="moment-prompt" rows={3} value={request} onChange={(event) => setRequest(event.target.value)} placeholder="I’m meeting someone important…"/><div className="moment-form-footer"><label className="moment-language"><span>LEARNING</span><select value={language} aria-label="Select learning language" onChange={(event)=>onLanguageChange(event.target.value)}>{['Yorùbá','Igbo','Hausa','Nigerian Pidgin'].map((item)=><option key={item} value={item}>{item}</option>)}</select><ChevronRight size={14}/></label><button type="submit" className="moment-send" disabled={!request.trim()} aria-label="Start preparing"><ArrowRight size={19}/></button></div></form><button className="just-chat-link" onClick={() => beginChat(request || 'Conversation practice')}><span><MessageCircle size={15}/></span><span><strong>Chat with Bimpe</strong><small>English demo chat · no AI response generation</small></span><ArrowRight size={16}/></button></section>}

    {route === 'chat' && <section className="moment-chat-screen"><div className="moment-chat-header"><div className="chat-bimpe-avatar"><img src={bimpe} alt="Bimpe"/><span/></div><div><strong>Bimpe</strong><small>Scripted demo · no AI</small></div></div><div className="chat-scroll-area"><div className="moment-chat-date">PREPARATION DEMO</div><div className="moment-chat-message chat-learner"><span>{request}</span></div><div className="moment-chat-message chat-bimpe"><img src={bimpe} alt=""/><span>Thanks. This demo can show the preparation steps; approved script content is pending.</span></div>{replies.map((reply,index)=><div className="moment-chat-message chat-learner" key={`${reply}-${index}`}><span>{reply}</span></div>)}{!preparing && <div className="chat-question-wrap" key={chatStep}><div className="moment-chat-message chat-bimpe"><img src={bimpe} alt=""/><span>{chatStep === 0 ? 'What tone would you like to practise?' : 'How much time do you have?'}</span></div><div className="chat-answer-chips">{(chatStep === 0 ? ['Formal', 'Casual'] : ['10 minutes', '20 minutes', '30 minutes']).map((item) => <button key={item} onClick={() => chooseChatAnswer(item)}>{item}<ArrowRight size={13}/></button>)}</div></div>}{preparing && <div className="chat-prep-card"><span className="prep-orbit"><BookOpen size={16}/></span><div><strong>Preparing demo</strong><small>Approved script content is still pending.</small></div><div className="prep-steps">{['Checking phrase status', 'Checking guidance status', 'Opening the rehearsal demo'].map((label,index)=><span key={label} className={cn(index < prepStep && 'prep-step-done', index === prepStep && 'prep-step-active')}><i>{index < prepStep ? <Check size={11}/> : <span/>}</i>{label}</span>)}</div></div>}</div></section>}

    {route === 'plan' && <section className="mission-plan-screen"><div className="mission-plan-heading"><Badge tone="purple" icon={<BookOpen size={12}/>}>YOUR MOMENT, MADE READY</Badge><h1>{missionTitle}</h1><p>Demo preparation · {duration.toLowerCase()}.</p></div><div className="mission-meta"><span><BookOpen size={15}/><strong>{language==='Yorùbá'?'1':'0'}</strong> reviewed phrases</span><i/><span><Clock3 size={15}/><strong>{duration.replace(' minutes','')}</strong> minutes</span></div><section className="mission-checklist-card"><div className="mission-plan-section-head"><div><span className="moment-eyebrow">PLAN</span><h2>Preparation steps</h2></div><span className="mission-check-count">{planProgress.length}/3</span></div><div className="mission-checklist">{planChecks.map((item,index)=>{ const done=planProgress.includes(index); return <button key={item} className={cn('mission-check-row',done&&'mission-check-done')} onClick={()=>setPlanProgress((items)=>done?items.filter((n)=>n!==index):[...items,index])}><span>{done&&<Check size={14}/>}</span><strong>{item}</strong><small>{index===0?(language==='Yorùbá'?'One reviewed phrase is available.':'Reviewed phrase content pending.') : index===1?'Simulated rehearsal. No voice analysis.':'Approved scenario guidance pending.'}</small><i>{index+1}</i></button>;})}</div></section><section className="mission-etiquette"><div className="etiquette-top"><span><Info size={15}/></span><div><small>CONTENT STATUS</small><h2>Guidance pending review</h2></div></div><p>Approved scenario guidance is not available in this demo.</p></section><button className={cn('mission-reminder',reminder&&'reminder-active')} onClick={()=>setReminder(!reminder)} aria-pressed={reminder}><span className="reminder-icon"><Bell size={16}/></span><span><strong>Remind me on Saturday</strong><small>{reminder?'Reminder enabled for this demo':'Reminder not set'}</small></span><i className="toggle-track"><b/></i></button><Button className="mission-start" onClick={()=>{setCardIndex(0);setRoute('cards');}}>Start mission <ArrowRight size={17}/></Button></section>}

    {route === 'cards' && <section className="phrase-card-screen"><div className="phrase-card-progress-head"><div><span className="moment-eyebrow">REVIEWED SAMPLE</span><h1>Phrase</h1></div></div><article className="mission-phrase-card" ><span className="phrase-card-index">PHRASE {String(cardIndex+1).padStart(2,'0')} · {phraseCards[cardIndex]?.verified&&language==='Yorùbá'?'YORÙBÁ':language.toUpperCase()}</span>{phraseCards[cardIndex]?.verified&&language==='Yorùbá'?<><strong className="mission-phrase-word" lang="yo">Ẹ ṣé</strong><p className="mission-phrase-meaning">Thank you (respectful).</p><div className="mission-phrase-audio"><PhraseAudio slow={slowAudio} onSlow={()=>setSlowAudio(!slowAudio)}/><small>Device voice preview · no native audio supplied</small></div></>:<div className="mission-phrase-pending"><span><BookOpen size={22}/></span><strong>Phrase content awaiting review</strong><p>This card will appear when the approved phrase bank is added.</p></div>}</article><div className="phrase-practice-row"><Button variant="secondary" onClick={()=>setRoute('tone')}><Mic2 size={15}/> Practise saying it</Button><Button onClick={()=>{setTurn(0);setTranscript([]);setRoute('rehearsal');}}>Got it <Check size={15}/></Button></div></section>}

    {route === 'rehearsal' && <section className="rehearsal-screen"><div className="rehearsal-topline"><div><span className="moment-eyebrow">DEMO REHEARSAL</span><h1>{`Prepare for ${missionTitle}.`}</h1></div><span className="rehearsal-turn-count">{turn+1}<i>/</i>5</span></div><div className="script-source-note"><span className="source-info">i</span><span>Approved script content is pending. Microphone input is simulated.</span></div><div className="conversation-transcript">{transcript.map((line,index)=><div className="transcript-learner" key={`${line}-${index}`}><span>{line}</span></div>)}<div className="persona-line"><span className="persona-initials" aria-hidden="true">DP</span><div className="persona-bubble"><span className="persona-name">{personaName.toUpperCase()} · {turnPrompts[turn]}</span></div></div></div>{hintOpen&&<div className="rehearsal-hint"><span><Lightbulb size={15}/></span><p><strong>Reviewed phrase</strong><br/>{language==='Yorùbá'?<><b lang="yo">Ẹ ṣé</b> · Thank you (respectful). </>:`No reviewed ${language} phrase has been supplied for this turn.`}</p><button onClick={()=>setHintOpen(false)} aria-label="Close hint"><X size={14}/></button></div>}{textMode?<form className="rehearsal-text-fallback" onSubmit={submitResponse}><label htmlFor="rehearsal-reply">Type your response</label><div><input id="rehearsal-reply" ref={responseInput} value={typedResponse} onChange={(event)=>setTypedResponse(event.target.value)} placeholder="Write it in your own words…"/><button type="submit" disabled={!typedResponse.trim()} aria-label="Submit response"><ArrowRight size={17}/></button></div><small>Typed demo only. No voice is retained.</small></form>:<div className="rehearsal-controls"><button className={cn('rehearsal-mic',isRecording&&'rehearsal-mic-live',responseReady&&'rehearsal-mic-done')} onClick={(event)=>{if(event.detail===0){if(isRecording)stopRecording();else beginRecording();}}} onPointerDown={beginRecording} onPointerUp={stopRecording} onPointerCancel={stopRecording} disabled={responseReady}>{isRecording?<span className="mic-stop"/>:responseReady?<Check size={19}/>:<Mic2 size={20}/>}</button><span><strong>{isRecording?'Demo turn in progress…':responseReady?'Your demo turn is ready':'Hold to speak'}</strong><small>{responseReady?'Continue when you’re ready':'Simulated practice · no speech recognition'}</small></span><button className="rehearsal-hint-button" onClick={revealHint}><Lightbulb size={15}/> Hint{hintTurns.length>0&&<i>{hintTurns.length}</i>}</button></div>}<div className="rehearsal-bottom-actions"><button onClick={()=>setTextMode(!textMode)}>{textMode?<Mic2 size={14}/>:<span className="keyboard-icon">⌨</span>}{textMode?'Use microphone demo':'Type instead'}</button>{responseReady&&<Button onClick={moveToNextTurn}>{turn===4?'Finish rehearsal':'Next turn'} <ArrowRight size={15}/></Button>}</div></section>}

    {route === 'feedback' && <section className="rehearsal-feedback-screen"><Badge tone="green">DEMO</Badge><h1>Rehearsal complete.</h1><div className="feedback-meta-grid"><div><strong>5/5</strong><small>turns completed</small></div><div><strong>{hintTurns.length}</strong><small>hints used</small></div></div><p className="simulation-note">Demo only · no speech was analysed.</p><div className="feedback-actions"><Button variant="secondary" onClick={()=>{setTurn(0);setTranscript([]);setRoute('rehearsal');}}><RotateCcwIcon/> Try again</Button><Button onClick={()=>setRoute('cheat')}>Get my cheat card <ArrowRight size={15}/></Button></div></section>}

    {route === 'cheat' && <section className="cheat-card-screen"><div className="cheat-screen-heading"><Badge tone="purple" icon={<BookOpen size={12}/>}>YOUR POCKET REFERENCE</Badge><h1>Pocket phrase</h1><p>{language==='Yorùbá'?'One reviewed phrase is available.':`Reviewed ${language} content is pending.`}</p></div><article className="pocket-card"><div className="pocket-card-top"><span className="pocket-logo">è</span><span>EDE <small>· YOUR POCKET PHRASES</small></span></div><div className="pocket-card-title"><span>PHRASE CARD</span><h2>{missionTitle}</h2><p>{language} · {language==='Yorùbá'?'1 reviewed sample':'Content pending'}</p></div><div className="pocket-phrase-list">{phraseCards.map((item,index)=><div className="pocket-phrase-row" key={index}><span className="pocket-phrase-index">0{index+1}</span>{item.verified&&language==='Yorùbá'?<><div><strong lang="yo">Ẹ ṣé</strong><span>Thank you (respectful).</span><small>Pronunciation guide pending review.</small></div></>:<div className="pocket-pending"><strong>Reviewed phrase pending</strong><span>Awaiting approved phrase and meaning</span></div>}</div>)}</div><footer className="pocket-footer">REVIEWED CONTENT · <b>{language==='Yorùbá'?'1':'0'} {language.toUpperCase()} SAMPLES AVAILABLE</b></footer></article><div className="cheat-card-actions"><Button variant="secondary" onClick={downloadCheatCard}><Download size={15}/> Save image</Button><Button variant="secondary" onClick={shareCard}><Share2 size={15}/> Share</Button>{language==='Yorùbá'?<Button className={saved?'cheat-saved':''} onClick={()=>{if(!saved)onSavePhrase();setShareMessage(saved?'Ẹ ṣé is already in your Phrasebook.':'Ẹ ṣé added to your Phrasebook.');}}>{saved?<Check size={15}/>:<BookOpen size={15}/>} {saved?'Added to Phrasebook':'Add Ẹ ṣé to Phrasebook'}</Button>:<Button disabled><BookOpen size={15}/> Phrasebook phrase pending</Button>}</div>{shareMessage&&<div className="cheat-action-toast" role="status"><Check size={14}/>{shareMessage}<button onClick={()=>setShareMessage('')} aria-label="Dismiss">×</button></div>}<button className="cheat-return" onClick={onExit}>Back to Ede <ChevronRight size={14}/></button></section>}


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
  ctx.fillStyle = '#514958'; ctx.font = '25px Inter, sans-serif'; ctx.fillText('Approved guidance is not available in this demo.', 94, 1360);
  ctx.fillStyle = '#918899'; ctx.font = '18px Inter, sans-serif'; ctx.fillText(`Reviewed ${language} phrases: ${language === 'Yorùbá' ? '1' : '0'}`, 76, 1520);
  return canvas;
}

function RotateCcwIcon(){return <span className="retry-symbol" aria-hidden="true">↺</span>;}
