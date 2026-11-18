import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function MainLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = (path: string) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
      location.pathname === path
        ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-emerald-600'
        : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>CivicPulse</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className={navLinkClass('/')}>
              Home
            </Link>
            <Link to="/track" className={navLinkClass('/track')}>
              Track Issue
            </Link>
            {user?.role === 'CITIZEN' && (
              <Link to="/citizen" className={navLinkClass('/citizen')}>
                Citizen Portal
              </Link>
            )}
            {user?.role === 'ADMIN' && (
              <Link to="/admin" className={navLinkClass('/admin')}>
                Admin Console
              </Link>
            )}
            {!user && (
              <Link to="/auth" className={navLinkClass('/auth')}>
                Sign In
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-4 shrink-0">
            {user ? (
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Sign Out
              </button>
            ) : (
              <Link
                to="/auth?mode=register"
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Report Issue
              </Link>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="block py-1 text-sm font-medium text-slate-700">
              Home
            </Link>
            <Link to="/track" onClick={() => setMobileOpen(false)} className="block py-1 text-sm font-medium text-slate-700">
              Track Issue
            </Link>
            {user?.role === 'CITIZEN' && (
              <Link to="/citizen" onClick={() => setMobileOpen(false)} className="block py-1 text-sm font-medium text-slate-700">
                Citizen Portal
              </Link>
            )}
            {user?.role === 'ADMIN' && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="block py-1 text-sm font-medium text-slate-700">
                Admin Console
              </Link>
            )}
            <div className="pt-2 border-t border-slate-100">
              {user ? (
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 rounded-lg"
                >
                  Sign Out ({user.fullName})
                </button>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full text-center py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg"
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="inline-flex items-center gap-2 text-base font-bold text-white">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>CivicPulse</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Report. Track. Resolve. Build Better Cities. A municipal grievance and civic maintenance platform connecting residents with city operations teams.
            </p>
          </div>
          <div className="space-y-2.5 text-sm">
            <h4 className="font-semibold text-white">Citizen Services</h4>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/track" className="hover:text-white transition-colors">Track Complaint</Link></li>
              <li><Link to="/auth" className="hover:text-white transition-colors">Citizen Sign In</Link></li>
              <li><Link to="/auth?mode=register" className="hover:text-white transition-colors">Create Account</Link></li>
            </ul>
          </div>
          <div className="space-y-2.5 text-sm">
            <h4 className="font-semibold text-white">Municipal Operations</h4>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin Console</Link></li>
              <li><a href="#categories" className="hover:text-white transition-colors">Service Categories</a></li>
              <li><a href="#how-it-works" className="hover:text-white transition-colors">Resolution Workflow</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} CivicPulse Municipal Platform</span>
            <span>Transparent civic infrastructure reporting</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
