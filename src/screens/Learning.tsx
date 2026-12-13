import { useState } from 'react';
import {
  ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, CheckCircle2, ChevronRight,
  CircleHelp, Clock3, Flame, LockKeyhole, Mic2, Pause, Play, RotateCcw,
  Sparkles, Volume2, X, Zap,
} from 'lucide-react';
import { Badge, Button, ProgressBar } from '../components/ui';
import bimpe from '../assets/bimpe-avatar.webp';
import { cn } from '../lib/cn';

export type LessonResult = { correct: number; total: number };

type PathProps = {
  completedLessons: string[];
  xp: number;
  streak: number;
  onBack: () => void;
  onLesson: (title: string) => void;
  onTone: () => void;
};

const units = [
  { name: 'Greetings', description: 'Start every conversation with warmth.', mark: '01', lessons: ['Saying hello', 'Warm greetings', 'Say it with respect'] },
  { name: 'Family', description: 'Names and words for the people you love.', mark: '02', lessons: ['Meet the family', 'Aunties & uncles', 'Show some respect'] },
  { name: 'Food and market', description: 'Find your favourites and ask for more.', mark: '03', lessons: ['At the table', 'At the market', 'A little more, please'] },
  { name: 'Numbers and money', description: 'Count, ask, and feel at home with prices.', mark: '04', lessons: ['Count with me', 'How much is it?', 'Paying with a smile'] },
  { name: 'Visiting', description: 'Feel at home when you arrive.', mark: '05', lessons: ['Come on in', 'Make yourself at home', 'Until next time'] },
];

