import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import MainLayout from './layouts/MainLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import { AdminAuthProvider } from './hooks/useAdminAuth.jsx';
import Home from './pages/Home.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import SponsorsPage from './pages/SponsorsPage.jsx';
import NotFound from './pages/NotFound.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminSponsorships from './pages/AdminSponsorships.jsx';
import AdminGallery from './pages/AdminGallery.jsx';

// Wraps all /admin pages so they can share the sign-in state.
function AdminRoot() {
  return (
    <AdminAuthProvider>
      <Outlet />
    </AdminAuthProvider>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public website */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/sponsors" element={<SponsorsPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin area */}
      <Route path="/admin" element={<AdminRoot />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="login" element={<AdminLogin />} />

        {/* Everything inside AdminLayout requires a verified admin */}
        <Route element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="sponsorships" element={<AdminSponsorships />} />
          <Route path="gallery" element={<AdminGallery />} />
        </Route>
      </Route>
    </Routes>
  );
}