import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PanelLayout from './layouts/PanelLayout';
import PublicHomePage from './pages/PublicHomePage';
import BookingPage from './pages/BookingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import PatientPortalPage from './pages/PatientPortalPage';
import AgendaPage from './pages/AgendaPage';
import PatientsPage from './pages/PatientsPage';
import EvaluationsPage from './pages/EvaluationsPage';
import ArticlesAdminPage from './pages/ArticlesAdminPage';
import ArticleDetailPage from './pages/ArticleDetailPage';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Cargando...</div>;
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'PROFESSIONAL' ? '/panel' : '/mi-cuenta'} replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicHomePage />} />
          <Route path="/articulos/:id" element={<ArticleDetailPage />} />
          <Route
            path="/turnos"
            element={
              <ProtectedRoute>
                <BookingPage />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route path="/olvide-contrasena" element={<ForgotPasswordPage />} />

          <Route
            path="/mi-cuenta"
            element={
              <ProtectedRoute role="PATIENT">
                <PatientPortalPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/panel"
            element={
              <ProtectedRoute role="PROFESSIONAL">
                <PanelLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AgendaPage />} />
            <Route path="pacientes" element={<PatientsPage />} />
            <Route path="evaluaciones" element={<EvaluationsPage />} />
            <Route path="articulos" element={<ArticlesAdminPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
