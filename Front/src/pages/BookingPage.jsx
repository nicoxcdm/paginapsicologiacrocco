import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock } from 'lucide-react';
import api from '../services/api';

function getInitialBookingDateISO() {
  const d = new Date();
  // Si es sábado (6) o domingo (0), salta al lunes para mostrar horarios disponibles de entrada
  if (d.getDay() === 6) d.setDate(d.getDate() + 2);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export default function BookingPage() {
  const [modality, setModality] = useState('PRESENCIAL');
  const [date, setDate] = useState(getInitialBookingDateISO());
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  const [form, setForm] = useState({
    guestName: '',
    guestPhone: '',
    guestEmail: '',
    reason: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  function fetchSlots() {
    setSelectedTime('');
    setLoadingSlots(true);
    setSlotsError('');
    setError('');
    api
      .get('/public/slots', { params: { date, modality } })
      .then((res) => setSlots(res.data.slots || []))
      .catch(() => {
        setSlots([]);
        setSlotsError('No se pudieron cargar los horarios. Tocá reintentar en unos segundos.');
      })
      .finally(() => setLoadingSlots(false));
  }

  useEffect(() => {
    fetchSlots();
  }, [date, modality]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedTime) {
      setError('Elegí un horario disponible.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/public/appointments', {
        ...form,
        date,
        time: selectedTime,
        modality,
      });
      setSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo registrar el turno.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-brand-700 mb-6">
          <ArrowLeft className="w-4 h-4" /> Volver al inicio
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">
          <h1 className="text-2xl font-bold text-slate-900">Turnero Online</h1>
          <p className="text-sm text-slate-500 mt-1">
            Elegí modalidad, día y horario disponible para solicitar tu consulta.
          </p>

          {success ? (
            <div className="mt-6 p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ¡Turno solicitado!
              </div>
              <p className="text-sm mt-2">{success.message}</p>
              <Link
                to="/"
                className="inline-block mt-4 text-sm font-medium text-brand-700 hover:underline"
              >
                Volver a la página principal
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Modalidad</label>
                <div className="grid grid-cols-2 gap-3">
                  {['PRESENCIAL', 'VIRTUAL'].map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setModality(m)}
                      className={`py-2.5 rounded-xl border text-sm font-medium transition ${
                        modality === m
                          ? 'bg-brand-600 text-white border-brand-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-brand-500'
                      }`}
                    >
                      {m === 'PRESENCIAL' ? 'Presencial' : 'Virtual'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  <Calendar className="w-4 h-4 inline mr-1" /> Fecha
                </label>
                <input
                  type="date"
                  min={getTodayISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  <Clock className="w-4 h-4 inline mr-1" /> Horarios disponibles
                </label>
                {loadingSlots ? (
                  <p className="text-xs text-slate-500">Buscando horarios disponibles...</p>
                ) : slotsError ? (
                  <div className="text-xs text-red-700 bg-red-50 p-3 rounded-lg flex items-center justify-between gap-2">
                    <span>{slotsError}</span>
                    <button
                      type="button"
                      onClick={fetchSlots}
                      className="underline font-medium shrink-0"
                    >
                      Reintentar
                    </button>
                  </div>
                ) : slots.length === 0 ? (
                  <p className="text-xs text-amber-700 bg-amber-50 p-3 rounded-lg">
                    No hay horarios disponibles para esta fecha (Lun a Vie de 09:00 a 18:00). Probá con otro día.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {slots.map((slot) => (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setSelectedTime(slot)}
                        className={`py-2 rounded-lg text-sm font-medium border transition ${
                          selectedTime === slot
                            ? 'bg-brand-600 text-white border-brand-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-brand-500'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nombre y apellido *</label>
                  <input
                    type="text"
                    required
                    value={form.guestName}
                    onChange={(e) => setForm({ ...form, guestName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Teléfono / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={form.guestPhone}
                    onChange={(e) => setForm({ ...form, guestPhone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={form.guestEmail}
                  onChange={(e) => setForm({ ...form, guestEmail: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Motivo breve de consulta</label>
                <textarea
                  rows={3}
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  placeholder="Opcional: contame brevemente qué te trae a consulta..."
                />
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}

              <button
                type="submit"
                disabled={submitting || !selectedTime}
                className="w-full py-3 rounded-xl bg-brand-600 text-white font-medium hover:bg-brand-700 disabled:opacity-50 transition"
              >
                {submitting ? 'Confirmando...' : 'Confirmar solicitud de turno'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
