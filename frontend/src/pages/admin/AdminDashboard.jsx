import { useEffect, useState, memo, useMemo } from 'react';
import {
  getDashboardStats,
  getUserStatistics,
  getLoanStatistics,
  getTransactionStatistics,
  getPendingLoans,
  approveLoan,
  rejectLoan,
  getAllUsers
} from '../../api/adminApi';
import toast from 'react-hot-toast';
import { BarChart3, Users, FileText, TrendingUp, AlertCircle, CheckCircle, XCircle, Search } from 'lucide-react';
import '../../App.css';

const StatCard = memo(({ label, value, icon: Icon, color = '#4B0082', subtext = null }) => (
  <div style={{
    background: 'white',
    padding: '20px',
    borderRadius: '16px',
    border: '1px solid #eee',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
    borderTop: `4px solid ${color}`,
    transition: 'all 0.3s ease'
  }}
  onMouseEnter={(e) => {
    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
    e.currentTarget.style.transform = 'translateY(-4px)';
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
    e.currentTarget.style.transform = 'translateY(0)';
  }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ margin: 0, color: '#888', fontSize: '13px', fontWeight: '500', textTransform: 'uppercase' }}>
          {label}
        </p>
        <h2 style={{ margin: '12px 0 0 0', fontSize: '32px', fontWeight: 'bold', color: color }}>
          {value}
        </h2>
        {subtext && (
          <p style={{ margin: '8px 0 0 0', color: '#999', fontSize: '12px' }}>
            {subtext}
          </p>
        )}
      </div>
      <div style={{ opacity: 0.15, color }}>
        <Icon size={40} />
      </div>
    </div>
  </div>
));

const UserRow = memo(({ user }) => (
  <tr style={{ borderTop: '1px solid #eee', transition: 'background 0.2s' }}
  onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
  >
    <td style={{ padding: '14px 16px', textAlign: 'left' }}>
      <div>
        <p style={{ margin: 0, fontWeight: '500', fontSize: '14px' }}>{user.full_name}</p>
        <p style={{ margin: '4px 0 0 0', color: '#888', fontSize: '12px' }}>{user.email}</p>
      </div>
    </td>
    <td style={{ padding: '14px 16px', textAlign: 'left', color: '#666', fontSize: '14px' }}>
      {user.email}
    </td>
    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
      <span style={{
        display: 'inline-block',
        padding: '4px 10px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '500',
        background: user.role === 'admin' ? '#fee2e2' : '#f3e8ff',
        color: user.role === 'admin' ? '#991b1b' : '#5b21b6'
      }}>
        {user.role}
      </span>
    </td>
    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
      <span style={{
        display: 'inline-block',
        padding: '4px 10px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '500',
        background: user.is_active ? '#dcfce7' : '#fee2e2',
        color: user.is_active ? '#166534' : '#991b1b'
      }}>
        {user.is_active ? 'Active' : 'Inactive'}
      </span>
    </td>
    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
      <span style={{
        display: 'inline-block',
        padding: '4px 10px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '500',
        background: user.kyc_status === 'verified' ? '#dcfce7' : user.kyc_status === 'pending' ? '#fef9c3' : '#fee2e2',
        color: user.kyc_status === 'verified' ? '#166534' : user.kyc_status === 'pending' ? '#854d0e' : '#991b1b',
        textTransform: 'capitalize'
      }}>
        {user.kyc_status}
      </span>
    </td>
  </tr>
));

