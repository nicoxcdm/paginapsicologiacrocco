import { useEffect, useState } from 'react';
import { AlertTriangle, CalendarClock, Check, Plus, RefreshCw } from 'lucide-react';
import api from '../services/api';

function toDateTimeLocalValue(isoString) {
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const PAYMENT_BADGES = {
  PAGADO: 'bg-emerald-100 text-emerald-800',
  PENDIENTE: 'bg-amber-100 text-amber-800',
  ADEUDADO: 'bg-red-100 text-red-800',
};

export default function AgendaPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [rescheduleId, setRescheduleId] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: '', modality: 'PRESENCIAL' });
  const [newForm, setNewForm] = useState({
    guestName: '',
    guestPhone: '',
    date: '',
    modality: 'PRESENCIAL',
    feeAmount: '',
  });

  async function loadAppointments() {
    setLoading(true);
    try {
      const res = await api.get('/clinic/appointments');
      setAppointments(res.data.appointments || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    await api.post('/clinic/appointments', newForm);
    setShowNew(false);
    setNewForm({ guestName: '', guestPhone: '', date: '', modality: 'PRESENCIAL', feeAmount: '' });
    loadAppointments();
  }

  async function updateAppointment(id, patch) {
    await api.patch(`/clinic/appointments/${id}`, patch);
    loadAppointments();
  }

  function startReschedule(apt) {
    setRescheduleId(apt.id);
    setRescheduleForm({
      date: toDateTimeLocalValue(apt.date),
      modality: apt.modality || 'PRESENCIAL',
    });
  }

  async function handleSaveReschedule(e) {
    e.preventDefault();
    if (!rescheduleId || !rescheduleForm.date) return;
    await updateAppointment(rescheduleId, {
      date: rescheduleForm.date,
      modality: rescheduleForm.modality,
      status: 'REPROGRAMADO',
    });
    setRescheduleId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Agenda Clínica y Pagos</h1>
          <p className="text-sm text-slate-500">
            Gestioná turnos, cobros y cancelaciones sobre la hora (registradas como adeudadas).
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadAppointments}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm hover:bg-slate-50"
          >
            <RefreshCw className="w-4 h-4" /> Actualizar
          </button>
          <button
            onClick={() => setShowNew((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
          >
            <Plus className="w-4 h-4" /> Nuevo turno
          </button>
        </div>
      </div>

      {showNew && (
        <form
          onSubmit={handleCreate}
          className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <input
            placeholder="Nombre del paciente *"
            required
            value={newForm.guestName}
            onChange={(e) => setNewForm({ ...newForm, guestName: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            placeholder="Teléfono / WhatsApp *"
            required
            value={newForm.guestPhone}
            onChange={(e) => setNewForm({ ...newForm, guestPhone: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="datetime-local"
            required
            value={newForm.date}
            onChange={(e) => setNewForm({ ...newForm, date: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={newForm.modality}
            onChange={(e) => setNewForm({ ...newForm, modality: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="PRESENCIAL">Presencial</option>
            <option value="VIRTUAL">Virtual</option>
          </select>
          <input
            type="number"
            placeholder="Honorario ($)"
            value={newForm.feeAmount}
            onChange={(e) => setNewForm({ ...newForm, feeAmount: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-brand-600 text-white text-sm font-medium px-4 py-2 hover:bg-brand-700"
          >
            Guardar turno
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Cargando agenda...</p>
      ) : appointments.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
          Todavía no hay turnos registrados.
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((apt) => (
            <div
              key={apt.id}
              className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900">{apt.guestName}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {apt.modality}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PAYMENT_BADGES[apt.paymentStatus]}`}>
                    {apt.paymentStatus}
                  </span>
                  {apt.cancelledLate && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                      Canceló sobre la hora
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {new Date(apt.date).toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' })} ·{' '}
                  {apt.guestPhone} · Estado: <strong>{apt.status}</strong>
                </p>
                {apt.reason && <p className="text-xs text-slate-600 mt-1">Motivo: {apt.reason}</p>}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => startReschedule(apt)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-brand-300 text-brand-700 text-xs font-medium hover:bg-brand-50"
                >
                  <CalendarClock className="w-3.5 h-3.5" /> Mover horario
                </button>
                <button
                  onClick={() => updateAppointment(apt.id, { paymentStatus: 'PAGADO', status: 'ATENDIDO' })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                >
                  <Check className="w-3.5 h-3.5" /> Marcar pagado
                </button>
                <button
                  onClick={() => updateAppointment(apt.id, { paymentStatus: 'ADEUDADO' })}
                  className="px-3 py-1.5 rounded-lg border border-amber-300 text-amber-800 text-xs font-medium hover:bg-amber-50"
                >
                  Debe
                </button>
                <button
                  onClick={() =>
                    updateAppointment(apt.id, {
                      status: 'CANCELADO_SOBRE_LA_HORA',
                      cancelledLate: true,
                      paymentStatus: 'ADEUDADO',
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-300 text-red-700 text-xs font-medium hover:bg-red-50"
                >
                  <AlertTriangle className="w-3.5 h-3.5" /> Canceló sobre la hora
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {rescheduleId && (
        <div className="fixed inset-0 bg-slate-900/40 z-40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveReschedule}
            className="bg-white rounded-2xl border border-brand-100 shadow-lg p-6 w-full max-w-sm space-y-4"
          >
            <h2 className="font-serif text-lg font-semibold text-brand-900">Mover turno de horario</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nueva fecha y hora</label>
              <input
                type="datetime-local"
                required
                value={rescheduleForm.date}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, date: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Modalidad</label>
              <select
                value={rescheduleForm.modality}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, modality: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="PRESENCIAL">Presencial</option>
                <option value="VIRTUAL">Virtual</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleId(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-brand-600 text-white text-xs font-medium hover:bg-brand-700"
              >
                Guardar nuevo horario
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
