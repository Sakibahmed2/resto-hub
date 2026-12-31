import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import CartDrawer from './components/CartDrawer';
import MenuPage from './pages/MenuPage';
import ReservePage from './pages/ReservePage';
import TrackPage from './pages/TrackPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboard from './pages/AdminDashboardPage';
import Navbar from './components/NavBar';

function ProtectedAdmin() {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminDashboard /> : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Navbar />
          <CartDrawer />
          <Routes>
            <Route path="/" element={<MenuPage />} />
            <Route path="/reserve" element={<ReservePage />} />
            <Route path="/track" element={<TrackPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<ProtectedAdmin />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}