export function LearningPathView({ completedLessons, xp, streak, onBack, onLesson, onTone }: PathProps) {
  const [locked, setLocked] = useState('');
  const completedCount = completedLessons.length;
  const journeyPercent = Math.round((completedCount / 15) * 100);
  return <main className="app-canvas learning-canvas"><div className="app-frame learning-frame">
    <header className="learning-topbar"><button className="learning-back" onClick={onBack} aria-label="Back to Home"><ArrowLeft size={18}/></button><a className="brand learning-brand" href="#path"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></a><div className="learning-top-meta"><span><Flame size={15} fill="currentColor"/> {streak}</span><span><Zap size={14} fill="currentColor"/> {xp.toLocaleString()}</span></div></header>
    <section className="path-intro"><Badge tone="purple" icon={<Sparkles size={13}/>}>YOUR LEARNING JOURNEY</Badge><h1>A path made<br/>for <span>your pace.</span></h1><p>Little lessons, one meaningful moment at a time.</p><div className="path-progress-summary"><div><strong>{completedCount} <small>of 15 lessons</small></strong><span>Keep showing up. You’re doing lovely.</span></div><div className="path-summary-ring" style={{ background: `conic-gradient(#b96de8 ${journeyPercent * 3.6}deg,#f0e7f4 0)` }}><span>{journeyPercent}<small>%</small></span></div></div></section>
    <div className="tone-shortcut"><span className="tone-shortcut-icon"><AudioLines size={18}/></span><div><strong>Practise tone</strong><small>Find the music in every word.</small></div><button onClick={onTone} aria-label="Practise tone"><ArrowRight size={17}/></button></div>
    <div className="units-heading"><div><span className="learning-eyebrow">YOUR UNITS</span><h2>Growing, one hello at a time.</h2></div><span>5 units</span></div>
    <div className="unit-list">{units.map((unit, unitIndex) => {
      const isFirst = unitIndex === 0;
      const doneCount = isFirst ? unit.lessons.filter((lesson) => completedLessons.includes(lesson)).length : 0;
      const currentIndex = isFirst ? unit.lessons.findIndex((lesson) => !completedLessons.includes(lesson)) : -1;
      const unitState = isFirst ? 'unit-open' : 'unit-locked';
      const progress = Math.round((doneCount / unit.lessons.length) * 100);
      return <section className={cn('unit-card', unitState)} key={unit.name}>
        <div className="unit-heading"><span className={cn('unit-number', isFirst && 'unit-number-open')}>{unit.mark}</span><div className="unit-title-wrap"><div className="unit-title-line"><h3>{unit.name}</h3>{!isFirst && <LockKeyhole size={13}/>}</div><p>{unit.description}</p></div><div className="unit-progress"><strong>{doneCount}/{unit.lessons.length}</strong><span>lessons</span></div></div>
        <div className="unit-progress-line"><ProgressBar value={progress} color={doneCount ? 'purple' : 'blue'}/></div>
        <div className="path-nodes">{unit.lessons.map((lesson, lessonIndex) => {
          const complete = isFirst && lessonIndex < doneCount;
          const current = isFirst && lessonIndex === currentIndex;
          const nodeLocked = !complete && !current;
          const nodeClass = complete ? 'node-complete' : current ? 'node-current' : 'node-locked';
          return <div className={cn('path-node-row', nodeLocked && 'path-node-disabled')} key={lesson}>
            <span className={cn('node-connector', nodeClass, lessonIndex === unit.lessons.length - 1 && 'connector-last')}/>
            <button className={cn('lesson-node', nodeClass)} onClick={() => nodeLocked ? setLocked(lesson) : onLesson(lesson)} aria-label={`${lesson}, ${complete ? 'completed' : current ? 'current lesson' : 'locked'}`}><span className="lesson-node-icon">{complete ? <Check size={15}/> : current ? <Play size={13} fill="currentColor"/> : <LockKeyhole size={12}/>}</span><span className="lesson-node-title">{lesson}</span>{complete && <span className="node-done-label">Done</span>}{current && <span className="node-current-label">START HERE</span>}{nodeLocked && <span className="node-lock-label">Locked</span>}</button>
          </div>;
        })}</div>
      </section>;
    })}</div>
    <footer className="learning-footer"><img src={bimpe} alt=""/><span>Your journey is yours, Femi. No rush.</span></footer>
  </div>{locked && <div className="locked-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setLocked(''); }}><section className="locked-message" role="dialog" aria-modal="true" aria-labelledby="locked-title"><button className="locked-close" onClick={() => setLocked('')} aria-label="Close"><X size={17}/></button><span className="locked-icon"><LockKeyhole size={19}/></span><h2 id="locked-title">One step at a time.</h2><p>Finish the lesson before this one, and it’ll open right up. You’re getting there.</p><Button onClick={() => setLocked('')}>Got it</Button></section></div>}</main>;
}

type Exercise = { kind: 'listen' | 'match' | 'build' | 'say'; title: string; instruction: string };
const exercises: Exercise[] = [
  { kind: 'listen', title: 'Listen and pick', instruction: 'Listen closely. What does the greeting mean?' },
  { kind: 'match', title: 'Match pairs', instruction: 'Connect each Yorùbá phrase with what it means.' },
  { kind: 'build', title: 'Build the phrase', instruction: 'Tap the words to make a warm morning greeting.' },
  { kind: 'say', title: 'Say it', instruction: 'Say the greeting out loud. Take your time.' },
];
const matchPairs = [
  { phrase: 'Ẹ káàárọ̀', meaning: 'Good morning' },
  { phrase: 'Ẹ ṣé', meaning: 'Thank you' },
  { phrase: 'Ó dàbọ̀', meaning: 'Goodbye' },
];
const listenOptions = ['Good morning', 'Good night', 'See you later'];
const phraseWords = ['Ẹ', 'káàárọ̀,', 'màmá'];

type LessonProps = {
  title: string;
  progress: number;
  onProgress: (progress: number) => void;
  onBack: () => void;
  onComplete: (result: LessonResult) => void;
  languageLabel: string;
};

export function LessonView({ title, progress, onProgress, onBack, onComplete, languageLabel }: LessonProps) {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [slow, setSlow] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [selectedPair, setSelectedPair] = useState('');
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [pairHint, setPairHint] = useState('');
  const [builtWords, setBuiltWords] = useState<string[]>([]);
  const [recording, setRecording] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const exercise = exercises[step];

  const speak = (text = 'Ẹ káàárọ̀') => {
    setPlaying(true);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'yo-NG';
      utterance.rate = slow ? .68 : .9;
      utterance.onend = () => setPlaying(false);
      utterance.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(utterance);
    }
    window.setTimeout(() => setPlaying(false), 2200);
  };
  const answerQuestion = (isCorrect: boolean) => {
    setFeedback(isCorrect ? 'correct' : 'incorrect');
    if (isCorrect) setCorrectCount((count) => count + 1);
  };
  const chooseListen = (option: string) => {
    if (feedback) return;
    setAnswer(option);
    answerQuestion(option === listenOptions[0]);
  };
  const chooseMatchPhrase = (phrase: string) => {
    if (matchedPairs.includes(phrase) || feedback) return;
    setSelectedPair(phrase);
    setPairHint('');
  };
  const chooseMatchMeaning = (meaning: string) => {
    if (!selectedPair || feedback) return;
    const pair = matchPairs.find((item) => item.phrase === selectedPair);
    if (pair?.meaning === meaning) {
      const next = [...matchedPairs, selectedPair];
      setMatchedPairs(next);
      setSelectedPair('');
      setPairHint('Lovely match.');
      if (next.length === matchPairs.length) answerQuestion(true);
    } else {
      setPairHint('Not quite — try a different meaning.');
      setSelectedPair('');
    }
  };
  const submitBuild = () => {
    if (feedback || builtWords.length !== phraseWords.length) return;
    const correct = builtWords.join(' ') === phraseWords.join(' ');
    answerQuestion(correct);
  };
  const nextExercise = () => {
    if (!feedback) return;
    if (step === exercises.length - 1) {
      onProgress(100);
      onComplete({ correct: correctCount, total: exercises.length });
      return;
    }
    const nextStep = step + 1;
    setStep(nextStep);
    onProgress(Math.max(progress, Math.round(((nextStep + 1) / exercises.length) * 100)));
    setAnswer(''); setFeedback(null); setShowTranslation(false); setSelectedPair(''); setMatchedPairs([]); setPairHint(''); setBuiltWords([]); setRecording(false); setRecorded(false);
  };
  const toggleRecording = () => {
    if (recording) { setRecording(false); setRecorded(true); answerQuestion(true); }
    else { setRecorded(false); setRecording(true); }
  };
  const resetBuild = () => { setBuiltWords([]); setFeedback(null); };
  const handleClose = () => { window.speechSynthesis?.cancel(); onBack(); };

  return <main className="app-canvas lesson-canvas"><div className="lesson-frame">
    <header className="lesson-header"><button className="lesson-back" onClick={onBack} aria-label="Back to learning path"><ArrowLeft size={20}/></button><div className="lesson-header-title"><span>{languageLabel} · LESSON</span><h1>{title}</h1></div><button className="lesson-close" onClick={handleClose} aria-label="Close lesson"><X size={18}/></button><div className="lesson-header-progress"><ProgressBar value={Math.max(progress, Math.round((step / exercises.length) * 100))}/><span>{step + 1} of {exercises.length}</span></div></header>
    <section className="exercise-area" key={step}><div className="exercise-meta"><Badge tone={exercise.kind === 'listen' ? 'blue' : exercise.kind === 'say' ? 'peach' : 'purple'}>{String(step + 1).padStart(2, '0')} · {exercise.title}</Badge><button className="exercise-help" aria-label="Exercise help"><CircleHelp size={17}/></button></div><h2>{exercise.instruction}</h2>
      <div className="exercise-controls"><button className={cn('exercise-audio', playing && 'exercise-audio-playing')} onClick={() => speak(step === 3 ? 'Ẹ káàárọ̀, màmá' : 'Ẹ káàárọ̀')}><span>{playing ? <Pause size={17} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}</span><div className="exercise-wave">{[10,17,12,21,14,18,9,17,12].map((height, index) => <i key={index} style={{ height, animationDelay: `${index * 50}ms` }}/>)}</div><strong>{playing ? 'Playing phrase' : 'Listen to the phrase'}</strong></button><button className={cn('slow-audio', slow && 'slow-audio-active')} onClick={() => setSlow(!slow)}><Clock3 size={13}/>{slow ? 'Slow on' : 'Slow audio'}</button></div>
      <div className="translation-row"><span><Volume2 size={13}/> Yoruba · tone marks matter</span><button onClick={() => setShowTranslation(!showTranslation)}>{showTranslation ? 'Hide translation' : 'Show translation'}</button></div>
      {showTranslation && <div className="translation-reveal">Ẹ káàárọ̀ <span>means “Good morning.”</span></div>}

      {exercise.kind === 'listen' && <div className="answer-options" role="group" aria-label="Choose the phrase meaning">{listenOptions.map((option, index) => <button key={option} className={cn('answer-option', answer === option && (option === listenOptions[0] ? 'answer-correct' : 'answer-wrong'), feedback && option === listenOptions[0] && 'answer-reveal')} onClick={() => chooseListen(option)}><span className="answer-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span>{answer === option && feedback === 'correct' && <CheckCircle2 size={18}/>}</button>)}</div>}

      {exercise.kind === 'match' && <div className="match-board"><div className="match-column"><span className="match-label">YORÙBÁ</span>{matchPairs.map((pair) => <div className="match-option-row" key={pair.phrase}><button disabled={matchedPairs.includes(pair.phrase) || !!feedback} className={cn('match-item', selectedPair === pair.phrase && 'match-selected', matchedPairs.includes(pair.phrase) && 'match-done')} onClick={() => chooseMatchPhrase(pair.phrase)}><span>{matchedPairs.includes(pair.phrase) ? <Check size={15}/> : null}</span>{pair.phrase}</button><button className="match-audio" onClick={() => speak(pair.phrase)} aria-label={`Listen to ${pair.phrase}`}><Volume2 size={14}/></button></div>)}</div><div className="match-column"><span className="match-label">MEANING</span>{[...matchPairs].reverse().map((pair) => <button key={pair.meaning} disabled={matchedPairs.includes(pair.phrase) || !!feedback} className={cn('match-item match-meaning', matchedPairs.includes(pair.phrase) && 'match-done')} onClick={() => chooseMatchMeaning(pair.meaning)}><span>{matchedPairs.includes(pair.phrase) ? <Check size={15}/> : null}</span>{pair.meaning}</button>)}</div>{pairHint && !feedback && <span className="match-hint">{pairHint}</span>}</div>}

      {exercise.kind === 'build' && <div className="build-area"><div className={cn('build-answer', builtWords.length > 0 && 'build-answer-filled')}><span className="build-label">YOUR PHRASE</span><div className="build-selected">{builtWords.length ? builtWords.map((word, index) => <button key={`${word}-${index}`} onClick={() => !feedback && setBuiltWords((words) => words.filter((_, wordIndex) => wordIndex !== index))}>{word}</button>) : <span className="build-placeholder">Tap the words below, in order</span>}</div></div><span className="word-bank-label">WORD BANK</span><div className="word-bank">{[...phraseWords].reverse().map((word, index) => <button key={`${word}-${index}`} disabled={builtWords.includes(word) || !!feedback} className={cn('word-chip', builtWords.includes(word) && 'word-chip-used')} onClick={() => setBuiltWords((words) => [...words, word])}>{word}</button>)}</div><div className="build-actions"><button className="build-reset" onClick={resetBuild} disabled={!builtWords.length || !!feedback}><RotateCcw size={13}/> Start over</button><Button onClick={submitBuild} disabled={builtWords.length !== phraseWords.length || !!feedback}>Check phrase <ArrowRight size={15}/></Button></div>{feedback === 'incorrect' && <div className="build-correct-answer">The phrase is <strong>Ẹ káàárọ̀, màmá</strong> — a warm, respectful good morning.</div>}</div>}

      {exercise.kind === 'say' && <div className="say-area"><div className="say-phrase-card"><span className="say-phrase-label">SAY THIS GENTLY</span><strong lang="yo">Ẹ káàárọ̀, màmá</strong><span>Good morning, ma’am.</span><button className="say-play" onClick={() => speak('Ẹ káàárọ̀, màmá')} aria-label="Hear the phrase"><Volume2 size={17}/></button></div><button className={cn('say-record', recording && 'say-recording', recorded && 'say-recorded')} onClick={toggleRecording} disabled={!!feedback}><span className="say-mic">{recording ? <span className="record-dot"/> : recorded ? <Check size={22}/> : <Mic2 size={23}/>}</span><span><strong>{recording ? 'Listening…' : recorded ? 'Lovely, we heard you' : 'Tap to practise'}</strong><small>{recording ? 'Tap when you’ve finished speaking' : recorded ? 'Your practice is saved' : 'Say it out loud, when you’re ready'}</small></span>{recording && <span className="recording-wave"><i/><i/><i/><i/><i/></span>}</button></div>}

      {feedback && <div className={cn('exercise-feedback', feedback === 'correct' ? 'feedback-correct' : 'feedback-incorrect')} role="status"><span className="feedback-icon">{feedback === 'correct' ? <Check size={17}/> : <Sparkles size={16}/>}</span><div><strong>{feedback === 'correct' ? 'That’s it!' : 'Not quite—and that’s okay.'}</strong><p>{feedback === 'correct' ? successText(step) : correctAnswerText(step)}</p></div>{feedback === 'correct' && <span className="feedback-spark">✦</span>}</div>}
    </section>
    <footer className="lesson-footer"><span><img src={bimpe} alt=""/>You’re doing great. Keep going.</span>{feedback && <Button onClick={nextExercise}>{step === exercises.length - 1 ? 'Finish lesson' : 'Continue'} <ArrowRight size={16}/></Button>}</footer>
  </div></main>;
}

function successText(step: number) {
  return ['“Ẹ káàárọ̀” means good morning. Lovely listening.', 'You matched all three phrases. Well done.', 'You built a kind, respectful greeting.', 'Beautifully said. Your confidence is growing.'][step];
}
function correctAnswerText(step: number) {
  return ['“Ẹ káàárọ̀” means “Good morning.” It’s a warm way to begin the day.', 'Each phrase has a different moment: “Ẹ káàárọ̀” is good morning.', 'Try: “Ẹ káàárọ̀, màmá” — a warm, respectful good morning.', 'Try listening once more, then give the phrase another go.'][step];
}

export function LessonCompleteView({ result, streak, xpEarned, onContinue, onReview }: { result: LessonResult; streak: number; xpEarned: number; onContinue: () => void; onReview: () => void }) {
  const accuracy = Math.round((result.correct / result.total) * 100);
  return <main className="app-canvas complete-canvas"><div className="complete-frame"><header className="complete-header"><button className="learning-back" onClick={onContinue} aria-label="Back to learning path"><ArrowLeft size={18}/></button><a className="brand learning-brand" href="#done"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></a><span className="complete-header-note">LESSON COMPLETE</span></header><section className="completion-card"><div className="celebration-orbit orbit-outer"/><div className="celebration-orbit orbit-inner"/><span className="celebration-star star-one">✦</span><span className="celebration-star star-two">✳</span><span className="celebration-star star-three">✧</span><div className="completion-medal"><span>è</span></div><Badge tone="purple" icon={<Sparkles size={12}/>}>A MOMENT TO CELEBRATE</Badge><h1>You did it,<br/><span>Femi!</span></h1><p className="completion-message">One more lovely step toward the conversations that matter.</p><div className="completion-stats"><div className="completion-stat xp-stat"><span className="completion-stat-icon"><Zap size={16} fill="currentColor"/></span><strong>+{xpEarned}</strong><small>XP earned</small></div><div className="completion-stat"><span className="completion-stat-icon words-icon"><BookOpen size={16}/></span><strong>4</strong><small>new words</small></div><div className="completion-stat"><span className="completion-stat-icon accuracy-icon"><Check size={16}/></span><strong>{accuracy}%</strong><small>accuracy</small></div></div><div className="completion-streak"><span><Flame size={18} fill="currentColor"/></span><div><strong>{streak} day streak</strong><small>You showed up again. That matters.</small></div><span className="streak-check"><Check size={14}/></span></div><Button className="completion-continue" onClick={onContinue}>Continue <ArrowRight size={17}/></Button><button className="completion-review" onClick={onReview}>Review words <ChevronRight size={15}/></button><div className="completion-bimpe"><img src={bimpe} alt="Bimpe"/><span>“Knew you had it in you!” <b>— Bimpe</b></span></div></section></div></main>;
}

export function TonePracticeView({ languageLabel, onBack }: { languageLabel: string; onBack: () => void }) {
  const [playing, setPlaying] = useState('');
  const items = [{ word: 'Ọ̀rẹ́', meaning: 'Friend', tone: 'Low → High' }, { word: 'Ẹ ṣé', meaning: 'Thank you', tone: 'High → High' }, { word: 'Bàtà', meaning: 'Shoe', tone: 'Low → High' }];
  const play = (word: string) => {
    setPlaying(word);
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'yo-NG';
    utterance.onend = () => setPlaying('');
    if ('speechSynthesis' in window) { window.speechSynthesis.cancel(); window.speechSynthesis.speak(utterance); }
    window.setTimeout(() => setPlaying(''), 1800);
  };
  return <main className="app-canvas tone-canvas"><div className="learning-frame tone-frame"><header className="learning-topbar"><button className="learning-back" onClick={onBack} aria-label="Back to learning path"><ArrowLeft size={18}/></button><a className="brand learning-brand" href="#tone"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></a><span className="tone-header-tag">SPEAK WITH CONFIDENCE</span></header><section className="tone-intro"><Badge tone="blue" icon={<AudioLines size={13}/>}>A LITTLE TONE PRACTICE</Badge><h1>Find the music<br/>in <span>every word.</span></h1><p>In Yorùbá, the shape of your voice can change a word’s meaning. Listen, then try it yourself.</p></section><div className="tone-lesson-list">{items.map((item) => <article className="tone-word-card" key={item.word}><div className="tone-word-main"><span className="tone-word-label">{languageLabel.toUpperCase()} · {item.tone.toUpperCase()}</span><strong lang="yo">{item.word}</strong><small>{item.meaning}</small></div><div className="tone-contour"><svg viewBox="0 0 86 34" aria-label={`${item.tone} tone contour`}><path d="M4 28 C25 27 28 7 48 8 S66 11 82 5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg><span>tone contour</span></div><button className={cn('tone-play-button', playing === item.word && 'tone-playing')} onClick={() => play(item.word)} aria-label={`Listen to ${item.word}`}>{playing === item.word ? <Pause size={17}/> : <Volume2 size={18}/>}</button></article>)}</div><div className="tone-bimpe-note"><img src={bimpe} alt="Bimpe"/><p><strong>A little tip from Bimpe</strong><br/>Listen for the melody, then say it gently. There’s no rush.</p></div><Button className="tone-done" onClick={onBack}>Back to your path <ArrowRight size={16}/></Button></div></main>;
}