const LoanCard = memo(({ loan, onApprove, onReject }) => (
  <div style={{
    background: 'white',
    padding: '20px',
    borderRadius: '12px',
    border: '1px solid #eee',
    marginBottom: '12px',
    transition: 'all 0.3s ease'
  }}
  onMouseEnter={(e) => {
    e.currentTarget.style.boxShadow = '0 4px 12px rgba(75, 0, 130, 0.1)';
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.boxShadow = 'none';
  }}
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '20px', alignItems: 'start' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', textTransform: 'uppercase' }}>
            {loan.loan_type}
          </h3>
          <span style={{
            background: '#4B0082',
            color: 'white',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            ₹{loan.amount_requested?.toLocaleString('en-IN') || 0}
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginTop: '12px' }}>
          <div>
            <p style={{ margin: 0, color: '#888', fontSize: '12px' }}>Tenure</p>
            <p style={{ margin: '4px 0 0 0', fontSize: '15px', fontWeight: '600' }}>
              {loan.tenure_months || 0} months
            </p>
          </div>
          <div>
            <p style={{ margin: 0, color: '#888', fontSize: '12px' }}>Employment</p>
            <p style={{ margin: '4px 0 0 0', fontSize: '15px', fontWeight: '600', textTransform: 'capitalize' }}>
              {loan.employment_type || 'N/A'}
            </p>
          </div>
          <div>
            <p style={{ margin: 0, color: '#888', fontSize: '12px' }}>Monthly Income</p>
            <p style={{ margin: '4px 0 0 0', fontSize: '15px', fontWeight: '600' }}>
              ₹{loan.monthly_income?.toLocaleString('en-IN') || 0}
            </p>
          </div>
        </div>
        <div style={{ marginTop: '12px' }}>
          <p style={{ margin: 0, color: '#888', fontSize: '12px' }}>Purpose</p>
          <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#444' }}>
            {loan.purpose || 'Not specified'}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexDirection: 'column', minWidth: '120px' }}>
        <button
          onClick={() => onApprove(loan._id || loan.id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: '#16a34a',
            color: 'white',
            padding: '10px 14px',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '500',
            fontSize: '14px',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.background = '#15803d'}
          onMouseLeave={(e) => e.target.style.background = '#16a34a'}
        >
          <CheckCircle size={16} />
          Approve
        </button>
        <button
          onClick={() => onReject(loan._id || loan.id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: '#dc2626',
            color: 'white',
            padding: '10px 14px',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '500',
            fontSize: '14px',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.background = '#b91c1c'}
          onMouseLeave={(e) => e.target.style.background = '#dc2626'}
        >
          <XCircle size={16} />
          Reject
        </button>
      </div>
    </div>
  </div>
));

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [userStats, setUserStats] = useState(null);
  const [loanStats, setLoanStats] = useState(null);
  const [transactionStats, setTransactionStats] = useState(null);
  const [loans, setLoans] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchUser, setSearchUser] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [dashboardData, userStatsData, loanStatsData, transactionStatsData, pendingLoansData, usersData] = await Promise.all([
        getDashboardStats(),
        getUserStatistics(),
        getLoanStatistics(),
        getTransactionStatistics(),
        getPendingLoans(),
        getAllUsers({ limit: 50 })
      ]);
      setStats(dashboardData);
      setUserStats(userStatsData);
      setLoanStats(loanStatsData);
      setTransactionStats(transactionStatsData);
      setLoans(pendingLoansData);
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveLoan = async (loanId) => {
    try {
      const loan = loans.find(l => l._id === loanId || l.id === loanId);
      if (!loan) {
        toast.error('Loan not found');
        return;
      }

      await approveLoan(loanId, {
        status: 'approved',
        amount_approved: loan.amount_requested,
        interest_rate: 10.5,
        admin_remarks: 'Approved after review'
      });
      toast.success('Loan approved successfully');
      loadDashboardData();
    } catch (error) {
      console.error('Error approving loan:', error);
      toast.error(error.response?.data?.detail || 'Failed to approve loan');
    }
  };

  const handleRejectLoan = async (loanId) => {
    try {
      await rejectLoan(loanId, 'Does not meet criteria');
      toast.success('Loan rejected');
      loadDashboardData();
    } catch (error) {
      console.error('Error rejecting loan:', error);
      toast.error(error.response?.data?.detail || 'Failed to reject loan');
    }
  };

  const filteredUsers = useMemo(() =>
    users.filter(u =>
      u.full_name.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email.toLowerCase().includes(searchUser.toLowerCase())
    ),
    [users, searchUser]
  );

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: '#888' }}>
        <div style={{ fontSize: '18px', margin: '40px 0' }}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', background: '#f5f6fa', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: '0 0 8px 0' }}>Admin Dashboard</h1>
        <p style={{ color: '#888', margin: 0, fontSize: '14px' }}>Manage users, loans, and system statistics</p>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
          marginBottom: '28px'
        }}>
          <StatCard label="Total Users" value={stats.total_users} icon={Users} color="#2196F3" />
          <StatCard label="Active Users" value={stats.active_users} icon={TrendingUp} color="#4CAF50" />
          <StatCard label="Total Accounts" value={stats.total_accounts} icon={FileText} color="#FF9800" />
          <StatCard label="Pending Loans" value={stats.pending_loans} icon={AlertCircle} color="#F44336" />
          <StatCard label="Approved Loans" value={stats.approved_loans} icon={CheckCircle} color="#4CAF50" />
          <StatCard label="Total Transactions" value={stats.total_transactions} icon={BarChart3} color="#00BCD4" />
          <StatCard
            label="Total Balance"
            value={`₹${stats.total_balance?.toLocaleString('en-IN') || 0}`}
            icon={TrendingUp}
            color="#9C27B0"
          />
          <StatCard
            label="Transaction Volume"
            value={`₹${stats.total_transaction_amount?.toLocaleString('en-IN') || 0}`}
            icon={BarChart3}
            color="#607D8B"
          />
        </div>
      )}

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '24px',
        borderBottom: '2px solid #eee',
        background: 'white',
        padding: '0 0 0 0',
        borderRadius: '12px 12px 0 0'
      }}>
        {['overview', 'users', 'loans'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '14px 24px',
              border: 'none',
              background: activeTab === tab ? 'white' : 'transparent',
              color: activeTab === tab ? '#4B0082' : '#888',
              cursor: 'pointer',
              fontWeight: activeTab === tab ? '600' : '500',
              fontSize: '14px',
              borderBottom: activeTab === tab ? '3px solid #4B0082' : 'none',
              transition: 'all 0.2s',
              textTransform: 'capitalize'
            }}
            onMouseEnter={(e) => {
              if (activeTab !== tab) e.target.style.color = '#4B0082';
            }}
            onMouseLeave={(e) => {
              if (activeTab !== tab) e.target.style.color = '#888';
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '0 0 12px 12px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            {userStats && (
              <div>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>User Statistics</h3>
                <div style={{ display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                    <span style={{ color: '#666', fontWeight: '500' }}>KYC Pending</span>
                    <span style={{ fontWeight: 'bold' }}>{userStats.kyc_pending}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                    <span style={{ color: '#666', fontWeight: '500' }}>KYC Verified</span>
                    <span style={{ fontWeight: 'bold' }}>{userStats.kyc_verified}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                    <span style={{ color: '#666', fontWeight: '500' }}>Admins</span>
                    <span style={{ fontWeight: 'bold' }}>{userStats.admins}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                    <span style={{ color: '#666', fontWeight: '500' }}>Customers</span>
                    <span style={{ fontWeight: 'bold' }}>{userStats.customers}</span>
                  </div>
                </div>
              </div>
            )}

            {loanStats && (
              <div>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>Loan Statistics</h3>
                <div style={{ display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                    <span style={{ color: '#666', fontWeight: '500' }}>Applied</span>
                    <span style={{ fontWeight: 'bold' }}>{loanStats.applied}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                    <span style={{ color: '#666', fontWeight: '500' }}>Under Review</span>
                    <span style={{ fontWeight: 'bold' }}>{loanStats.under_review}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                    <span style={{ color: '#666', fontWeight: '500' }}>Disbursed</span>
                    <span style={{ fontWeight: 'bold' }}>{loanStats.disbursed}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                    <span style={{ color: '#666', fontWeight: '500' }}>Closed</span>
                    <span style={{ fontWeight: 'bold' }}>{loanStats.closed}</span>
                  </div>
                </div>
              </div>
            )}

            {transactionStats && (
              <div>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>Today's Transactions</h3>
                <div style={{ display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                    <span style={{ color: '#666', fontWeight: '500' }}>Count</span>
                    <span style={{ fontWeight: 'bold' }}>{transactionStats.today_transactions}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                    <span style={{ color: '#666', fontWeight: '500' }}>Volume</span>
                    <span style={{ fontWeight: 'bold', color: '#4CAF50' }}>
                      ₹{transactionStats.today_amount?.toLocaleString('en-IN') || 0}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '0 0 12px 12px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
        }}>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', border: '1px solid #ddd', borderRadius: '8px', background: '#f9fafb' }}>
              <Search size={18} color="#888" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                style={{
                  flex: 1,
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>
              {searchUser ? 'No users match your search' : 'No users found'}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '14px'
              }}>
                <thead style={{ background: '#f9fafb' }}>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '14px 16px', fontWeight: '600', color: '#666' }}>
                      User
                    </th>
                    <th style={{ textAlign: 'left', padding: '14px 16px', fontWeight: '600', color: '#666' }}>
                      Email
                    </th>
                    <th style={{ textAlign: 'center', padding: '14px 16px', fontWeight: '600', color: '#666' }}>
                      Role
                    </th>
                    <th style={{ textAlign: 'center', padding: '14px 16px', fontWeight: '600', color: '#666' }}>
                      Status
                    </th>
                    <th style={{ textAlign: 'center', padding: '14px 16px', fontWeight: '600', color: '#666' }}>
                      KYC
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <UserRow key={user._id || user.id} user={user} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Loans Tab */}
      {activeTab === 'loans' && (
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '0 0 12px 12px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
        }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
            Pending Loan Applications ({loans.length})
          </h3>

          {loans.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>
              No pending loan applications
            </div>
          ) : (
            loans.map(loan => (
              <LoanCard
                key={loan._id || loan.id}
                loan={loan}
                onApprove={handleApproveLoan}
                onReject={handleRejectLoan}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}