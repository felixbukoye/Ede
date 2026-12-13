import { useState } from 'react';
import {
  ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, CheckCircle2, ChevronRight,
  CircleHelp, Clock3, Flame, LockKeyhole, Mic2, Pause, Play, RotateCcw,
  Volume2, X, Zap,
} from 'lucide-react';
import { Badge, Button, ProgressBar } from '../components/ui';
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
  { name: 'Reviewed phrase', description: 'One approved sample is available.', mark: '01', lessons: ['A respectful thank-you'] },
  { name: 'Family', description: 'Names and words for the people you love.', mark: '02', lessons: ['Meet the family', 'Aunties & uncles', 'Show some respect'] },
  { name: 'Food and market', description: 'Find your favourites and ask for more.', mark: '03', lessons: ['At the table', 'At the market', 'A little more, please'] },
  { name: 'Numbers and money', description: 'Count, ask, and feel at home with prices.', mark: '04', lessons: ['Count with me', 'How much is it?', 'Paying with a smile'] },
  { name: 'Visiting', description: 'Feel at home when you arrive.', mark: '05', lessons: ['Come on in', 'Make yourself at home', 'Until next time'] },
];

export function LearningPathView({ completedLessons, xp, streak, onBack, onLesson, onTone }: PathProps) {
  const [locked, setLocked] = useState('');
  const completedCount = completedLessons.filter((lesson) => lesson === 'A respectful thank-you').length;
  const journeyPercent = completedCount ? 100 : 0;
  return <main className="app-canvas learning-canvas"><div className="app-frame learning-frame">
    <header className="learning-topbar"><button className="learning-back" onClick={onBack} aria-label="Back to Home"><ArrowLeft size={18}/></button><span className="brand learning-brand"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></span><div className="learning-top-meta"><span><Flame size={15} fill="currentColor"/> {streak}</span><span><Zap size={14} fill="currentColor"/> {xp.toLocaleString()}</span></div></header>
    <section className="path-intro"><Badge tone="purple">LEARNING PATH</Badge><h1>Learning path</h1><p>1 approved lesson available.</p><div className="path-progress-summary"><div><strong>{completedCount} <small>of 1 reviewed lesson</small></strong><div className="path-summary-ring" style={{ background: `conic-gradient(#b96de8 ${journeyPercent * 3.6}deg,#f0e7f4 0)` }}><span>{journeyPercent}<small>%</small></span></div></div></div></section>
    <div className="tone-shortcut"><span className="tone-shortcut-icon"><AudioLines size={18}/></span><div><strong>Tone practice</strong><small>Approved guidance pending.</small></div><button onClick={onTone} aria-label="Practise tone"><ArrowRight size={17}/></button></div>
    <div className="units-heading"><div><span className="learning-eyebrow">COURSE CONTENT</span><h2>More lessons pending review</h2></div><span>5 units</span></div>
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

  </div>{locked && <div className="locked-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setLocked(''); }}><section className="locked-message" role="dialog" aria-modal="true" aria-labelledby="locked-title"><button className="locked-close" onClick={() => setLocked('')} aria-label="Close"><X size={17}/></button><span className="locked-icon"><LockKeyhole size={19}/></span><h2 id="locked-title">Lesson unavailable</h2><p>This lesson is locked until its reviewed content is ready.</p><Button onClick={() => setLocked('')}>Got it</Button></section></div>}</main>;
}

type Exercise = { kind: 'listen' | 'match' | 'build' | 'say'; title: string; instruction: string };
const exercises: Exercise[] = [
  { kind: 'listen', title: 'Meaning', instruction: 'What does the reviewed phrase mean?' },
  { kind: 'match', title: 'Match', instruction: 'Match the phrase to its meaning.' },
  { kind: 'build', title: 'Review phrase', instruction: 'Select the reviewed phrase.' },
  { kind: 'say', title: 'Practice', instruction: 'Review the phrase. No audio is recorded.' },
];
const matchPairs = [
  { phrase: 'Ẹ ṣé', meaning: 'Thank you (respectful).' },
];
const listenOptions = ['Thank you (respectful).', 'Another meaning', 'Not sure yet'];
const phraseWords = ['Ẹ ṣé'];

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

  const speak = (text = 'Ẹ ṣé') => {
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
      setPairHint('Matched.');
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
      <div className="exercise-controls"><button className={cn('exercise-audio', playing && 'exercise-audio-playing')} onClick={() => speak('Ẹ ṣé')}><span>{playing ? <Pause size={17} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}</span><div className="exercise-wave">{[10,17,12,21,14,18,9,17,12].map((height, index) => <i key={index} style={{ height, animationDelay: `${index * 50}ms` }}/>)}</div><strong>{playing ? 'Playing phrase' : 'Listen to the phrase'}</strong></button><button className={cn('slow-audio', slow && 'slow-audio-active')} onClick={() => setSlow(!slow)}><Clock3 size={13}/>{slow ? 'Slow on' : 'Slow audio'}</button></div>
      <div className="translation-row"><span><Volume2 size={13}/> Yorùbá · reviewed sample</span><button onClick={() => setShowTranslation(!showTranslation)}>{showTranslation ? 'Hide translation' : 'Show translation'}</button></div>
      {showTranslation && <div className="translation-reveal"><span lang="yo">Ẹ ṣé</span> <span>means “Thank you (respectful).”</span></div>}

      {exercise.kind === 'listen' && <div className="answer-options" role="group" aria-label="Choose the phrase meaning">{listenOptions.map((option, index) => <button key={option} className={cn('answer-option', answer === option && (option === listenOptions[0] ? 'answer-correct' : 'answer-wrong'), feedback && option === listenOptions[0] && 'answer-reveal')} onClick={() => chooseListen(option)}><span className="answer-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span>{answer === option && feedback === 'correct' && <CheckCircle2 size={18}/>}</button>)}</div>}

      {exercise.kind === 'match' && <div className="match-board"><div className="match-column"><span className="match-label">YORÙBÁ</span>{matchPairs.map((pair) => <div className="match-option-row" key={pair.phrase}><button disabled={matchedPairs.includes(pair.phrase) || !!feedback} className={cn('match-item', selectedPair === pair.phrase && 'match-selected', matchedPairs.includes(pair.phrase) && 'match-done')} onClick={() => chooseMatchPhrase(pair.phrase)}><span>{matchedPairs.includes(pair.phrase) ? <Check size={15}/> : null}</span>{pair.phrase}</button><button className="match-audio" onClick={() => speak(pair.phrase)} aria-label={`Listen to ${pair.phrase}`}><Volume2 size={14}/></button></div>)}</div><div className="match-column"><span className="match-label">MEANING</span>{[...matchPairs].reverse().map((pair) => <button key={pair.meaning} disabled={matchedPairs.includes(pair.phrase) || !!feedback} className={cn('match-item match-meaning', matchedPairs.includes(pair.phrase) && 'match-done')} onClick={() => chooseMatchMeaning(pair.meaning)}><span>{matchedPairs.includes(pair.phrase) ? <Check size={15}/> : null}</span>{pair.meaning}</button>)}</div>{pairHint && !feedback && <span className="match-hint">{pairHint}</span>}</div>}

      {exercise.kind === 'build' && <div className="build-area"><div className={cn('build-answer', builtWords.length > 0 && 'build-answer-filled')}><span className="build-label">YOUR PHRASE</span><div className="build-selected">{builtWords.length ? builtWords.map((word, index) => <button key={`${word}-${index}`} onClick={() => !feedback && setBuiltWords((words) => words.filter((_, wordIndex) => wordIndex !== index))}>{word}</button>) : <span className="build-placeholder">Tap the words below, in order</span>}</div></div><span className="word-bank-label">WORD BANK</span><div className="word-bank">{[...phraseWords].reverse().map((word, index) => <button key={`${word}-${index}`} disabled={builtWords.includes(word) || !!feedback} className={cn('word-chip', builtWords.includes(word) && 'word-chip-used')} onClick={() => setBuiltWords((words) => [...words, word])}>{word}</button>)}</div><div className="build-actions"><button className="build-reset" onClick={resetBuild} disabled={!builtWords.length || !!feedback}><RotateCcw size={13}/> Start over</button><Button onClick={submitBuild} disabled={builtWords.length !== phraseWords.length || !!feedback}>Check phrase <ArrowRight size={15}/></Button></div>{feedback === 'incorrect' && <div className="build-correct-answer">The reviewed phrase is <strong lang="yo">Ẹ ṣé</strong> — Thank you (respectful).</div>}</div>}

      {exercise.kind === 'say' && <div className="say-area"><div className="say-phrase-card"><span className="say-phrase-label">REVIEWED SAMPLE</span><strong lang="yo">Ẹ ṣé</strong><span>Thank you (respectful).</span><button className="say-play" onClick={() => speak('Ẹ ṣé')} aria-label="Play device voice preview"><Volume2 size={17}/></button></div><button className={cn('say-record', recording && 'say-recording', recorded && 'say-recorded')} onClick={toggleRecording} disabled={!!feedback}><span className="say-mic">{recording ? <span className="record-dot"/> : recorded ? <Check size={22}/> : <Mic2 size={23}/>}</span><span><strong>{recording ? 'Listening…' : recorded ? 'Practice complete' : 'Tap to practise'}</strong><small>{recording ? 'Tap when you’ve finished speaking' : recorded ? 'Simulated practice only' : 'No voice is recorded or analysed'}</small></span>{recording && <span className="recording-wave"><i/><i/><i/><i/><i/></span>}</button></div>}

      {feedback && <div className={cn('exercise-feedback', feedback === 'correct' ? 'feedback-correct' : 'feedback-incorrect')} role="status"><span className="feedback-icon">{feedback === 'correct' ? <Check size={17}/> : <RotateCcw size={16}/>}</span><div><strong>{feedback === 'correct' ? 'That’s it!' : 'Not quite—and that’s okay.'}</strong><p>{feedback === 'correct' ? successText(step) : correctAnswerText(step)}</p></div></div>}
    </section>
    <footer className="lesson-footer">{feedback && <Button onClick={nextExercise}>{step === exercises.length - 1 ? 'Finish lesson' : 'Continue'} <ArrowRight size={16}/></Button>}</footer>
  </div></main>;
}

function successText(step: number) {
  return ['Correct meaning: Thank you (respectful).', 'You matched the reviewed phrase and its meaning.', 'You selected the reviewed phrase.', 'Practice complete. No voice was analysed.'][step];
}
function correctAnswerText(step: number) {
  return ['The reviewed meaning is “Thank you (respectful).”', 'There is one reviewed phrase in this demo.', 'Select the reviewed phrase as shown.', 'Review the phrase again if you need to.'][step];
}

export function LessonCompleteView({ result, streak, xpEarned, onContinue, onReview }: { result: LessonResult; streak: number; xpEarned: number; onContinue: () => void; onReview: () => void }) {
  const accuracy = Math.round((result.correct / result.total) * 100);
  return <main className="app-canvas complete-canvas"><div className="complete-frame"><header className="complete-header"><button className="learning-back" onClick={onContinue} aria-label="Back to learning path"><ArrowLeft size={18}/></button><span className="brand learning-brand"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></span><span className="complete-header-note">LESSON COMPLETE</span></header><section className="completion-card"><div className="celebration-orbit orbit-outer"/><div className="celebration-orbit orbit-inner"/><div className="completion-medal"><span>è</span></div><h1>Lesson complete.</h1><div className="completion-stats"><div className="completion-stat xp-stat"><span className="completion-stat-icon"><Zap size={16} fill="currentColor"/></span><strong>+{xpEarned}</strong><small>XP earned</small></div><div className="completion-stat"><span className="completion-stat-icon words-icon"><BookOpen size={16}/></span><strong>1</strong><small>reviewed phrase</small></div><div className="completion-stat"><span className="completion-stat-icon accuracy-icon"><Check size={16}/></span><strong>{accuracy}%</strong><small>accuracy</small></div></div><div className="completion-streak"><span><Flame size={18} fill="currentColor"/></span><div><strong>{streak}-day streak</strong></div><span className="streak-check"><Check size={14}/></span></div><Button className="completion-continue" onClick={onContinue}>Continue <ArrowRight size={17}/></Button><button className="completion-review" onClick={onReview}>Review words <ChevronRight size={15}/></button></section></div></main>;
}

export function TonePracticeView({ languageLabel, onBack }: { languageLabel: string; onBack: () => void }) {
  return <main className="app-canvas tone-canvas"><div className="learning-frame tone-frame"><header className="learning-topbar"><button className="learning-back" onClick={onBack} aria-label="Back to learning path"><ArrowLeft size={18}/></button><span className="brand learning-brand"><span className="brand-mark">è</span><span>Ede<span className="brand-dot">.</span></span></span></header><section className="tone-intro"><Badge tone="blue">{languageLabel.toUpperCase()}</Badge><h1>Pronunciation guide pending</h1><p>Approved pronunciation details and native audio are not available in this demo.</p></section><Button className="tone-done" onClick={onBack}>Back to your path <ArrowRight size={16}/></Button></div></main>;
}
