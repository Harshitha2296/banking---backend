import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

export default function AdminProtectedRoute() {
  const { isAuthenticated, role } = useSelector((state) => state.auth);
  if (!isAuthenticated) {
    return <Navigate to='/login' replace />;
  }

  if (role !== 'admin') {
    return <Navigate to='/' replace />;
  }

  return <Outlet />;
}
