import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, CheckCheck, ChevronRight,
  Lightbulb, Mic2, Plus, Send, Sparkles, Volume2,
} from 'lucide-react';
import { Badge, Button } from '../components/ui';
import { PhraseAudio, REVIEWED_PHRASE } from './Practice';
import bimpe from '../assets/bimpe-avatar.webp';
import { cn } from '../lib/cn';

type Message = {
  id: number;
  from: 'bimpe' | 'learner';
  text: string;
  translation?: string;
  phrase?: boolean;
};

type Props = {
  language: string;
  level: string;
  saved: boolean;
  onSavePhrase: () => void;
  onReviewNow: () => void;
  onExit: () => void;
};

const starters = ['Let’s talk about my day', 'Help me greet someone', 'I want to practise a little'];
const reply = 'That sounds like a lovely place to begin. We can take it one little step at a time.';

export function OpenConversationExperience({ language, level, saved, onSavePhrase, onReviewNow, onExit }: Props) {
  const [route, setRoute] = useState<'chat' | 'words'>('chat');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>(() => {
    const opening: Message[] = [{ id: 1, from: 'bimpe', text: 'Hi Femi, I’m glad you’re here. What would you like to practise today?' }];
    if (language === 'Yorùbá') opening.push({ id: 2, from: 'bimpe', text: REVIEWED_PHRASE.phrase, translation: REVIEWED_PHRASE.meaning, phrase: true });
    return opening;
  });
  const [typing, setTyping] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [translationOpen, setTranslationOpen] = useState<number[]>([]);
  const [savedAll, setSavedAll] = useState(false);
  const typingTimer = useRef<number | null>(null);
  const recordTimer = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(3);
  const hasReviewedWord = language === 'Yorùbá';
  const reviewedSaved = saved || savedAll;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);
  useEffect(() => () => {
    if (typingTimer.current) window.clearTimeout(typingTimer.current);
    if (recordTimer.current) window.clearTimeout(recordTimer.current);
  }, []);

  const respond = (text: string) => {
    if (!text.trim() || typing) return;
    const trimmed = text.trim();
    setMessages((items) => [...items, { id: nextId.current++, from: 'learner', text: trimmed }]);
    setInput('');
    setHintOpen(false);
    setTyping(true);
    typingTimer.current = window.setTimeout(() => {
      setMessages((items) => [...items, { id: nextId.current++, from: 'bimpe', text: reply }]);
      setTyping(false);
    }, 950);
  };
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); respond(input); };
  const toggleTranslation = (id: number) => setTranslationOpen((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  const startRecording = () => {
    if (recording || typing) return;
    setRecording(true);
    recordTimer.current = window.setTimeout(() => {
      setRecording(false);
      respond('Voice practice turn (simulated; no audio captured).');
    }, 1450);
  };
  const stopRecording = () => {
    if (!recording) return;
    if (recordTimer.current) window.clearTimeout(recordTimer.current);
    setRecording(false);
    respond('Voice practice turn (simulated; no audio captured).');
  };
  const addAll = () => {
    if (hasReviewedWord && !reviewedSaved) onSavePhrase();
    setSavedAll(true);
  };

  return <main className="app-canvas conversation-canvas"><div className="conversation-frame">
    <header className="conversation-topbar">
      <button className="conversation-back" onClick={route === 'chat' ? onExit : () => setRoute('chat')} aria-label={route === 'chat' ? 'Back home' : 'Back to conversation'}><ArrowLeft size={19}/></button>
      <a className="brand conversation-brand" href="#conversation"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></a>
      <span className="conversation-level">{level}</span>
    </header>

    {route === 'chat' ? <section className="open-chat-screen">
      <div className="open-chat-heading">
        <div className="open-chat-title"><div className="open-chat-avatar"><img src={bimpe} alt="Bimpe"/><i/></div><div><span className="conversation-eyebrow">A LITTLE PRACTICE, TOGETHER</span><h1>Chat with Bimpe</h1><p>{language} <i/> {level}</p></div></div>
        <button className="end-conversation" onClick={() => { setTyping(false); if (typingTimer.current) window.clearTimeout(typingTimer.current); setRoute('words'); }}>End chat <ArrowRight size={14}/></button>
      </div>

      <div className="conversation-integrity"><Sparkles size={14}/><span>{language === 'Yorùbá' ? 'One reviewed phrase is ready to explore. Other conversation lines are English demo text while the approved script is pending.' : `Reviewed ${language} conversation phrases are not available yet. English demo chat is shown until approved material is added.`}</span></div>

      <div className="conversation-history" ref={scrollRef} aria-label="Conversation history" aria-live="polite">
        <div className="conversation-day-label">A FRESH LITTLE START</div>
        {messages.map((message) => <article key={message.id} className={cn('conversation-message-row', message.from === 'learner' && 'learner-message-row')}>
          {message.from === 'bimpe' && <img className="message-avatar" src={bimpe} alt="Bimpe"/>}
          <div className={cn('conversation-message-stack', message.from === 'learner' && 'learner-message-stack')}>
            {message.from === 'bimpe' && <span className="message-speaker">BIMPE</span>}
            <div className={cn('conversation-bubble', message.from === 'learner' ? 'learner-bubble' : 'bimpe-bubble', message.phrase && 'phrase-bubble')} onClick={() => toggleTranslation(message.id)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggleTranslation(message.id); } }} role="button" tabIndex={0} aria-expanded={translationOpen.includes(message.id)}>
              {message.phrase && <span className="message-language-label">{language.toUpperCase()} · REVIEWED PHRASE</span>}
              <span className={cn(message.phrase && 'message-native-phrase')} lang={message.phrase ? 'yo' : undefined}>{message.text}</span>
              {message.phrase && <span className="message-phrase-actions"><PhraseAudio compact/><span><Volume2 size={13}/> Tap to hear a device voice preview</span></span>}
              {translationOpen.includes(message.id) && <span className="message-translation"><span><CheckCheck size={13}/> ENGLISH</span>{message.translation ?? (message.from === 'learner' ? 'A translation for this message is not available in the reviewed demo content.' : 'This demo message is already in English.')}</span>}
              {!translationOpen.includes(message.id) && <span className="message-translation-hint">Tap to see English</span>}
            </div>
          </div>
        </article>)}
        {typing && <div className="conversation-message-row typing-row"><img className="message-avatar" src={bimpe} alt=""/><div className="typing-bubble" aria-label="Bimpe is typing"><span/><span/><span/></div><small>Bimpe is thinking…</small></div>}
      </div>

      {hintOpen && <aside className="conversation-hint" aria-live="polite"><span className="hint-icon"><Lightbulb size={15}/></span><div><strong>A little hint</strong>{hasReviewedWord ? <p><b lang="yo">{REVIEWED_PHRASE.phrase}</b> means “{REVIEWED_PHRASE.meaning}” A simple English reply is always welcome, too.</p> : <p>Try a short reply such as “I’d like to practise a greeting.” A reviewed {language} translation is not available yet.</p>}</div><button onClick={() => setHintOpen(false)} aria-label="Close hint">×</button></aside>}

      <div className="conversation-starters"><span>YOU COULD START WITH</span><div>{starters.map((starter) => <button key={starter} onClick={() => respond(starter)} disabled={typing}>{starter}<ChevronRight size={13}/></button>)}</div></div>
      <form className="conversation-composer" onSubmit={submit}><label htmlFor="conversation-input" className="sr-only">Write a message to Bimpe</label><input id="conversation-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Write a little message…" disabled={typing || recording}/><button type="button" className={cn('conversation-hint-button', hintOpen && 'hint-button-active')} onClick={() => setHintOpen((open) => !open)} aria-label="Show an English hint" aria-pressed={hintOpen}><Lightbulb size={17}/></button><button type="button" className={cn('conversation-mic-button', recording && 'recording')} onPointerDown={startRecording} onPointerUp={stopRecording} onPointerCancel={stopRecording} onClick={(event) => { if (event.detail === 0) startRecording(); }} aria-label={recording ? 'Stop simulated recording' : 'Hold to speak'} disabled={typing}>{recording ? <span className="recording-bars"><i/><i/><i/></span> : <Mic2 size={18}/>}</button><button type="submit" className="conversation-send-button" aria-label="Send message" disabled={!input.trim() || typing}><Send size={16}/></button></form>
      <div className="conversation-safety-note">Voice is simulated for this demo. No speech is recognised or retained.</div>
    </section> : <section className="new-words-screen">
      <div className="new-words-heading"><Badge tone="purple" icon={<Sparkles size={12}/>}>CHAT COMPLETE</Badge><div className="new-words-bimpe"><img src={bimpe} alt="Bimpe"/><span>That was lovely, Femi.</span></div><h1>New words,<br/><span>kept close.</span></h1><p>Here’s the reviewed vocabulary from this little conversation.</p></div>
      {hasReviewedWord ? <div className="new-words-list" aria-label="New reviewed vocabulary">{[REVIEWED_PHRASE].map((word, index) => <article className="new-word-card" key={word.id} style={{ animationDelay: `${index * 120}ms` }}><span className="new-word-number">0{index + 1}</span><div className="new-word-main"><span className="new-word-language">{word.language.toUpperCase()} · THANKS</span><strong lang="yo">{word.phrase}</strong><span>{word.meaning}</span></div><PhraseAudio compact/><span className={cn('new-word-save-state', reviewedSaved && 'word-saved')} aria-label={reviewedSaved ? 'Saved to Phrasebook' : 'Not saved'}>{reviewedSaved ? <Check size={15}/> : <Plus size={15}/>}</span></article>)}</div> : <div className="new-words-empty"><BookOpen size={21}/><strong>No reviewed {language} vocabulary yet</strong><p>We’ll show new words here when the approved phrase bank is available. No unreviewed phrases have been added.</p></div>}
      <div className="new-words-integrity">Only approved phrase-bank entries appear here. English demo chat is not treated as new-language vocabulary.</div>
      <div className="new-words-actions"><Button onClick={addAll} disabled={!hasReviewedWord || reviewedSaved}><Check size={15}/>{reviewedSaved ? 'All saved to Phrasebook' : 'Add all to Phrasebook'}</Button><Button variant="secondary" onClick={onReviewNow}><BookOpen size={15}/> Review now <ArrowRight size={14}/></Button></div>
      <button className="new-words-back-link" onClick={onExit}>Back to home <ChevronRight size={14}/></button>
    </section>}
    <footer className="conversation-footer"><span><img src={bimpe} alt=""/>One little step at a time, Femi.</span><span>{language} · {level}</span></footer>
  </div></main>;
}
