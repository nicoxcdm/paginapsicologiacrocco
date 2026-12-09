import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MailCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function RegisterPage() {
  const { register, verifyEmail } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const prefillEmail = location.state?.verifyEmail || '';

  const [step, setStep] = useState(prefillEmail ? 'verify' : 'register');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: prefillEmail,
    password: '',
  });
  const [code, setCode] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (!/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      setError('La contraseña debe incluir al menos 1 mayúscula y 1 número.');
      return;
    }

    setLoading(true);
    try {
      const data = await register(form);
      setStep('verify');
      setResendCooldown(60);
      setInfoMsg(
        data.devCode
          ? `Código de verificación (modo prueba sin SMTP): ${data.devCode}`
          : 'Te enviamos un código de 6 dígitos a tu correo.'
      );
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo completar el registro.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await verifyEmail(form.email, code);
      navigate('/turnos');
    } catch (err) {
      setError(err.response?.data?.error || 'Código inválido o vencido.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (resendCooldown > 0) return;
    setError('');
    try {
      const res = await api.post('/auth/resend-verification', { email: form.email });
      setResendCooldown(60);
      setInfoMsg(
        res.data.devCode
          ? `Nuevo código (modo prueba sin SMTP): ${res.data.devCode}`
          : res.data.message
      );
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo reenviar el código.');
    }
  }

  return (
    <div className="min-h-screen bg-brand-50/40 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-brand-100 shadow-sm p-6">
        <div className="flex flex-col items-center mb-4">
          <img src="/logo-full.png" alt="Benjamín Crocco" className="h-20 w-auto object-contain mb-2" />
          <div className="flex items-center gap-2 text-brand-700">
            {step === 'register' ? <UserPlus className="w-4 h-4" /> : <MailCheck className="w-4 h-4" />}
            <h1 className="font-serif text-xl font-semibold">
              {step === 'register' ? 'Crear cuenta' : 'Validar email'}
            </h1>
          </div>
        </div>

        {step === 'register' ? (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nombre y apellido *</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Teléfono / WhatsApp *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña *</label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                placeholder="Mín. 8 caracteres, 1 mayúscula y 1 número"
              />
            </div>

            {error && <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50"
            >
              {loading ? 'Creando cuenta...' : 'Registrarme'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4">
            <p className="text-xs text-slate-600 text-center">
              Ingresá el código de 6 dígitos enviado a <strong>{form.email}</strong>.
            </p>
            {infoMsg && <p className="text-xs text-brand-700 bg-brand-50 p-2.5 rounded-lg">{infoMsg}</p>}
            <input
              type="text"
              required
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full text-center tracking-[0.4em] text-lg font-semibold rounded-xl border border-slate-300 px-3 py-2.5"
            />
            {error && <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50"
            >
              {loading ? 'Verificando...' : 'Confirmar código'}
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0}
              className="w-full text-xs text-brand-700 hover:underline disabled:opacity-50"
            >
              {resendCooldown > 0 ? `Reenviar código en ${resendCooldown}s` : 'Reenviar código'}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-slate-500 mt-4">
          ¿Ya tenés cuenta?{' '}
          <Link to="/login" className="text-brand-700 font-medium hover:underline">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
