import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import ClientDashboardPage from './pages/ClientDashboardPage';
import ClientSignalerPage from './pages/ClientSignalerPage';
import ClientSitesPage from './pages/ClientSitesPage';
import TechProximitePage from './pages/TechProximitePage';
import TechMissionsPage from './pages/TechMissionsPage';
import InterventionDetailPage from './pages/InterventionDetailPage';

const ProtectedLayout = ({ allowedRoles, children }) => {
  const { user, loading } = useAuth();

  if (loading) return <p style={{ padding: 24 }}>Chargement...</p>;
  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const home = user.role === 'client' ? '/client/tableau-de-bord' : '/technicien/proximite';
    return <Navigate to={home} replace />;
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
};

function App() {
  const { user } = useAuth();
  const home = user
    ? user.role === 'client'
      ? '/client/tableau-de-bord'
      : '/technicien/proximite'
    : '/login';

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route path="/client/tableau-de-bord" element={<ProtectedLayout allowedRoles={['client']}><ClientDashboardPage /></ProtectedLayout>} />
      <Route path="/client/signaler" element={<ProtectedLayout allowedRoles={['client']}><ClientSignalerPage /></ProtectedLayout>} />
      <Route path="/client/sites" element={<ProtectedLayout allowedRoles={['client']}><ClientSitesPage /></ProtectedLayout>} />

      <Route path="/technicien/proximite" element={<ProtectedLayout allowedRoles={['technicien']}><TechProximitePage /></ProtectedLayout>} />
      <Route path="/technicien/missions" element={<ProtectedLayout allowedRoles={['technicien']}><TechMissionsPage /></ProtectedLayout>} />

      <Route path="/interventions/:id" element={<ProtectedLayout allowedRoles={['client', 'technicien']}><InterventionDetailPage /></ProtectedLayout>} />

      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}

export default App;