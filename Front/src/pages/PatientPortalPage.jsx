import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function PatientPortalPage() {
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/patient/appointments')
      .then((res) => setAppointments(res.data.appointments || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-brand-50/40">
      <header className="bg-white border-b border-brand-100">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div>
            <span className="font-serif font-semibold text-brand-700">Mi Cuenta</span>
            <span className="ml-2 text-xs text-slate-500">{user?.fullName}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/turnos"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-600 text-white text-xs font-medium hover:bg-brand-700"
            >
              <Calendar className="w-4 h-4" /> Nuevo turno
            </Link>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
            >
              <LogOut className="w-4 h-4" /> Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-brand-900">Mis turnos</h1>
          <p className="text-sm text-slate-500">Consultá el historial y estado de tus sesiones.</p>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Cargando turnos...</p>
        ) : appointments.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-brand-100 text-center space-y-3">
            <p className="text-sm text-slate-600">Todavía no tenés turnos registrados.</p>
            <Link
              to="/turnos"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
            >
              <Calendar className="w-4 h-4" /> Reservar mi primer turno
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((apt) => (
              <div
                key={apt.id}
                className="bg-white p-4 rounded-2xl border border-brand-100 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-medium text-brand-900">
                    {new Date(apt.date).toLocaleString('es-AR', { dateStyle: 'full', timeStyle: 'short' })}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Modalidad: {apt.modality} · Estado: <strong>{apt.status}</strong>
                  </p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 font-medium">
                  Pago: {apt.paymentStatus}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
