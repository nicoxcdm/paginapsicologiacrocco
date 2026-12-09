import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PanelLayout from './layouts/PanelLayout';
import PublicHomePage from './pages/PublicHomePage';
import BookingPage from './pages/BookingPage';
import LoginPage from './pages/LoginPage';
import AgendaPage from './pages/AgendaPage';
import PatientsPage from './pages/PatientsPage';
import EvaluationsPage from './pages/EvaluationsPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Cargando...</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicHomePage />} />
          <Route path="/turnos" element={<BookingPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/panel"
            element={
              <ProtectedRoute>
                <PanelLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AgendaPage />} />
            <Route path="pacientes" element={<PatientsPage />} />
            <Route path="evaluaciones" element={<EvaluationsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
