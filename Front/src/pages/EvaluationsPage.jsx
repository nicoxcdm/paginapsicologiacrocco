import { useEffect, useState } from 'react';
import { FileUp, Plus } from 'lucide-react';
import api from '../services/api';
import { compressImageIfNeeded } from '../utils/imageCompress';

const EVALUATION_TYPES = ['Laboral', 'Psicodiagnóstico', 'Jurídica', 'Orientación Vocacional', 'Otra'];
const STATUS_LABELS = {
  EN_PROCESO: 'En proceso',
  INFORME_ENTREGADO: 'Informe entregado',
  COBRADO: 'Cobrado',
  ADEUDADO: 'Adeudado',
};

export default function EvaluationsPage() {
  const [evaluations, setEvaluations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filterType, setFilterType] = useState('');
  const [showNew, setShowNew] = useState(false);

  const [form, setForm] = useState({
    subjectName: '',
    requester: '',
    evaluationType: 'Laboral',
    status: 'EN_PROCESO',
    observations: '',
    synthesis: '',
  });

  async function loadEvaluations() {
    const res = await api.get('/evaluations', { params: filterType ? { type: filterType } : {} });
    setEvaluations(res.data.evaluations || []);
  }

  async function loadDetail(id) {
    const res = await api.get(`/evaluations/${id}`);
    setSelected(res.data.evaluation);
  }

  useEffect(() => {
    loadEvaluations();
  }, [filterType]);

  async function handleCreate(e) {
    e.preventDefault();
    const res = await api.post('/evaluations', form);
    setShowNew(false);
    setForm({
      subjectName: '',
      requester: '',
      evaluationType: 'Laboral',
      status: 'EN_PROCESO',
      observations: '',
      synthesis: '',
    });
    await loadEvaluations();
    loadDetail(res.data.evaluation.id);
  }

  async function handleStatusChange(id, status) {
    await api.patch(`/evaluations/${id}`, { status });
    await loadEvaluations();
    if (selected?.id === id) loadDetail(id);
  }

  async function handleUpload(e) {
    const rawFile = e.target.files?.[0];
    if (!rawFile || !selected) return;
    const file = await compressImageIfNeeded(rawFile);
    const fd = new FormData();
    fd.append('file', file);
    await api.post(`/evaluations/${selected.id}/attachments`, fd);
    e.target.value = '';
    loadDetail(selected.id);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Módulo Evaluaciones</h1>
          <p className="text-sm text-slate-500">
            Registro separado de Clínica: evaluaciones laborales, psicodiagnósticos, jurídicas y más.
          </p>
        </div>
        <button
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
        >
          <Plus className="w-4 h-4" /> Nueva evaluación
        </button>
      </div>

      {showNew && (
        <form
          onSubmit={handleCreate}
          className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            placeholder="Persona evaluada *"
            required
            value={form.subjectName}
            onChange={(e) => setForm({ ...form, subjectName: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            placeholder="Empresa / Solicitante"
            value={form.requester}
            onChange={(e) => setForm({ ...form, requester: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={form.evaluationType}
            onChange={(e) => setForm({ ...form, evaluationType: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {EVALUATION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <textarea
            rows={2}
            placeholder="Observaciones / Síntesis"
            value={form.observations}
            onChange={(e) => setForm({ ...form, observations: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-2"
          />
          <button
            type="submit"
            className="rounded-lg bg-brand-600 text-white text-sm font-medium px-4 py-2 hover:bg-brand-700 md:col-span-2"
          >
            Guardar evaluación
          </button>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterType('')}
          className={`px-3 py-1.5 rounded-full text-xs font-medium ${
            filterType === '' ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          Todas
        </button>
        {EVALUATION_TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium ${
              filterType === t ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
          {evaluations.map((ev) => (
            <button
              key={ev.id}
              onClick={() => loadDetail(ev.id)}
              className={`w-full text-left p-3 rounded-xl border transition ${
                selected?.id === ev.id ? 'border-brand-500 bg-brand-50' : 'border-slate-100 hover:bg-slate-50'
              }`}
            >
              <div className="font-medium text-sm text-slate-900">{ev.subjectName}</div>
              <div className="text-xs text-slate-500">
                {ev.evaluationType} · {STATUS_LABELS[ev.status]}
              </div>
            </button>
          ))}
          {evaluations.length === 0 && (
            <p className="text-xs text-slate-500 text-center py-6">No hay evaluaciones registradas.</p>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          {!selected ? (
            <p className="text-sm text-slate-500">Seleccioná una evaluación para ver su ficha y adjuntos.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-100 text-brand-700">
                    {selected.evaluationType}
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 mt-2">{selected.subjectName}</h2>
                  {selected.requester && (
                    <p className="text-xs text-slate-500">Solicitante: {selected.requester}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selected.status}
                    onChange={(e) => handleStatusChange(selected.id, e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium"
                  >
                    {Object.entries(STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium cursor-pointer hover:bg-slate-50">
                    <FileUp className="w-4 h-4" /> Adjuntar (auto-comprime fotos)
                    <input type="file" className="hidden" onChange={handleUpload} />
                  </label>
                </div>
              </div>

              {selected.observations && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-800 mb-1">Observaciones / Síntesis</h3>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">{selected.observations}</p>
                </div>
              )}

              <div>
                <h3 className="text-sm font-semibold text-slate-800 mb-2">
                  Protocolos, gráficos e informes ({selected.attachments?.length || 0})
                </h3>
                {selected.attachments?.length ? (
                  <ul className="space-y-1.5 text-sm">
                    {selected.attachments.map((att) => (
                      <li key={att.id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50">
                        <span className="truncate">{att.originalName}</span>
                        <span className="text-xs text-slate-500">
                          {(att.sizeBytes / 1024).toFixed(0)} KB
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">Sin archivos adjuntos todavía.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
