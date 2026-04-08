import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/authSlice';
import {
  LayoutDashboard, CreditCard, ArrowLeftRight,
  Receipt, TrendingUp, FileText, LogOut, ShieldCheck, Users, User, Settings
} from 'lucide-react';

const userNavItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/accounts', icon: CreditCard, label: 'Accounts' },
  { to: '/transactions', icon: Receipt, label: 'Transactions' },
  { to: '/transfer', icon: ArrowLeftRight, label: 'Transfer' },
  { to: '/loans', icon: FileText, label: 'Loans' },
  { to: '/analytics', icon: TrendingUp, label: 'Analytics' },
  { to: '/profile', icon: User, label: 'Profile' },
];

const adminNavItems = [
  { to: '/admin', icon: ShieldCheck, label: 'Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/profile', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  const styles = {
    sidebar: {
      width: '260px',
      height: '100vh',
      backgroundColor: '#4B0082',
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      left: 0,
      top: 0,
      boxShadow: '2px 0 10px rgba(0,0,0,0.2)'
    },
    header: {
      padding: '20px',
      borderBottom: '1px solid #6a0dad',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    logo: {
      width: '40px',
      height: '40px',
      backgroundColor: 'white',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#4B0082',
      fontWeight: 'bold'
    },
    nav: {
      flex: 1,
      padding: '10px'
    },
    link: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '12px 15px',
      borderRadius: '8px',
      color: '#ddd',
      textDecoration: 'none',
      marginBottom: '5px',
      transition: '0.3s'
    },
    activeLink: {
      backgroundColor: 'white',
      color: '#4B0082',
      fontWeight: 'bold'
    },
    footer: {
      padding: '10px',
      borderTop: '1px solid #6a0dad'
    },
    logoutBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      width: '100%',
      padding: '12px',
      borderRadius: '8px',
      background: 'none',
      border: 'none',
      color: '#ddd',
      cursor: 'pointer'
    }
  };

  return (
    <aside style={styles.sidebar}>
      
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logo}>B</div>
        <div>
          <div style={{ fontWeight: 'bold' }}>{role === 'admin' ? 'Admin Panel' : 'BankApp'}</div>
          <div style={{ fontSize: '12px', color: '#ccc' }}>{role === 'admin' ? 'Administrator' : 'Digital Banking'}</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={styles.nav}>
        {(role === 'admin' ? adminNavItems : userNavItems).map((item) => {
          const NavIcon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/' || item.to === '/admin'}
              style={({ isActive }) => ({
                ...styles.link,
                ...(isActive ? styles.activeLink : {})
              })}
            >
              <NavIcon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={styles.footer}>
        <button
          onClick={() => dispatch(logout())}
          style={styles.logoutBtn}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = 'red';
            e.target.style.color = 'white';
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.color = '#ddd';
          }}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>

    </aside>
  );
}