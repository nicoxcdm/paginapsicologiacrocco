import { useEffect, useState } from 'react';
import { FileUp, Plus, Search } from 'lucide-react';
import api from '../services/api';
import { compressImageIfNeeded } from '../utils/imageCompress';

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);

  const [newPatient, setNewPatient] = useState({
    fullName: '',
    phone: '',
    email: '',
    initialReason: '',
    modality: 'PRESENCIAL',
  });
  const [evolutionText, setEvolutionText] = useState('');

  async function loadPatients() {
    const res = await api.get('/clinic/patients', { params: search ? { q: search } : {} });
    setPatients(res.data.patients || []);
  }

  async function loadPatientDetail(id) {
    const res = await api.get(`/clinic/patients/${id}`);
    setSelected(res.data.patient);
  }

  useEffect(() => {
    loadPatients();
  }, [search]);

  async function handleCreatePatient(e) {
    e.preventDefault();
    const res = await api.post('/clinic/patients', newPatient);
    setShowNew(false);
    setNewPatient({ fullName: '', phone: '', email: '', initialReason: '', modality: 'PRESENCIAL' });
    await loadPatients();
    loadPatientDetail(res.data.patient.id);
  }

  async function handleAddEvolution(e) {
    e.preventDefault();
    if (!selected || !evolutionText.trim()) return;
    await api.post(`/clinic/patients/${selected.id}/evolutions`, { content: evolutionText });
    setEvolutionText('');
    loadPatientDetail(selected.id);
  }

  async function handleUploadFile(e) {
    const rawFile = e.target.files?.[0];
    if (!rawFile || !selected) return;
    const file = await compressImageIfNeeded(rawFile);
    const fd = new FormData();
    fd.append('file', file);
    await api.post(`/clinic/patients/${selected.id}/attachments`, fd);
    e.target.value = '';
    loadPatientDetail(selected.id);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pacientes e Historia Clínica</h1>
          <p className="text-sm text-slate-500">Ficha individual, evolución sesión a sesión y adjuntos.</p>
        </div>
        <button
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
        >
          <Plus className="w-4 h-4" /> Nuevo paciente
        </button>
      </div>

      {showNew && (
        <form
          onSubmit={handleCreatePatient}
          className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <input
            placeholder="Nombre completo *"
            required
            value={newPatient.fullName}
            onChange={(e) => setNewPatient({ ...newPatient, fullName: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            placeholder="Teléfono / WhatsApp *"
            required
            value={newPatient.phone}
            onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="email"
            placeholder="Email"
            value={newPatient.email}
            onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            placeholder="Motivo de consulta inicial"
            value={newPatient.initialReason}
            onChange={(e) => setNewPatient({ ...newPatient, initialReason: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-2"
          />
          <button
            type="submit"
            className="rounded-lg bg-brand-600 text-white text-sm font-medium px-4 py-2 hover:bg-brand-700"
          >
            Crear ficha
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              placeholder="Buscar paciente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div className="space-y-1.5 max-h-[540px] overflow-y-auto">
            {patients.map((p) => (
              <button
                key={p.id}
                onClick={() => loadPatientDetail(p.id)}
                className={`w-full text-left p-3 rounded-xl border transition ${
                  selected?.id === p.id
                    ? 'border-brand-500 bg-brand-50'
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <div className="font-medium text-sm text-slate-900">{p.fullName}</div>
                <div className="text-xs text-slate-500">{p.phone}</div>
                {p.appointments?.length > 0 && (
                  <span className="inline-block mt-1 text-[11px] px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                    {p.appointments.length} sesión(es) adeudada(s)
                  </span>
                )}
              </button>
            ))}
            {patients.length === 0 && (
              <p className="text-xs text-slate-500 text-center py-6">Sin pacientes cargados.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          {!selected ? (
            <p className="text-sm text-slate-500">Seleccioná un paciente para ver su historia clínica.</p>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4 flex flex-wrap justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selected.fullName}</h2>
                  <p className="text-xs text-slate-500">
                    {selected.phone} {selected.email ? `· ${selected.email}` : ''} · {selected.modality}
                  </p>
                  {selected.initialReason && (
                    <p className="text-sm text-slate-700 mt-2">
                      <strong>Motivo inicial:</strong> {selected.initialReason}
                    </p>
                  )}
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium cursor-pointer hover:bg-slate-50 h-fit">
                  <FileUp className="w-4 h-4" /> Adjuntar PDF / Imagen
                  <input type="file" className="hidden" onChange={handleUploadFile} />
                </label>
              </div>

              <form onSubmit={handleAddEvolution} className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Nueva evolución de sesión</label>
                <textarea
                  rows={3}
                  value={evolutionText}
                  onChange={(e) => setEvolutionText(e.target.value)}
                  placeholder="Escribí las notas de la sesión..."
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
                >
                  Guardar evolución
                </button>
              </form>

              <div>
                <h3 className="text-sm font-semibold text-slate-800 mb-2">
                  Evoluciones ({selected.evolutions?.length || 0})
                </h3>
                <div className="space-y-3">
                  {(selected.evolutions || []).map((ev) => (
                    <div key={ev.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="text-xs font-medium text-brand-700 mb-1">
                        {new Date(ev.sessionDate).toLocaleDateString('es-AR', { dateStyle: 'long' })}
                      </p>
                      <p className="text-sm text-slate-700 whitespace-pre-wrap">{ev.content}</p>
                    </div>
                  ))}
                </div>
              </div>

              {selected.attachments?.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-800 mb-2">Archivos adjuntos</h3>
                  <ul className="space-y-1.5 text-sm">
                    {selected.attachments.map((att) => (
                      <li key={att.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                        <span className="truncate">{att.originalName}</span>
                        <span className="text-xs text-slate-500">
                          {(att.sizeBytes / 1024).toFixed(0)} KB
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
