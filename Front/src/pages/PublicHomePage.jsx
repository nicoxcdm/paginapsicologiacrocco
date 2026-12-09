import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, ExternalLink, MapPin, Play, ShieldCheck, Video } from 'lucide-react';
import api from '../services/api';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '5493816383046';
const WHATSAPP_DISPLAY = '+54 9 3816 38-3046';
const PROFESSIONAL_NAME = import.meta.env.VITE_PROFESSIONAL_NAME || 'Lic. Benjamín Crocco';
const MATRICULA = import.meta.env.VITE_PROFESSIONAL_MATRICULA || 'M.P. 4919';
const ZONE = import.meta.env.VITE_PROFESSIONAL_ZONE || 'Tucumán';
const ADDRESS = 'Av. Mate de Luna 2647, San Miguel de Tucumán, Tucumán';
const INSTAGRAM_URL = 'https://www.instagram.com/psic.benja/';
const TIKTOK_URL = 'https://www.tiktok.com/@benja_crocco?lang=es';

// Si más adelante querés fijar 3 Reels específicos, pegá sus URLs acá (ej: "https://www.instagram.com/reel/XXXX/embed")
const INSTAGRAM_REELS = [];

function WhatsAppIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.458 1.71 6.396L3.1 29l6.774-1.776a12.74 12.74 0 0 0 6.13 1.568h.006c7.058 0 12.796-5.74 12.796-12.8 0-3.42-1.332-6.636-3.75-9.054A12.72 12.72 0 0 0 16.004 3.2zm0 23.434h-.004a10.6 10.6 0 0 1-5.406-1.48l-.388-.23-4.02 1.054 1.074-3.92-.252-.402a10.58 10.58 0 0 1-1.624-5.656c0-5.854 4.764-10.618 10.624-10.618 2.836 0 5.502 1.106 7.506 3.112a10.55 10.55 0 0 1 3.108 7.51c-.002 5.856-4.766 10.63-10.618 10.63zm5.822-7.95c-.318-.16-1.888-.932-2.18-1.038-.292-.106-.504-.16-.716.16-.212.318-.822 1.038-1.008 1.25-.186.212-.372.24-.69.08-.318-.16-1.346-.496-2.564-1.582-.948-.846-1.588-1.89-1.774-2.208-.186-.318-.02-.49.14-.65.144-.142.318-.372.478-.558.16-.186.212-.318.318-.53.106-.212.054-.398-.026-.558-.08-.16-.716-1.728-.982-2.366-.258-.622-.52-.538-.716-.548l-.61-.01c-.212 0-.558.08-.85.398-.292.318-1.114 1.09-1.114 2.656 0 1.568 1.14 3.082 1.3 3.294.16.212 2.244 3.428 5.438 4.806.76.328 1.352.524 1.814.67.762.242 1.456.208 2.004.126.612-.092 1.888-.772 2.154-1.516.266-.744.266-1.382.186-1.516-.08-.132-.292-.212-.61-.372z" />
    </svg>
  );
}

function InstagramIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function TikTokIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

