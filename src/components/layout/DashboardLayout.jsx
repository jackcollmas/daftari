import { useState } from 'react';
import { Outlet } from '../../lib/router.jsx';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} onNavigate={close} />
      {menuOpen ? <div className="scrim" onClick={close} /> : null}
      <div className="main">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
