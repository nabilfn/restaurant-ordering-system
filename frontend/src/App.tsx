import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CustomerPage from './pages/customer/CustomerPage';
import KitchenPage from './pages/kitchen/KitchenPage';
import POSPage from './pages/pos/POSPage';
import LoginPage from './pages/auth/LoginPage';
import AdminPage from './pages/admin/AdminPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import OrderHistoryPage from './pages/customer/OrderHistoryPage';
import ProtectedRoute from './components/ProtectedRoute';
import PointsPage from './pages/customer/PointsPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes — no login needed */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<CustomerPage />} />
        <Route path="/orders" element={<OrderHistoryPage />} />

        {/* Protected routes — login required */}
        <Route path="/kitchen" element={
          <ProtectedRoute allowedRoles={['kitchen']}>
            <KitchenPage />
          </ProtectedRoute>
        } />
        <Route path="/pos" element={
          <ProtectedRoute allowedRoles={['staff', 'admin']}>
            <POSPage />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminPage />
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={['admin', 'staff']}>
            <DashboardPage />
          </ProtectedRoute>
        } />

        <Route path="/points" element={<PointsPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;