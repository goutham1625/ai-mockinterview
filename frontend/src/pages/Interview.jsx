import { Mic, Square, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import ErrorAlert from '../components/ui/ErrorAlert.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition.js';
import { api } from '../services/api.js';

const categories = ['HR', 'Technical', 'Behavioral', 'Data Science', 'Machine Learning', 'Software Engineering'];
const difficulties = ['Beginner', 'Intermediate', 'Advanced'];

export default function Interview() {
  const [setup, setSetup] = useState({ category: 'Technical', difficulty: 'Intermediate', useResume: false });
  const [interview, setInterview] = useState(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const speech = useSpeechRecognition(useCallback((text) => setAnswer(text), []));

  useEffect(() => {
    if (!interview || interview.status === 'completed') return;
    const id = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(id);
  }, [interview]);

  async function uploadResume(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const body = new FormData();
    body.append('resume', file);
    setLoading(true);
    setError('');
    try {
      await api.post('/interviews/resume', body);
      setSetup((value) => ({ ...value, useResume: true }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function start() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/interviews', { ...setup, count: 5 });
      setInterview(data.interview);
      setIndex(0);
      setAnswer('');
      setFeedback(null);
      setSeconds(0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function submit() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post(`/interviews/${interview._id}/answer`, { questionIndex: index, answer });
      setFeedback(data.feedback);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function next() {
    setFeedback(null);
    setAnswer('');
    if (index + 1 < interview.questions.length) {
      setIndex(index + 1);
    } else {
      const { data } = await api.post(`/interviews/${interview._id}/complete`, { durationSeconds: seconds });
      setInterview(data.interview);
    }
  }

  if (!interview) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <div className="panel">
          <h1 className="text-2xl font-bold">Start Mock Interview</h1>
          <p className="mt-1 text-sm text-slate-500">Choose the track and difficulty, then let the AI build your session.</p>
          <ErrorAlert message={error} />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium">Category<select className="input mt-2" value={setup.category} onChange={(e) => setSetup({ ...setup, category: e.target.value })}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="text-sm font-medium">Difficulty<select className="input mt-2" value={setup.difficulty} onChange={(e) => setSetup({ ...setup, difficulty: e.target.value })}>{difficulties.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <label className="btn-secondary cursor-pointer"><Upload size={18} /> Upload resume<input className="hidden" type="file" accept=".pdf,.txt" onChange={uploadResume} /></label>
            <button className="btn-primary" onClick={start} disabled={loading}>{loading ? 'Preparing...' : 'Start interview'}</button>
          </div>
        </div>
        <div className="panel"><h2 className="font-semibold">Session tools</h2><p className="mt-3 text-sm leading-6 text-slate-500">Voice answers, AI follow-up questions, timed sessions, detailed scoring, and report export are available after the interview starts.</p></div>
      </div>
    );
  }

  if (interview.status === 'completed') {
    return <div className="panel"><h1 className="text-2xl font-bold">Interview completed</h1><p className="mt-2 text-slate-500">Overall score: {interview.overallScore}/100</p><a className="btn-primary mt-5" href={`/reports/${interview._id}`}>View report</a></div>;
  }

  const question = interview.questions[index];
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <section className="panel">
        <div className="flex justify-between gap-3"><h1 className="text-xl font-bold">Question {index + 1} of {interview.questions.length}</h1><span className="text-sm font-semibold">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span></div>
        <p className="mt-5 text-lg leading-8">{question}</p>
        <textarea className="input mt-5 min-h-52" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type or dictate your answer..." />
        <div className="mt-4 flex flex-wrap gap-3">
          {speech.supported && <button className="btn-secondary" onClick={speech.listening ? speech.stop : speech.start}>{speech.listening ? <Square size={18} /> : <Mic size={18} />}{speech.listening ? 'Stop' : 'Voice answer'}</button>}
          <button className="btn-primary" onClick={submit} disabled={loading || !answer.trim()}>{loading ? 'Evaluating...' : 'Submit answer'}</button>
          {feedback && <button className="btn-secondary" onClick={next}>{index + 1 === interview.questions.length ? 'Finish interview' : 'Next question'}</button>}
        </div>
        <ErrorAlert message={error} />
      </section>
      <aside className="panel">
        <h2 className="font-semibold">AI feedback</h2>
        {loading && <div className="mt-4"><Spinner label="Scoring answer" /></div>}
        {feedback && <div className="mt-4 space-y-4 text-sm">
          <p className="text-3xl font-bold">{feedback.overallScore}/100</p>
          <p className="text-slate-500">{feedback.summary}</p>
          <FeedbackList title="Strengths" items={feedback.strengths} />
          <FeedbackList title="Weaknesses" items={feedback.weaknesses} />
          <FeedbackList title="Suggestions" items={feedback.suggestions} />
          <FeedbackList title="Follow-ups" items={feedback.followUps} />
        </div>}
      </aside>
    </div>
  );
}

function FeedbackList({ title, items = [] }) {
  return <div><h3 className="font-semibold">{title}</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-slate-500">{items.map((item) => <li key={item}>{item}</li>)}</ul></div>;
}
