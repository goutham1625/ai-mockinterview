import Spinner from '../components/ui/Spinner.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../services/api.js';

export default function Leaderboard() {
  const { data, loading, error } = useFetch(() => api.get('/leaderboard').then((r) => r.data), []);
  if (loading) return <Spinner label="Loading leaderboard" />;
  if (error) return <p className="text-red-600">{error}</p>;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Leaderboard</h1>
      <div className="panel overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-slate-200 dark:border-slate-800"><th className="py-3">Rank</th><th>Name</th><th>Average</th><th>Interviews</th></tr></thead>
          <tbody>{data.leaderboard.map((row, idx) => <tr className="border-b border-slate-100 dark:border-slate-800" key={row._id}><td className="py-3">{idx + 1}</td><td>{row.name}</td><td className="font-bold">{row.averageScore}</td><td>{row.interviews}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
