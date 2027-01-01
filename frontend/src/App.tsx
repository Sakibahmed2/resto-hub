import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import MenuPage from './pages/public/Menu';
import MenuDetailsPage from './pages/public/MenuDetails';
import ReservePage from './pages/public/Reserve';
import TrackPage from './pages/public/Track';
import AdminLoginPage from './pages/Login';
import AdminOverviewPage from './pages/admin/AdminDashboard';
import AdminReservationsPage from './pages/admin/AdminReservations';
import AdminOrdersPage from './pages/admin/AdminOrder';
import AdminAlertsPage from './pages/admin/AdminAlerts';
import AdminMenuPage from './pages/admin/AdminMenu';
import AdminMenuCreatePage from './pages/admin/AddMenu';
import AdminMenuEditPage from './pages/admin/EditMenu';


function ProtectedAdmin() {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminLayout /> : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Public / Guest Pages */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<MenuPage />} />
              <Route path="/menu/:id" element={<MenuDetailsPage />} />
              <Route path="/reserve" element={<ReservePage />} />
              <Route path="/track" element={<TrackPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
            </Route>

            {/* Protected Admin Console (separate nested pages) */}
            <Route path="/admin" element={<ProtectedAdmin />}>
              <Route index element={<AdminOverviewPage />} />
              <Route path="menu" element={<AdminMenuPage />} />
              <Route path="menu/new" element={<AdminMenuCreatePage />} />
              <Route path="menu/:id/edit" element={<AdminMenuEditPage />} />
              <Route path="reservations" element={<AdminReservationsPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="alerts" element={<AdminAlertsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}