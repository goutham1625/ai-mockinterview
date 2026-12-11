import { BarChart3, History, LogOut, Medal, Moon, Shield, Sun, Video } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const nav = [
    ['Dashboard', '/dashboard', BarChart3],
    ['Interview', '/interview', Video],
    ['History', '/history', History],
    ['Leaderboard', '/leaderboard', Medal],
    ...(user?.role === 'admin' ? [['Admin', '/admin', Shield]] : [])
  ];

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:block">
        <div className="mb-8">
          <p className="text-lg font-bold">AI Mock Interview</p>
          <p className="text-sm text-slate-500">{user?.name}</p>
        </div>
        <nav className="space-y-1">
          {nav.map(([label, path, Icon]) => (
            <NavLink key={path} to={path} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-royal text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
          <div className="font-semibold lg:hidden">AI Mock Interview</div>
          <div className="hidden text-sm text-slate-500 lg:block">Practice with adaptive AI feedback</div>
          <div className="flex items-center gap-2">
            <button className="btn-secondary px-3" onClick={() => setDark((value) => !value)} aria-label="Toggle theme">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="btn-secondary px-3" onClick={logout}><LogOut size={18} /></button>
          </div>
        </header>
        <div className="p-4 pb-24 md:p-6"><Outlet /></div>
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white px-2 py-2 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
        {nav.slice(0, 4).map(([label, path, Icon]) => (
          <NavLink key={path} to={path} className={({ isActive }) => `flex flex-col items-center gap-1 rounded-md px-2 py-2 text-xs font-medium ${isActive ? 'bg-royal text-white' : 'text-slate-600 dark:text-slate-300'}`}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
