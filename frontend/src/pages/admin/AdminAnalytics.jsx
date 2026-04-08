import { useEffect, useState } from 'react';
import { 
  getTransactionStatistics, 
  getUserStatistics, 
  getLoanStatistics 
} from '../../api/adminApi';
import { 
  TrendingUp, Users, FileText, CreditCard, 
  DollarSign, BarChart3, PieChart
} from 'lucide-react';

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [userStats, loanStats, txnStats] = await Promise.all([
        getUserStatistics(),
        getLoanStatistics(),
        getTransactionStatistics()
      ]);
      setStats({ userStats, loanStats, txnStats });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      padding: '24px',
      background: '#f5f6fa',
      minHeight: '100vh'
    },
    header: {
      marginBottom: '24px'
    },
    title: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#1a1a2e',
      margin: 0
    },
    subtitle: {
      color: '#888',
      fontSize: '14px',
      marginTop: '4px'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '20px',
      marginBottom: '24px'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
    },
    statCard: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    },
    iconBox: {
      width: '60px',
      height: '60px',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    statInfo: {
      flex: 1
    },
    statLabel: {
      color: '#888',
      fontSize: '13px',
      marginBottom: '4px'
    },
    statValue: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#1a1a2e'
    },
    chartSection: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
      gap: '20px'
    },
    chartCard: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
    },
    chartTitle: {
      fontSize: '16px',
      fontWeight: 'bold',
      color: '#1a1a2e',
      marginBottom: '20px'
    },
    barChart: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    },
    barItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    barLabel: {
      width: '100px',
      fontSize: '13px',
      color: '#666'
    },
    barContainer: {
      flex: 1,
      height: '24px',
      backgroundColor: '#f0f0f0',
      borderRadius: '12px',
      overflow: 'hidden'
    },
    barFill: {
      height: '100%',
      borderRadius: '12px',
      transition: 'width 0.5s ease'
    },
    barValue: {
      width: '60px',
      textAlign: 'right',
      fontWeight: '600',
      fontSize: '14px'
    },
    pieContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '20px'
    },
    pieChart: {
      width: '120px',
      height: '120px',
      borderRadius: '50%',
      position: 'relative'
    },
    pieLegend: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    },
    legendItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '13px'
    },
    legendDot: {
      width: '12px',
      height: '12px',
      borderRadius: '50%'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    th: {
      textAlign: 'left',
      padding: '12px',
      borderBottom: '2px solid #eee',
      color: '#888',
      fontSize: '12px',
      textTransform: 'uppercase'
    },
    td: {
      padding: '12px',
      borderBottom: '1px solid #f0f0f0',
      fontSize: '14px'
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={{ textAlign: 'center', padding: '60px' }}>
          Loading analytics...
        </div>
      </div>
    );
  }

  const { userStats, loanStats, txnStats } = stats || {};

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Analytics Dashboard</h1>
        <p style={styles.subtitle}>Comprehensive system analytics and statistics</p>
      </div>

      {/* Stats Grid */}
      <div style={styles.grid}>
        <div style={styles.card}>
          <div style={styles.statCard}>
            <div style={{ ...styles.iconBox, backgroundColor: '#e3f2fd' }}>
              <Users size={28} color="#1976d2" />
            </div>
            <div style={styles.statInfo}>
              <p style={styles.statLabel}>Total Users</p>
              <p style={styles.statValue}>{userStats?.customers + userStats?.admins || 0}</p>
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.statCard}>
            <div style={{ ...styles.iconBox, backgroundColor: '#e8f5e9' }}>
              <CreditCard size={28} color="#388e3c" />
            </div>
            <div style={styles.statInfo}>
              <p style={styles.statLabel}>Total Accounts</p>
              <p style={styles.statValue}>{userStats?.customers || 0}</p>
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.statCard}>
            <div style={{ ...styles.iconBox, backgroundColor: '#fff3e0' }}>
              <FileText size={28} color="#f57c00" />
            </div>
            <div style={styles.statInfo}>
              <p style={styles.statLabel}>Total Loans</p>
              <p style={styles.statValue}>
                {(loanStats?.applied || 0) + (loanStats?.under_review || 0) + (loanStats?.approved || 0)}
              </p>
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.statCard}>
            <div style={{ ...styles.iconBox, backgroundColor: '#fce4ec' }}>
              <DollarSign size={28} color="#c2185b" />
            </div>
            <div style={styles.statInfo}>
              <p style={styles.statLabel}>Today's Transactions</p>
              <p style={styles.statValue}>{txnStats?.today_transactions || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div style={styles.chartSection}>
        {/* User Distribution */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>User Distribution</h3>
          <div style={styles.barChart}>
            <div style={styles.barItem}>
              <span style={styles.barLabel}>Customers</span>
              <div style={styles.barContainer}>
                <div style={{ 
                  ...styles.barFill, 
                  width: '85%',
                  backgroundColor: '#4B0082'
                }} />
              </div>
              <span style={styles.barValue}>{userStats?.customers || 0}</span>
            </div>
            <div style={styles.barItem}>
              <span style={styles.barLabel}>Admins</span>
              <div style={styles.barContainer}>
                <div style={{ 
                  ...styles.barFill, 
                  width: '15%',
                  backgroundColor: '#e94560'
                }} />
              </div>
              <span style={styles.barValue}>{userStats?.admins || 0}</span>
            </div>
            <div style={styles.barItem}>
              <span style={styles.barLabel}>KYC Verified</span>
              <div style={styles.barContainer}>
                <div style={{ 
                  ...styles.barFill, 
                  width: `${Math.min(((userStats?.kyc_verified || 0) / (userStats?.customers || 1)) * 100, 100)}%`,
                  backgroundColor: '#4CAF50'
                }} />
              </div>
              <span style={styles.barValue}>{userStats?.kyc_verified || 0}</span>
            </div>
            <div style={styles.barItem}>
              <span style={styles.barLabel}>KYC Pending</span>
              <div style={styles.barContainer}>
                <div style={{ 
                  ...styles.barFill, 
                  width: `${Math.min(((userStats?.kyc_pending || 0) / (userStats?.customers || 1)) * 100, 100)}%`,
                  backgroundColor: '#FF9800'
                }} />
              </div>
              <span style={styles.barValue}>{userStats?.kyc_pending || 0}</span>
            </div>
          </div>
        </div>

        {/* Loan Status Distribution */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Loan Status Distribution</h3>
          <div style={styles.barChart}>
            <div style={styles.barItem}>
              <span style={styles.barLabel}>Applied</span>
              <div style={styles.barContainer}>
                <div style={{ 
                  ...styles.barFill, 
                  width: '40%',
                  backgroundColor: '#2196F3'
                }} />
              </div>
              <span style={styles.barValue}>{loanStats?.applied || 0}</span>
            </div>
            <div style={styles.barItem}>
              <span style={styles.barLabel}>Under Review</span>
              <div style={styles.barContainer}>
                <div style={{ 
                  ...styles.barFill, 
                  width: '25%',
                  backgroundColor: '#FF9800'
                }} />
              </div>
              <span style={styles.barValue}>{loanStats?.under_review || 0}</span>
            </div>
            <div style={styles.barItem}>
              <span style={styles.barLabel}>Approved</span>
              <div style={styles.barContainer}>
                <div style={{ 
                  ...styles.barFill, 
                  width: '20%',
                  backgroundColor: '#4CAF50'
                }} />
              </div>
              <span style={styles.barValue}>{loanStats?.approved || 0}</span>
            </div>
            <div style={styles.barItem}>
              <span style={styles.barLabel}>Disbursed</span>
              <div style={styles.barContainer}>
                <div style={{ 
                  ...styles.barFill, 
                  width: '10%',
                  backgroundColor: '#9C27B0'
                }} />
              </div>
              <span style={styles.barValue}>{loanStats?.disbursed || 0}</span>
            </div>
            <div style={styles.barItem}>
              <span style={styles.barLabel}>Closed</span>
              <div style={styles.barContainer}>
                <div style={{ 
                  ...styles.barFill, 
                  width: '5%',
                  backgroundColor: '#607D8B'
                }} />
              </div>
              <span style={styles.barValue}>{loanStats?.closed || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Volume Card */}
      <div style={{ ...styles.chartCard, marginTop: '20px' }}>
        <h3 style={styles.chartTitle}>Transaction Overview</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          <div>
            <p style={{ color: '#888', fontSize: '13px', marginBottom: '4px' }}>Today's Count</p>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1a1a2e' }}>
              {txnStats?.today_transactions || 0}
            </p>
          </div>
          <div>
            <p style={{ color: '#888', fontSize: '13px', marginBottom: '4px' }}>Today's Volume</p>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#4CAF50' }}>
              ₹{(txnStats?.today_amount || 0).toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <p style={{ color: '#888', fontSize: '13px', marginBottom: '4px' }}>Weekly Transactions</p>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1a1a2e' }}>
              {txnStats?.weekly_transactions || 0}
            </p>
          </div>
          <div>
            <p style={{ color: '#888', fontSize: '13px', marginBottom: '4px' }}>Weekly Volume</p>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#2196F3' }}>
              ₹{(txnStats?.weekly_amount || 0).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
