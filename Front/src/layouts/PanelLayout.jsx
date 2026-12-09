import { Link, NavLink, Outlet } from 'react-router-dom';
import { Calendar, ClipboardList, FileText, LogOut, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PanelLayout() {
  const { user, logout } = useAuth();

  const navClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-4 flex flex-col justify-between">
        <div>
          <div className="mb-6 flex items-center gap-2.5">
            <img
              src="/logo-mark.png"
              alt="Benjamín Crocco"
              className="h-10 w-auto object-contain"
            />
            <div>
              <Link to="/panel" className="text-sm font-serif font-semibold text-brand-700 block leading-tight">
                Panel Consultorio
              </Link>
              <p className="text-xs text-slate-500">{user?.fullName || 'Lic. Benjamín Crocco'}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Módulo Clínica
              </p>
              <nav className="space-y-1">
                <NavLink to="/panel" end className={navClass}>
                  <Calendar className="w-4 h-4" /> Agenda y Pagos
                </NavLink>
                <NavLink to="/panel/pacientes" className={navClass}>
                  <Users className="w-4 h-4" /> Pacientes e Historia
                </NavLink>
              </nav>
            </div>

            <div>
              <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Módulo Evaluaciones
              </p>
              <nav className="space-y-1">
                <NavLink to="/panel/evaluaciones" className={navClass}>
                  <ClipboardList className="w-4 h-4" /> Evaluaciones
                </NavLink>
              </nav>
            </div>

            <div>
              <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Publicaciones
              </p>
              <nav className="space-y-1">
                <NavLink to="/panel/articulos" className={navClass}>
                  <FileText className="w-4 h-4" /> Artículos
                </NavLink>
              </nav>
            </div>
          </div>
        </div>

        <div className="pt-4 mt-6 border-t border-slate-200 space-y-2">
          <Link to="/" className="block text-xs text-slate-500 hover:text-brand-600 px-3">
            Ver sitio público
          </Link>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition"
          >
            <LogOut className="w-4 h-4" /> Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
