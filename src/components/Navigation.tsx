import { BookOpen, CheckSquare, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export function Navigation() {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (!user) return null;

  const navLinks = [
    { to: '/', name: 'Dashboard' },
    { to: '/materi', name: 'Materi' },
    { to: '/tugas', name: 'Tugas' },
  ];

  return (
    <nav className="h-20 bg-white border-b border-slate-200 px-4 sm:px-10 flex items-center justify-between shrink-0 shadow-sm relative z-20">
      <div className="flex items-center gap-4 sm:gap-12 w-full sm:w-auto justify-between sm:justify-start">
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex w-8 h-8 bg-blue-600 rounded-lg items-center justify-center">
            <div className="w-4 h-4 bg-white rounded-sm"></div>
          </div>
          <span className="text-xl sm:text-2xl font-black text-blue-600 tracking-tighter uppercase">AkademikKu</span>
        </div>
        <div className="hidden sm:flex gap-8 text-sm font-bold text-slate-500 uppercase tracking-wider h-20">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.to}
              className={({ isActive }) =>
                `h-20 flex items-center transition-colors ${
                  isActive
                    ? 'text-blue-600 border-b-4 border-blue-600'
                    : 'hover:text-blue-600 border-b-4 border-transparent'
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </div>
        
        {/* Mobile menu button */}
        <div className="flex items-center sm:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
            >
              <span className="sr-only">Buka menu utama</span>
              {isMenuOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
        </div>
      </div>
      
      <div className="hidden sm:flex items-center gap-6">
        <div className="flex items-center gap-3 pr-6 border-r border-slate-200">
          <div className="text-right">
            <p className="text-sm font-bold text-slate-800 leading-none">{user.displayName || 'Budi Santoso'}</p>
            <p className="text-[11px] text-slate-400 font-medium uppercase mt-1">Mahasiswa</p>
          </div>
          <div className="w-11 h-11 rounded-full bg-slate-100 border-2 border-blue-600 p-0.5">
            {user.photoURL ? (
              <img
                className="rounded-full w-full h-full object-cover"
                src={user.photoURL}
                alt="Profile"
                referrerPolicy="no-referrer"
              />
            ) : (
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.displayName || 'Budi'}&backgroundColor=b6e3f4`} alt="Profile" className="rounded-full w-full h-full object-cover" />
            )}
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-xl transition-all font-bold text-xs uppercase tracking-widest"
          title="Keluar"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="absolute top-20 left-0 w-full sm:hidden border-b border-slate-200 bg-white shadow-lg">
          <div className="pt-2 pb-3 space-y-1 px-4">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.to}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `block pl-3 pr-4 py-3 border-l-4 text-base font-bold uppercase tracking-wider ${
                    isActive
                      ? 'bg-blue-50 border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-600 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-800'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </div>
          <div className="pt-4 pb-4 border-t border-slate-200 px-4">
            <div className="flex items-center px-3">
              <div className="flex-shrink-0">
                {user.photoURL ? (
                  <img
                    className="h-10 w-10 rounded-full border-2 border-blue-600 p-0.5"
                    src={user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                  />
                ) : (
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.displayName || 'Budi'}&backgroundColor=b6e3f4`} alt="Profile" className="h-10 w-10 rounded-full border-2 border-blue-600 p-0.5" />
                )}
              </div>
              <div className="ml-3">
                <div className="text-base font-bold text-slate-800 leading-tight">{user.displayName || 'Budi Santoso'}</div>
                <div className="text-[11px] font-medium text-slate-500 uppercase mt-0.5">Mahasiswa</div>
              </div>
            </div>
            <div className="mt-4 px-3">
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  logout();
                }}
                className="flex w-full items-center justify-center gap-2 px-4 py-3 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-xl transition-all font-bold text-xs uppercase tracking-widest"
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
