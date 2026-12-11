import { Download } from 'lucide-react';
import { useParams } from 'react-router-dom';
import Spinner from '../components/ui/Spinner.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../services/api.js';
import { exportElementToPdf } from '../utils/pdf.js';

export default function Report() {
  const { id } = useParams();
  const { data, loading, error } = useFetch(() => api.get(`/interviews/${id}`).then((r) => r.data), [id]);
  if (loading) return <Spinner label="Loading report" />;
  if (error) return <p className="text-red-600">{error}</p>;
  const interview = data.interview;
  return (
    <div className="space-y-4">
      <div className="flex justify-between gap-3"><h1 className="text-2xl font-bold">Interview Report</h1><button className="btn-primary" onClick={() => exportElementToPdf('report', 'interview-report.pdf')}><Download size={18} /> Export PDF</button></div>
      <section id="report" className="space-y-4 bg-white p-5 text-slate-950">
        <div><h2 className="text-xl font-bold">{interview.category} · {interview.difficulty}</h2><p className="text-sm text-slate-500">Overall score: {interview.overallScore}/100</p></div>
        {interview.answers.map((item, idx) => <article className="rounded-lg border border-slate-200 p-4" key={idx}>
          <h3 className="font-semibold">Q{idx + 1}. {item.question}</h3>
          <p className="mt-2 text-sm text-slate-600">{item.answer || 'No answer submitted.'}</p>
          <p className="mt-3 text-lg font-bold">{item.feedback?.overallScore || 0}/100</p>
          <p className="text-sm text-slate-600">{item.feedback?.summary}</p>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <ReportList title="Strengths" items={item.feedback?.strengths} />
            <ReportList title="Weaknesses" items={item.feedback?.weaknesses} />
            <ReportList title="Suggestions" items={item.feedback?.suggestions} />
          </div>
        </article>)}
        <ReportList title="AI Recommendations" items={interview.recommendations} />
      </section>
    </div>
  );
}

function ReportList({ title, items = [] }) {
  return <div><h4 className="font-semibold">{title}</h4><ul className="mt-2 list-disc pl-5 text-sm text-slate-600">{items.map((item) => <li key={item}>{item}</li>)}</ul></div>;
}
