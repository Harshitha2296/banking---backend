import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import Transactions from './pages/Transactions';
import Transfer from './pages/Transfer';
import Loans from './pages/Loans';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import Bills from './pages/Bills';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProfile from './pages/admin/AdminProfile';
import UserManagement from './pages/admin/UserManagement';
import LoanApprovals from './pages/admin/LoanApprovals';
import SchemesManagement from './pages/admin/SchemesManagement';
import RecordTransaction from './pages/admin/RecordTransaction';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AllTransactions from './pages/admin/AllTransactions';
import ProtectedRoute from './components/Layout/ProtectedRoute';
import AdminProtectedRoute from './components/Layout/AdminProtectedRoute';
import Layout from './components/Layout/Layout';
import AdminLayout from './components/Layout/AdminLayout';
import './App.css';

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Toaster position='top-right' />
        <Routes>
          {/* Public Routes */}
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />

          {/* User Routes - Protected */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path='/' element={<Dashboard />} />
              <Route path='/accounts' element={<Accounts />} />
              <Route path='/transactions' element={<Transactions />} />
              <Route path='/transfer' element={<Transfer />} />
              <Route path='/loans' element={<Loans />} />
              <Route path='/bills' element={<Bills />} />
              <Route path='/analytics' element={<Analytics />} />
              <Route path='/profile' element={<Profile />} />
            </Route>
          </Route>

          {/* Admin Routes - Protected with Admin Layout */}
          <Route element={<AdminProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path='/admin' element={<AdminDashboard />} />
              <Route path='/admin/users' element={<UserManagement />} />
              <Route path='/admin/loans' element={<LoanApprovals />} />
              <Route path='/admin/schemes' element={<SchemesManagement />} />
              <Route path='/admin/transactions' element={<AllTransactions />} />
              <Route path='/admin/record-transaction' element={<RecordTransaction />} />
              <Route path='/admin/analytics' element={<AdminAnalytics />} />
              <Route path='/admin/profile' element={<AdminProfile />} />
            </Route>
          </Route>

          {/* Catch all - redirect to home */}
          <Route path='*' element={<Navigate to='/' />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}
