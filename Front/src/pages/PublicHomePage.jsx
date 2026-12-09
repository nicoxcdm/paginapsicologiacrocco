import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, MapPin, MessageCircle, ShieldCheck, Video } from 'lucide-react';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '5493816383046';
const PROFESSIONAL_NAME = import.meta.env.VITE_PROFESSIONAL_NAME || 'Lic. Benjamín Crocco';
const MATRICULA = import.meta.env.VITE_PROFESSIONAL_MATRICULA || 'M.P. 4919';
const ZONE = import.meta.env.VITE_PROFESSIONAL_ZONE || 'Tucumán';

export default function PublicHomePage() {
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hola, te escribo desde la web para hacer una consulta sobre turnos.'
  )}`;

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
        <section className="max-w-5xl mx-auto px-4 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
            <div className="md:col-span-7">
              <span className="inline-block px-3.5 py-1 rounded-md bg-brand-100 text-brand-700 text-xs font-semibold tracking-wider uppercase mb-4">
                Psicología Clínica y Evaluaciones
              </span>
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
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-accent-teal text-white font-medium hover:bg-brand-700 transition shadow-sm"
                >
                  <MessageCircle className="w-5 h-5" /> Consulta rápida por WhatsApp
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

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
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
                Elegís si preferís consulta presencial o virtual.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
                Seleccionás un día y horario disponible.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
                Cargás tus datos básicos y recibo el aviso al instante.
              </li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="bg-brand-50/50 border-t border-brand-100 py-6 text-center text-xs text-brand-700/80">
        © {new Date().getFullYear()} {PROFESSIONAL_NAME} · {MATRICULA}
      </footer>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Consultar por WhatsApp"
        className="fixed bottom-5 right-5 z-30 flex items-center gap-2 px-4 py-3 rounded-full bg-accent-teal text-white shadow-lg hover:bg-brand-700 transition"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline text-sm font-medium">WhatsApp</span>
      </a>
    </div>
  );
}
