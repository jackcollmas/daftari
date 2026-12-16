import { Route, Routes } from './lib/router.jsx';
import { ROLES, ROUTES } from './config/app.js';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';

import AdminOverview from './pages/admin/Overview.jsx';
import AdminInventory from './pages/admin/Inventory.jsx';
import AdminSales from './pages/admin/Sales.jsx';
import AdminStaff from './pages/admin/Staff.jsx';
import AdminSettings from './pages/admin/Settings.jsx';

import SalesToday from './pages/sales/Today.jsx';
import SalesSell from './pages/sales/Sell.jsx';
import SalesHistory from './pages/sales/History.jsx';

/**
 * Route table. Paths come from ROUTES so a URL change is a one-line edit.
 * Admin and sales girl live on separate route trees, each behind its own gate
 * and sharing the same dashboard shell.
 */
export default function App() {
  return (
    <Routes>
      <Route path={ROUTES.home} element={<Home />} />
      <Route path={ROUTES.login} element={<Login />} />

      <Route
        path={ROUTES.admin.root}
        element={
          <ProtectedRoute role={ROLES.ADMIN}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path={ROUTES.admin.overview} element={<AdminOverview />} />
        <Route path={ROUTES.admin.inventory} element={<AdminInventory />} />
        <Route path={ROUTES.admin.sales} element={<AdminSales />} />
        <Route path={ROUTES.admin.staff} element={<AdminStaff />} />
        <Route path={ROUTES.admin.settings} element={<AdminSettings />} />
      </Route>

      <Route
        path={ROUTES.sales.root}
        element={
          <ProtectedRoute role={ROLES.SALES}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path={ROUTES.sales.overview} element={<SalesToday />} />
        <Route path={ROUTES.sales.sell} element={<SalesSell />} />
        <Route path={ROUTES.sales.history} element={<SalesHistory />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
