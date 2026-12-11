import { Link } from 'react-router-dom';
import { CategoryPerformance, InterviewFrequency, ScoreTrend, SkillDistribution } from '../components/charts/Charts.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../services/api.js';

export default function Dashboard() {
  const { data, loading, error } = useFetch(() => api.get('/analytics/me').then((r) => r.data), []);
  if (loading) return <Spinner label="Loading dashboard" />;
  if (error) return <p className="text-red-600">{error}</p>;

  const stats = [
    ['Completed', data.totalInterviews],
    ['Average score', data.averageScore],
    ['Strongest skill', data.strongestSkill],
    ['Weakest skill', data.weakestSkill]
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-sm text-slate-500">Your interview performance at a glance.</p></div>
        <Link to="/interview" className="btn-primary">Start interview</Link>
      </div>
      <div className="grid gap-4 md:grid-cols-4">{stats.map(([label, value]) => <div className="panel" key={label}><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold capitalize">{value}</p></div>)}</div>
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="panel h-80 xl:col-span-2"><h2 className="mb-4 font-semibold">Score trends</h2><ScoreTrend rows={data.scoreTrend} /></div>
        <div className="panel h-80"><h2 className="mb-4 font-semibold">Skill distribution</h2><SkillDistribution skills={data.skillAverages} /></div>
        <div className="panel h-80 xl:col-span-2"><h2 className="mb-4 font-semibold">Category performance</h2><CategoryPerformance rows={data.categoryPerformance} /></div>
        <div className="panel h-80"><h2 className="mb-4 font-semibold">Interview frequency</h2><InterviewFrequency rows={data.interviewFrequency} /></div>
        <div className="panel"><h2 className="mb-4 font-semibold">Recent history</h2><div className="space-y-3">{data.recentHistory.map((item) => <Link to={`/reports/${item._id}`} key={item._id} className="flex justify-between rounded-md border border-slate-200 p-3 text-sm dark:border-slate-800"><span>{item.category}</span><strong>{item.overallScore}</strong></Link>)}</div></div>
      </div>
    </div>
  );
}
