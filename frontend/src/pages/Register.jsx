import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ErrorAlert from '../components/ui/ErrorAlert.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { AuthShell } from './Login.jsx';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AuthShell title="Create account" subtitle="Start tracking measurable interview growth.">
      <form onSubmit={submit} className="space-y-4">
        <ErrorAlert message={error} />
        <input className="input" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input className="input" type="password" placeholder="Password min 8 chars" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} required />
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Creating...' : 'Register'}</button>
        <p className="text-center text-sm text-slate-500">Already registered? <Link className="font-semibold text-royal" to="/login">Login</Link></p>
      </form>
    </AuthShell>
  );
}
