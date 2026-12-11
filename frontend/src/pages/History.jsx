import { Link } from 'react-router-dom';
import Spinner from '../components/ui/Spinner.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../services/api.js';

export default function History() {
  const { data, loading, error } = useFetch(() => api.get('/interviews').then((r) => r.data), []);
  if (loading) return <Spinner label="Loading history" />;
  if (error) return <p className="text-red-600">{error}</p>;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Interview History</h1>
      <div className="grid gap-3">{data.interviews.map((item) => (
        <Link className="panel flex flex-col justify-between gap-3 md:flex-row md:items-center" to={`/reports/${item._id}`} key={item._id}>
          <div><p className="font-semibold">{item.category} · {item.difficulty}</p><p className="text-sm text-slate-500">{new Date(item.createdAt).toLocaleString()}</p></div>
          <span className="text-xl font-bold">{item.overallScore || 0}/100</span>
        </Link>
      ))}</div>
    </div>
  );
}
