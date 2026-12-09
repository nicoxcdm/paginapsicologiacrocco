import { useEffect, useState } from 'react';
import { Eye, EyeOff, ImagePlus, Plus, Trash2 } from 'lucide-react';
import api from '../services/api';
import { compressImageIfNeeded } from '../utils/imageCompress';

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ArticlesAdminPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    excerpt: '',
    content: '',
    coverImageUrl: '',
    published: true,
  });

  async function loadArticles() {
    setLoading(true);
    try {
      const res = await api.get('/articles/admin/all');
      setArticles(res.data.articles || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadArticles();
  }, []);

  function openNew() {
    setEditingId(null);
    setForm({ title: '', excerpt: '', content: '', coverImageUrl: '', published: true });
    setError('');
    setShowForm(true);
  }

  function openEdit(art) {
    setEditingId(art.id);
    setForm({
      title: art.title,
      excerpt: art.excerpt || '',
      content: art.content,
      coverImageUrl: art.coverImageUrl || '',
      published: art.published,
    });
    setError('');
    setShowForm(true);
  }

  async function handleImageSelect(e) {
    const raw = e.target.files?.[0];
    if (!raw) return;
    if (!raw.type.startsWith('image/')) {
      setError('Seleccioná una imagen válida (JPG o PNG).');
      return;
    }
    const compressed = await compressImageIfNeeded(raw, 1200, 0.75);
    const dataUrl = await fileToDataUrl(compressed);
    setForm((prev) => ({ ...prev, coverImageUrl: dataUrl }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await api.patch(`/articles/${editingId}`, form);
      } else {
        await api.post('/articles', form);
      }
      setShowForm(false);
      setEditingId(null);
      loadArticles();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar el artículo.');
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(art) {
    await api.patch(`/articles/${art.id}`, { published: !art.published });
    loadArticles();
  }

  async function handleDelete(id) {
    if (!window.confirm('¿Eliminar este artículo permanentemente?')) return;
    await api.delete(`/articles/${id}`);
    loadArticles();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Artículos y Publicaciones</h1>
          <p className="text-sm text-slate-500">
            Escribí artículos con imagen para publicarlos en tu página principal.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
        >
          <Plus className="w-4 h-4" /> Nuevo artículo
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm space-y-4">
          <h2 className="font-serif text-lg font-semibold text-brand-900">
            {editingId ? 'Editar artículo' : 'Escribir nuevo artículo'}
          </h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Título *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              placeholder="Ej: Cómo manejar la ansiedad en el día a día"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Resumen breve (opcional)</label>
            <input
              type="text"
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              placeholder="Una frase corta que aparece en la tarjeta de la página principal..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Imagen de portada</label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium cursor-pointer hover:bg-slate-50">
                <ImagePlus className="w-4 h-4 text-brand-600" /> Subir imagen (JPG / PNG)
                <input type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleImageSelect} />
              </label>
              {form.coverImageUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, coverImageUrl: '' })}
                  className="text-xs text-red-600 hover:underline"
                >
                  Quitar imagen
                </button>
              )}
            </div>
            {form.coverImageUrl && (
              <img
                src={form.coverImageUrl}
                alt="Vista previa"
                className="mt-3 h-40 w-full max-w-sm object-cover rounded-xl border border-brand-100"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Contenido del artículo *</label>
            <textarea
              rows={8}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              placeholder="Escribí tu artículo acá..."
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="rounded border-slate-300"
            />
            Publicar inmediatamente en la página principal
          </label>

          {error && <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg">{error}</p>}

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50"
            >
              {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Publicar artículo'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Cargando artículos...</p>
      ) : articles.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
          Todavía no escribiste ningún artículo. Tocá <strong>Nuevo artículo</strong> para publicar el primero.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {articles.map((art) => (
            <div
              key={art.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {art.coverImageUrl && (
                  <img src={art.coverImageUrl} alt={art.title} className="w-full h-44 object-cover" />
                )}
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                        art.published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {art.published ? 'Publicado' : 'Borrador'}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(art.createdAt).toLocaleDateString('es-AR')}
                    </span>
                  </div>
                  <h3 className="font-serif font-semibold text-slate-900 text-base">{art.title}</h3>
                  {art.excerpt && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{art.excerpt}</p>}
                </div>
              </div>

              <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(art)}
                    className="text-xs font-medium text-brand-700 hover:underline"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => togglePublished(art)}
                    className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-brand-700"
                  >
                    {art.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {art.published ? 'Ocultar' : 'Publicar'}
                  </button>
                </div>
                <button
                  onClick={() => handleDelete(art.id)}
                  className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
