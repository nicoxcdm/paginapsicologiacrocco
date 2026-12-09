import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const passwordReset = location.state?.passwordReset;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === 'PROFESSIONAL') {
        navigate('/panel');
      } else {
        navigate(from || '/turnos');
      }
    } catch (err) {
      const data = err.response?.data;
      if (data?.requiresVerification) {
        navigate('/registro', { state: { verifyEmail: data.email || email } });
        return;
      }
      setError(data?.error || 'Credenciales incorrectas.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-brand-50/40 flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-brand-100 shadow-sm p-6">
        <div className="flex flex-col items-center mb-5">
          <img
            src="/logo-full.png"
            alt="Benjamín Crocco Psicólogo"
            className="h-24 w-auto object-contain mb-3"
          />
          <div className="flex items-center gap-2 text-brand-700">
            <Lock className="w-4 h-4" />
            <h1 className="font-serif text-xl font-semibold">Iniciar sesión</h1>
          </div>
          {from === '/turnos' && (
            <p className="text-xs text-slate-500 mt-1 text-center">
              Iniciá sesión para elegir tu turno online.
            </p>
          )}
        </div>

        {passwordReset && (
          <p className="text-xs text-emerald-700 bg-emerald-50 p-2.5 rounded-lg mb-4">
            Contraseña actualizada. Ya podés iniciar sesión.
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-slate-700">Contraseña</label>
              <Link to="/olvide-contrasena" className="text-xs text-brand-700 hover:underline">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {error && <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50"
          >
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-600 mt-5">
          ¿No tenés cuenta?{' '}
          <Link to="/registro" className="text-brand-700 font-semibold hover:underline">
            Registrate
          </Link>
        </p>
        <Link to="/" className="block text-center text-xs text-slate-400 hover:text-brand-700 mt-2">
          Volver al sitio público
        </Link>
      </div>
    </div>
  );
}
