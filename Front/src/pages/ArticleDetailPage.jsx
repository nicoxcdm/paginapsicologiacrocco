import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';
import api from '../services/api';

export default function ArticleDetailPage() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/articles/${id}`)
      .then((res) => setArticle(res.data.article))
      .catch(() => setError('No se encontró el artículo solicitado.'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="min-h-screen bg-white text-brand-900 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-brand-700 hover:underline mb-6">
          <ArrowLeft className="w-4 h-4" /> Volver al inicio
        </Link>

        {loading ? (
          <p className="text-sm text-slate-500">Cargando artículo...</p>
        ) : error || !article ? (
          <p className="text-sm text-red-600">{error || 'Artículo no disponible.'}</p>
        ) : (
          <article className="space-y-6">
            <header>
              <p className="text-xs text-brand-500 font-medium">
                {new Date(article.createdAt).toLocaleDateString('es-AR', { dateStyle: 'long' })} · Lic. Benjamín Crocco
              </p>
              <h1 className="font-serif text-3xl md:text-4xl font-semibold text-brand-900 mt-2 leading-tight">
                {article.title}
              </h1>
              {article.excerpt && <p className="mt-3 text-base text-slate-600">{article.excerpt}</p>}
            </header>

            {article.coverImageUrl && (
              <img
                src={article.coverImageUrl}
                alt={article.title}
                className="w-full max-h-[460px] object-cover rounded-2xl border border-brand-100 shadow-sm"
              />
            )}

            <div className="text-slate-700 leading-relaxed whitespace-pre-wrap text-base">
              {article.content}
            </div>

            <div className="pt-8 mt-8 border-t border-brand-100 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-500">¿Querés consultar por un turno presencial o virtual?</p>
              <Link
                to="/turnos"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
              >
                <Calendar className="w-4 h-4" /> Sacar turno online
              </Link>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
