import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { setCredentials } from '../store/authSlice';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import '../App.css';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loginAs, setLoginAs] = useState('user'); // 'user' or 'admin'
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', {
        ...form,
        role: loginAs === 'admin' ? 'admin' : 'customer'
      });
      
      if (loginAs === 'admin' && res.data.role !== 'admin') {
        toast.error('Invalid credentials for admin login');
        setLoading(false);
        return;
      }
      
      if (loginAs === 'user' && res.data.role === 'admin') {
        toast.error('Admin accounts should use Admin login');
        setLoading(false);
        return;
      }
      
      dispatch(setCredentials(res.data));
      toast.success(`Welcome back${loginAs === 'admin' ? ', Admin' : ''}!`);
      navigate(res.data.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      const errorDetail = err.response?.data?.detail;
      let errorMessage = 'Login failed';
      if (typeof errorDetail === 'string') {
        errorMessage = errorDetail;
      } else if (Array.isArray(errorDetail) && errorDetail.length > 0) {
        errorMessage = errorDetail[0].msg || 'Invalid input';
      }
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        
        <div className="login-header">
          <div className="logo">B</div>
          <h1>Welcome Back</h1>
          <p>Sign in to your account</p>
        </div>

        {/* Login Type Selection */}
        <div className="login-type-selector">
          <button
            type="button"
            className={`login-type-btn ${loginAs === 'user' ? 'active' : ''}`}
            onClick={() => setLoginAs('user')}
          >
            <span className="btn-icon">👤</span>
            Login as User
          </button>
          <button
            type="button"
            className={`login-type-btn ${loginAs === 'admin' ? 'active' : ''}`}
            onClick={() => setLoginAs('admin')}
          >
            <span className="btn-icon">🛡️</span>
            Login as Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          
          <div>
            <label>Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label>Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Signing in...' : `Sign In as ${loginAs === 'admin' ? 'Admin' : 'User'}`}
          </button>

        </form>

        <p className="login-footer">
          Don't have an account? <Link to="/register">Register</Link>
        </p>

        {loginAs === 'admin' && (
          <p className="admin-credentials-hint">
            <small>Default admin: admin@bankapp.com / admin123</small>
          </p>
        )}

      </div>
    </div>
  );
}