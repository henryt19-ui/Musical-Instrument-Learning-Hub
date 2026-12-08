import { useEffect, useRef, useState } from "react";
import Header from "./Header";

const notes = [
  { name: "C4", midi: 60 }, { name: "D4", midi: 62 },
  { name: "E4", midi: 64 }, { name: "F4", midi: 65 },
  { name: "G4", midi: 67 }, { name: "A4", midi: 69 },
  { name: "B4", midi: 71 },
] as const;
type Note = (typeof notes)[number];
const totalQuestions = 10;

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function newQuestion(previous?: Note) {
  const correct = shuffle(notes.filter((note) => note !== previous))[0];
  const distractors = shuffle(notes.filter((note) => note !== correct)).slice(0, 3);
  return { correct, choices: shuffle([correct, ...distractors]) };
}

export default function EarTrainingScreen() {
  const [question, setQuestion] = useState(() => newQuestion());
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState<Note | null>(null);
  const [heard, setHeard] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [audioError, setAudioError] = useState("");
  const contextRef = useRef<AudioContext | null>(null);
  const busyRef = useRef(false);

  useEffect(() => () => {
    const context = contextRef.current;
    contextRef.current = null;
    if (context && context.state !== "closed") void context.close().catch(() => {});
  }, []);

  async function playNote(note: Note, isQuestion: boolean) {
    if (busyRef.current) return;
    busyRef.current = true;
    setPlaying(true);
    setAudioError("");
    try {
      if (typeof window.AudioContext === "undefined") {
        throw new Error("Audio is not supported in this browser.");
      }
      const context = contextRef.current ?? new window.AudioContext();
      contextRef.current = context;
      if (context.state !== "running") await context.resume();
      if (contextRef.current !== context) return;
      if (context.state !== "running") throw new Error("Audio could not start.");
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      oscillator.type = "sine";
      oscillator.frequency.value = 440 * Math.pow(2, (note.midi - 69) / 12);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
        if (contextRef.current !== context) return;
        busyRef.current = false;
        setPlaying(false);
        if (isQuestion) setHeard(true);
      };
      oscillator.start(now);
      oscillator.stop(now + 0.9);
    } catch (error) {
      busyRef.current = false;
      setPlaying(false);
      setAudioError(error instanceof Error ? error.message : "Audio could not start. Please try again.");
    }
  }

  function choose(note: Note) {
    if (!heard || answer || playing || finished) return;
    setAnswer(note);
    if (note === question.correct) setScore((value) => value + 1);
  }

  function next() {
    if (!answer || playing) return;
    if (round === totalQuestions) {
      setFinished(true);
      return;
    }
    setQuestion(newQuestion(question.correct));
    setRound((value) => value + 1);
    setAnswer(null);
    setHeard(false);
    setAudioError("");
  }

  function restart() {
    setQuestion(newQuestion());
    setRound(1);
    setScore(0);
    setAnswer(null);
    setHeard(false);
    setFinished(false);
    setAudioError("");
  }

  return (
    <>
      <Header />
      <div className="legato-ui legato-practice">
        <main className="practice-content">
          <aside className="practice-sidebar" aria-label="Practice tools">
            <h2>Practice Tools</h2>
            <a href="/practice-tools" className="practice-tool-option"><span aria-hidden="true">♩</span><span>Metronome</span></a>
            <a href="/practice-tools/ear-training" className="practice-tool-option is-active" aria-current="page"><span aria-hidden="true">♫</span><span>Ear Training</span></a>
          </aside>

          <section className="practice-tool-main" aria-labelledby="ear-training-title">
            <div className="practice-title-block">
              <p className="practice-eyebrow">Practice tool</p>
              <h1 id="ear-training-title">Ear Training</h1>
              <p>Listen to a note and choose the pitch you hear.</p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-md sm:p-7">
              {finished ? (
                <div className="text-center">
                  <h2 className="text-2xl font-extrabold text-slate-900">Quiz complete!</h2>
                  <p className="my-5 text-4xl font-extrabold text-teal-700">{score} / {totalQuestions}</p>
                  <p className="mb-5 text-slate-600">You identified {score} notes correctly.</p>
                  <button type="button" className="rounded-full bg-teal-800 px-6 py-3 font-semibold text-white hover:bg-teal-900" onClick={restart}>Try again</button>
                </div>
              ) : (
                <>
                  <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm font-semibold text-slate-600">
                    <span>Question {round} of {totalQuestions}</span>
                    <span>Score: {score}</span>
                  </div>
                  <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={totalQuestions} aria-valuenow={round - 1 + Number(answer !== null)}>
                    <div className="h-full rounded-full bg-teal-600" style={{ width: ((round - 1 + Number(answer !== null)) / totalQuestions * 100) + "%" }} />
                  </div>
                  <div className="mb-5 rounded-2xl bg-teal-50 p-5 text-center">
                    <p className="mb-4 text-lg font-bold text-slate-900">Which note is playing?</p>
                    <button type="button" onClick={() => void playNote(question.correct, true)} disabled={playing}
                      className="rounded-full bg-teal-800 px-6 py-3 font-semibold text-white hover:bg-teal-900 disabled:opacity-60">
                      {playing ? "Playing…" : heard ? "Replay note" : "Play note"}
                    </button>
                    <button type="button" onClick={() => void playNote(notes[5], false)} disabled={playing}
                      className="mt-3 block w-full text-sm font-semibold text-teal-800 underline disabled:opacity-60">Play reference A4</button>
                    {audioError && <p role="alert" className="mt-3 text-sm text-red-700">{audioError}</p>}
                  </div>
                  <p className="mb-3 text-sm text-slate-600">{heard ? "Choose one answer." : "Play the note before choosing an answer."}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {question.choices.map((note) => {
                      const style = answer && note === question.correct ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                        : answer === note ? "border-red-500 bg-red-50 text-red-800" : "border-slate-200 bg-white text-slate-800";
                      return (
                        <button key={note.name} type="button" disabled={!heard || !!answer || playing}
                          className={"rounded-xl border-2 p-4 text-lg font-bold transition enabled:hover:border-teal-500 disabled:cursor-default " + style}
                          onClick={() => choose(note)}>{note.name}{answer && note === question.correct ? " ✓" : answer === note ? " ✕" : ""}</button>
                      );
                    })}
                  </div>
                  <div className="mt-5 min-h-6 text-sm font-semibold" role="status" aria-live="polite">
                    {answer && (answer === question.correct ? <span className="text-emerald-800">Correct! The note was {question.correct.name}.</span>
                      : <span className="text-red-800">Not quite. The correct note was {question.correct.name}.</span>)}
                  </div>
                  <button type="button" onClick={next} disabled={!answer || playing}
                    className="mt-3 w-full rounded-full bg-teal-800 px-5 py-3 font-semibold text-white enabled:hover:bg-teal-900 disabled:opacity-50">
                    {round === totalQuestions ? "View results" : "Next question"}
                  </button>
                </>
              )}
            </div>
          </section>

          <aside className="practice-guide">
            <section className="practice-guide-card" aria-labelledby="ear-guide-title">
              <h2 id="ear-guide-title">How to use it</h2>
              <ol>
                <li>Play the mystery note. Replay it as often as needed.</li>
                <li>Use the optional A4 reference to compare pitches.</li>
                <li>Choose one of four notes and review the feedback.</li>
                <li>Complete ten questions and check your score.</li>
              </ol>
            </section>
          </aside>
        </main>
        <footer className="practice-footer">
          <div>
            <a className="legato-brand" href="/" aria-label="Legato home"><img src="/legato-logo.png" alt="Legato" /></a>
            <span>© 2026 Legato</span>
          </div>
        </footer>
      </div>
    </>
  );
}
