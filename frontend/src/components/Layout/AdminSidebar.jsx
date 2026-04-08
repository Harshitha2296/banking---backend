import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/authSlice';
import {
  LayoutDashboard, ShieldCheck, Users, FileText, 
  ArrowLeftRight, TrendingUp, Settings, LogOut,
  CreditCard, Receipt, Gift
} from 'lucide-react';

const adminNavItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/users', icon: Users, label: 'User Management' },
  { to: '/admin/loans', icon: FileText, label: 'Loan Approvals' },
  { to: '/admin/schemes', icon: Gift, label: 'Schemes' },
  { to: '/admin/transactions', icon: ArrowLeftRight, label: 'All Transactions' },
  { to: '/admin/record-transaction', icon: Receipt, label: 'Record Transaction' },
  { to: '/admin/analytics', icon: TrendingUp, label: 'Analytics' },
  { to: '/admin/profile', icon: Settings, label: 'Settings' },
];

export default function AdminSidebar() {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  const styles = {
    sidebar: {
      width: '260px',
      height: '100vh',
      backgroundColor: '#1a1a2e',
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      left: 0,
      top: 0,
      boxShadow: '4px 0 20px rgba(0,0,0,0.3)'
    },
    header: {
      padding: '20px',
      borderBottom: '1px solid #333',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    logo: {
      width: '45px',
      height: '45px',
      backgroundColor: '#e94560',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontWeight: 'bold',
      fontSize: '20px'
    },
    nav: {
      flex: 1,
      padding: '15px 10px',
      overflowY: 'auto'
    },
    navSection: {
      marginBottom: '20px'
    },
    navSectionTitle: {
      fontSize: '11px',
      textTransform: 'uppercase',
      color: '#888',
      padding: '8px 15px',
      fontWeight: '600',
      letterSpacing: '1px'
    },
    link: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px 15px',
      borderRadius: '8px',
      color: '#ccc',
      textDecoration: 'none',
      marginBottom: '4px',
      transition: 'all 0.3s ease',
      fontSize: '14px'
    },
    activeLink: {
      backgroundColor: '#e94560',
      color: 'white',
      fontWeight: '600',
      boxShadow: '0 4px 15px rgba(233, 69, 96, 0.3)'
    },
    footer: {
      padding: '15px',
      borderTop: '1px solid #333'
    },
    logoutBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      width: '100%',
      padding: '12px',
      borderRadius: '8px',
      background: 'rgba(233, 69, 96, 0.1)',
      border: '1px solid #e94560',
      color: '#e94560',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.3s'
    }
  };

  return (
    <aside style={styles.sidebar}>
      
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logo}>B</div>
        <div>
          <div style={{ fontWeight: 'bold', fontSize: '16px' }}>Admin Panel</div>
          <div style={{ fontSize: '11px', color: '#888' }}>BankApp Administrator</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={styles.nav}>
        <div style={styles.navSection}>
          <div style={styles.navSectionTitle}>Main</div>
          {adminNavItems.slice(0, 2).map((item) => {
            const NavIcon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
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
        </div>

        <div style={styles.navSection}>
          <div style={styles.navSectionTitle}>Management</div>
          {adminNavItems.slice(2, 6).map((item) => {
            const NavIcon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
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
        </div>

        <div style={styles.navSection}>
          <div style={styles.navSectionTitle}>System</div>
          {adminNavItems.slice(6).map((item) => {
            const NavIcon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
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
        </div>
      </nav>

      {/* Footer */}
      <div style={styles.footer}>
        <button
          onClick={() => dispatch(logout())}
          style={styles.logoutBtn}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = '#e94560';
            e.target.style.color = 'white';
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = 'rgba(233, 69, 96, 0.1)';
            e.target.style.color = '#e94560';
          }}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>

    </aside>
  );
}