export default function PublicHomePage() {
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    api
      .get('/articles')
      .then((res) => setArticles(res.data.articles || []))
      .catch(() => setArticles([]));
  }, []);

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hola, te escribo desde la web para hacer una consulta sobre turnos.'
  )}`;
  const mapsQuery = encodeURIComponent(ADDRESS);
  const mapsEmbedUrl = `https://www.google.com/maps?q=${mapsQuery}&output=embed`;
  const mapsExternalUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-brand-900">
      <header className="bg-white/95 backdrop-blur border-b border-brand-100 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/logo-mark.png"
              alt="Benjamín Crocco Psicólogo"
              className="h-11 w-auto object-contain"
            />
            <div className="hidden sm:block">
              <span className="font-serif font-semibold text-brand-700 text-base block leading-tight">
                {PROFESSIONAL_NAME}
              </span>
              <span className="text-[11px] text-brand-500">{MATRICULA}</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/turnos"
              className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition"
            >
              Sacar turno
            </Link>
            <Link to="/registro" className="text-xs font-medium text-brand-700 hover:underline">
              Registrarme
            </Link>
            <Link to="/login" className="text-xs text-slate-500 hover:text-brand-700">
              Ingresar
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 1. PRESENTACIÓN + FOTO */}
        <section className="max-w-5xl mx-auto px-4 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
            <div className="md:col-span-7">
              <h1 className="font-serif text-3xl md:text-5xl font-medium text-brand-400 leading-tight">
                Espacio de acompañamiento psicológico presencial y virtual
              </h1>
              <p className="mt-4 text-slate-600 text-base md:text-lg leading-relaxed">
                Servicio de atención psicológica y evaluación a cargo del {PROFESSIONAL_NAME} ({MATRICULA}).
                Acompañamiento a adolescentes y adultos en procesos terapéuticos individuales y
                evaluaciones psicológicas.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/turnos"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 text-white font-medium hover:bg-brand-700 transition shadow-sm"
                >
                  <Calendar className="w-5 h-5" /> Reservar turno online
                </Link>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] text-white font-medium hover:bg-[#1ebe5d] transition shadow-sm"
                >
                  <WhatsAppIcon className="w-5 h-5" /> Consulta rápida por WhatsApp
                </a>
              </div>
            </div>

            <div className="md:col-span-5 flex justify-center md:justify-end">
              <div className="relative w-full max-w-xs sm:max-w-sm">
                <div className="absolute -inset-2 rounded-3xl bg-brand-100/70 -z-10" />
                <img
                  src="/benjamin-crocco.jpg"
                  alt={PROFESSIONAL_NAME}
                  className="w-full h-80 sm:h-96 object-cover object-top rounded-2xl border border-brand-200 shadow-md"
                />
                <div className="mt-3 text-center">
                  <p className="font-serif font-semibold text-brand-700 text-sm">{PROFESSIONAL_NAME}</p>
                  <p className="text-xs text-slate-500">Psicólogo · {MATRICULA} · {ZONE}</p>
                </div>
              </div>
            </div>
          </div>

          {/* 2. UBICACIÓN + GOOGLE MAPS + WHATSAPP */}
          <div className="mt-14 bg-brand-50/70 rounded-3xl border border-brand-100 p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 space-y-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-700">
                  <MapPin className="w-4 h-4" /> Ubicación del consultorio
                </span>
                <h2 className="font-serif text-2xl font-semibold text-brand-900">
                  Av. Mate de Luna 2647
                </h2>
                <p className="text-sm text-slate-600">
                  San Miguel de Tucumán, Tucumán. Atención presencial con turno previo y sesiones virtuales.
                </p>

                <div className="pt-2 flex flex-col sm:flex-row md:flex-col gap-2.5">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] text-white text-sm font-medium hover:bg-[#1ebe5d] transition shadow-sm"
                  >
                    <WhatsAppIcon className="w-5 h-5" /> WhatsApp: {WHATSAPP_DISPLAY}
                  </a>
                  <a
                    href={mapsExternalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-brand-200 text-brand-700 text-sm font-medium hover:bg-brand-50 transition"
                  >
                    <MapPin className="w-4 h-4" /> Abrir en Google Maps
                  </a>
                </div>
              </div>

              <div className="md:col-span-7">
                <div className="overflow-hidden rounded-2xl border border-brand-200 shadow-sm bg-white h-64 md:h-72">
                  <iframe
                    title="Mapa Consultorio Av. Mate de Luna 2647"
                    src={mapsEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. REDES SOCIALES Y ÚLTIMOS 3 VIDEOS DE INSTAGRAM */}
          <div className="mt-12 bg-white rounded-3xl border border-brand-100 p-6 md:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-brand-900">
                  Seguime en redes
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Contenido sobre salud mental, bienestar y psicología en Instagram y TikTok.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white text-sm font-medium hover:opacity-95 transition shadow-sm"
                >
                  <InstagramIcon className="w-4 h-4" /> @psic.benja
                </a>
                <a
                  href={TIKTOK_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition shadow-sm"
                >
                  <TikTokIcon className="w-4 h-4" /> @benja_crocco
                </a>
              </div>
            </div>

            {INSTAGRAM_REELS.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {INSTAGRAM_REELS.slice(0, 3).map((reelUrl, idx) => (
                  <div key={idx} className="rounded-2xl overflow-hidden border border-brand-100 bg-brand-50/40 h-[440px]">
                    <iframe
                      title={`Video de Instagram ${idx + 1}`}
                      src={reelUrl}
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <a
                    key={n}
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="group rounded-2xl border border-brand-100 bg-brand-50/50 p-6 flex flex-col items-center justify-center text-center min-h-[190px] hover:border-brand-400 hover:bg-brand-50 transition"
                  >
                    <div className="w-12 h-12 rounded-full bg-white border border-brand-200 flex items-center justify-center text-brand-600 group-hover:scale-105 transition mb-3 shadow-sm">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                    <p className="text-sm font-semibold text-brand-900">Ver últimos videos en Instagram</p>
                    <p className="text-xs text-slate-500 mt-1 inline-flex items-center gap-1">
                      @psic.benja <ExternalLink className="w-3 h-3" />
                    </p>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* 4. ARTÍCULOS PUBLICADOS */}
          {articles.length > 0 && (
            <div className="mt-12">
              <div className="mb-6">
                <h2 className="font-serif text-2xl font-semibold text-brand-900">
                  Artículos y reflexiones
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Lecturas breves escritas por {PROFESSIONAL_NAME}.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {articles.map((art) => (
                  <Link
                    key={art.id}
                    to={`/articulos/${art.id}`}
                    className="group bg-white rounded-2xl border border-brand-100 overflow-hidden shadow-sm hover:border-brand-400 transition flex flex-col"
                  >
                    {art.coverImageUrl && (
                      <img
                        src={art.coverImageUrl}
                        alt={art.title}
                        className="w-full h-44 object-cover group-hover:scale-[1.02] transition"
                      />
                    )}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] text-brand-500 font-medium">
                          {new Date(art.createdAt).toLocaleDateString('es-AR')}
                        </p>
                        <h3 className="font-serif font-semibold text-brand-900 text-base mt-1 group-hover:text-brand-700">
                          {art.title}
                        </h3>
                        {art.excerpt && (
                          <p className="text-xs text-slate-600 mt-2 line-clamp-3">{art.excerpt}</p>
                        )}
                      </div>
                      <span className="mt-4 text-xs font-semibold text-brand-700">Leer artículo →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* 5. INFO Y TURNERO */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-brand-50/70 p-6 rounded-2xl border border-brand-100">
              <Video className="w-6 h-6 text-brand-500 mb-3" />
              <h2 className="font-semibold text-brand-900">Modalidad</h2>
              <p className="mt-1 text-sm text-slate-600">
                Atención presencial en consultorio y sesiones virtuales por videollamada.
              </p>
            </div>
            <div className="bg-brand-50/70 p-6 rounded-2xl border border-brand-100">
              <MapPin className="w-6 h-6 text-brand-500 mb-3" />
              <h2 className="font-semibold text-brand-900">Zona y franja etaria</h2>
              <p className="mt-1 text-sm text-slate-600">
                Consultorio en {ZONE}. Atención a jóvenes, adolescentes y adultos.
              </p>
            </div>
            <div className="bg-brand-50/70 p-6 rounded-2xl border border-brand-100">
              <ShieldCheck className="w-6 h-6 text-brand-500 mb-3" />
              <h2 className="font-semibold text-brand-900">Confidencialidad</h2>
              <p className="mt-1 text-sm text-slate-600">
                Turnos organizados y manejo confidencial de toda la información clínica.
              </p>
            </div>
          </div>

          <div className="mt-10 bg-brand-50 p-6 md:p-8 rounded-2xl border border-brand-100">
            <h3 className="font-serif text-lg font-medium text-brand-700 mb-4">
              ¿Cómo funciona el turnero online?
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
                Iniciás sesión o creás tu cuenta en segundos.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
                Elegís modalidad (presencial o virtual), día y horario disponible.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
                Confirmás tu turno y recibo el aviso al instante.
              </li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="bg-brand-50/50 border-t border-brand-100 py-6 text-center text-xs text-brand-700/80">
        © {new Date().getFullYear()} {PROFESSIONAL_NAME} · {MATRICULA} · {ZONE}
      </footer>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Consultar por WhatsApp"
        className="fixed bottom-5 right-5 z-30 flex items-center gap-2 px-4 py-3 rounded-full bg-[#25D366] text-white shadow-lg hover:bg-[#1ebe5d] transition"
      >
        <WhatsAppIcon className="w-5 h-5" />
        <span className="hidden sm:inline text-sm font-medium">WhatsApp</span>
      </a>
    </div>
  );
}
