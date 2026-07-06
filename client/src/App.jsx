import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Gallery from './pages/Gallery';
import PhotoDetails from './pages/PhotoDetails';
import ShareView from './pages/ShareView';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import ManagePhotos from './pages/ManagePhotos';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';
import './index.css';

const Sidebar = () => {
  const { logout } = useAuth();
  const location = useLocation();

  const menuItems = [
    { path: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/admin/upload', icon: '📤', label: 'Upload Photos' },
    { path: '/admin/manage', icon: '🖼️', label: 'Manage Photos' },
    { path: '/admin/settings', icon: '⚙️', label: 'Settings' },
  ];

  return (
    <aside className="admin-sidebar">
      <div className="sidebar-header">
        <h2>Admin Panel</h2>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button onClick={logout} className="sidebar-logout">
          Logout
        </button>
      </div>
    </aside>
  );
};

const PublicLayout = () => (
  <>
    <Navbar />
    <main className="main-content">
      <Outlet />
    </main>
    <Footer />
  </>
);

const AdminLayout = () => (
  <div className="admin-layout">
    <div className="admin-container">
      <Sidebar />
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  </div>
);

const PublicRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Share route (no layout) */}
          <Route path="/share/:code" element={<ShareView />} />

          {/* Public routes with layout */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/photo/:id" element={<PhotoDetails />} />
          </Route>

          {/* Admin login */}
          <Route path="/admin/login" element={<PublicRoute />}>
            <Route index element={<AdminLogin />} />
          </Route>

          {/* Admin routes */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="upload" element={<Upload />} />
            <Route path="manage" element={<ManagePhotos />} />
            <Route path="settings" element={<Settings />} />
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
