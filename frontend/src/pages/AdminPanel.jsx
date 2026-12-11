import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../services/api.js';

export default function AdminPanel() {
  const { user } = useAuth();
  const { data, loading, error } = useFetch(async () => {
    const [stats, users] = await Promise.all([api.get('/admin/stats'), api.get('/admin/users')]);
    return { stats: stats.data, users: users.data.users };
  }, []);

  if (user?.role !== 'admin') return <div className="panel flex items-center gap-3 text-amber-600"><ShieldAlert /> Admin access required.</div>;
  if (loading) return <Spinner label="Loading admin panel" />;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Panel</h1>
      <div className="grid gap-4 md:grid-cols-4">{[['Users', data.stats.users], ['Interviews', data.stats.interviews], ['Completed', data.stats.completed], ['Avg score', data.stats.averageScore]].map(([label, value]) => <div className="panel" key={label}><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div>)}</div>
      <div className="panel overflow-x-auto">
        <h2 className="mb-4 font-semibold">Users</h2>
        <table className="w-full text-left text-sm"><thead><tr><th className="py-2">Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead><tbody>{data.users.map((row) => <tr className="border-t border-slate-100 dark:border-slate-800" key={row._id}><td className="py-2">{row.name}</td><td>{row.email}</td><td>{row.role}</td><td>{new Date(row.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table>
      </div>
    </div>
  );
}
