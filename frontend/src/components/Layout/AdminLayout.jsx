import AdminSidebar from './AdminSidebar';
import { Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="app-container">
      <AdminSidebar />
      <div className="main-content">
        <Outlet />
      </div>
    </div>
  );
}
