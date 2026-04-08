import { useEffect, useState, useMemo, memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAccounts } from '../store/accountSlice';
import api from '../api/axiosInstance';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, Eye, EyeOff, Clock, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import EMICalculator from "../components/ui/EMICalculator";

const StatCard = memo(({ label, value, icon: Icon, color = '#4B0082', trend = null }) => (
  <div style={{
    background: 'linear-gradient(135deg, ' + color + ', ' + adjustBrightness(color, 20) + ')',
    color: 'white',
    padding: '20px',
    borderRadius: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    position: 'relative',
    overflow: 'hidden'
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px', marginBottom: '8px' }}>{label}</p>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>{value}</h2>
        {trend && (
          <p style={{ fontSize: '12px', marginTop: '8px', opacity: 0.9 }}>
            {trend}
          </p>
        )}
      </div>
      <div style={{ opacity: 0.3, position: 'absolute', right: '-10px', top: '-10px' }}>
        <Icon size={60} />
      </div>
    </div>
  </div>
));

const AccountCard = memo(({ account, onClick }) => (
  <div
    onClick={onClick}
    style={{
      background: 'white',
      padding: '16px',
      borderRadius: '12px',
      border: '1px solid #eee',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      marginBottom: '12px'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.boxShadow = '0 8px 20px rgba(75, 0, 130, 0.15)';
      e.currentTarget.style.transform = 'translateY(-2px)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.boxShadow = 'none';
      e.currentTarget.style.transform = 'translateY(0)';
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <p style={{ margin: 0, fontWeight: '600', fontSize: '16px', textTransform: 'capitalize' }}>
          {account.account_type} Account
        </p>
        <p style={{ margin: '6px 0 0 0', color: '#888', fontSize: '13px' }}>
          ••••{account.account_number.slice(-4)}
        </p>
        <p style={{ margin: '4px 0 0 0', color: '#4B0082', fontSize: '12px', fontWeight: '500' }}>
          Status: <span style={{ color: '#16a34a' }}>Active</span>
        </p>
      </div>
      <div>
        <p style={{ margin: 0, color: '#4B0082', fontSize: '24px', fontWeight: 'bold', textAlign: 'right' }}>
          ₹{account.balance.toLocaleString('en-IN')}
        </p>
      </div>
    </div>
  </div>
));

const TransactionItem = memo(({ txn }) => (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 0',
    borderBottom: '1px solid #eee',
    transition: 'background 0.2s'
  }}
  onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
  >
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flex: 1 }}>
      <div style={{
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        background: txn.transaction_type === 'credit' ? '#dcfce7' : '#fee2e2',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {txn.transaction_type === 'credit'
          ? <TrendingUp size={18} color="#16a34a" />
          : <TrendingDown size={18} color="#dc2626" />}
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0, fontWeight: '500', fontSize: '14px' }}>
          {txn.description || (txn.transaction_type === 'credit' ? 'Received' : 'Sent')}
        </p>
        <p style={{ margin: '4px 0 0 0', color: '#888', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Clock size={12} />
          {new Date(txn.created_at).toLocaleDateString('en-IN')}
        </p>
      </div>
    </div>
    <p style={{
      color: txn.transaction_type === 'credit' ? '#16a34a' : '#dc2626',
      fontWeight: 'bold',
      fontSize: '16px',
      margin: 0
    }}>
      {txn.transaction_type === 'credit' ? '+' : '-'}₹{txn.amount.toLocaleString('en-IN')}
    </p>
  </div>
));

export default function Dashboard() {
  const dispatch = useDispatch();
  const { accounts } = useSelector((state) => state.account);
  const { user } = useSelector((state) => state.auth);
  const [analytics, setAnalytics] = useState(null);
  const [recentTxns, setRecentTxns] = useState([]);
  const [hideBalance, setHideBalance] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dispatch(fetchAccounts());
    api.get('/api/analytics/summary').then(r => setAnalytics(r.data)).catch(err => console.error(err));
  }, [dispatch]);

  useEffect(() => {
    if (accounts.length > 0) {
      api.get(`/api/accounts/${accounts[0]._id}/transactions?limit=5`)
        .then(r => setRecentTxns(r.data))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [accounts]);

  const totalBalance = useMemo(() =>
    accounts.reduce((sum, acc) => sum + acc.balance, 0),
    [accounts]
  );

  const displayBalance = hideBalance ? '••••••••' : `₹${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const monthlySpentPercent = analytics?.total_limit ? ((analytics.total_spent_30d / analytics.total_limit) * 100).toFixed(1) : 0;
  const monthlyReceivedPercent = analytics?.total_limit ? ((analytics.total_received_30d / analytics.total_limit) * 100).toFixed(1) : 0;

  return (
    <div style={{ padding: '24px', background: '#f5f6fa', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: '0 0 8px 0' }}>Welcome back, {user?.full_name?.split(' ')[0]}!</h1>
        <p style={{ color: '#888', margin: 0, fontSize: '14px' }}>Here's your financial overview</p>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px',
        marginBottom: '28px'
      }}>
        <div style={{ position: 'relative' }}>
          <StatCard
            label="Total Balance"
            value={displayBalance}
            icon={Wallet}
            color="#4B0082"
            trend={`${accounts.length} account(s)`}
          />
          <button
            onClick={() => setHideBalance(!hideBalance)}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'none',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center'
            }}
            title="Toggle balance visibility"
          >
            {hideBalance ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <StatCard
          label="Spent (30 days)"
          value={`₹${(analytics?.total_spent_30d || 0).toLocaleString('en-IN')}`}
          icon={TrendingDown}
          color="#dc2626"
          trend={`${monthlySpentPercent}% of capacity`}
        />

        <StatCard
          label="Received (30 days)"
          value={`₹${(analytics?.total_received_30d || 0).toLocaleString('en-IN')}`}
          icon={TrendingUp}
          color="#16a34a"
          trend="Incoming"
        />
      </div>

      {/* Two Column Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '24px',
        marginBottom: '24px'
      }}>
        {/* Accounts Section */}
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '16px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
          border: '1px solid #eee'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>My Accounts</h2>
            <Link to="/accounts" style={{
              color: '#4B0082',
              textDecoration: 'none',
              fontSize: '13px',
              fontWeight: '500',
              padding: '6px 12px',
              borderRadius: '6px',
              transition: 'background 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.target.style.background = '#f3e8ff'}
            onMouseLeave={(e) => e.target.style.background = 'transparent'}
            >
              View All →
            </Link>
          </div>

          {accounts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#aaa' }}>
              <p>No accounts yet. Let's create one to get started!</p>
              <Link to="/accounts" style={{
                color: '#4B0082',
                textDecoration: 'none',
                fontWeight: '500'
              }}>Create Account</Link>
            </div>
          ) : (
            accounts.slice(0, 3).map(acc => (
              <AccountCard key={acc._id} account={acc} />
            ))
          )}
        </div>

        {/* Quick Actions */}
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '16px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
          border: '1px solid #eee'
        }}>
          <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>Quick Actions</h2>
          <div style={{ display: 'grid', gap: '12px' }}>
            <Link to="/transfer" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 16px',
              background: '#f3e8ff',
              border: '1px solid #e9d5ff',
              borderRadius: '10px',
              textDecoration: 'none',
              color: '#333',
              transition: 'all 0.2s',
              fontWeight: '500'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#e9d5ff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#f3e8ff';
            }}
            >
              <ArrowUpRight size={18} color="#4B0082" />
              Send Money
            </Link>
            <Link to="/loans" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 16px',
              background: '#ecfdf5',
              border: '1px solid #bbf7d0',
              borderRadius: '10px',
              textDecoration: 'none',
              color: '#333',
              transition: 'all 0.2s',
              fontWeight: '500'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#d1fae5';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#ecfdf5';
            }}
            >
              <CheckCircle size={18} color="#16a34a" />
              Apply for Loan
            </Link>
            <Link to="/bills" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 16px',
              background: '#fef9c3',
              border: '1px solid #fef08a',
              borderRadius: '10px',
              textDecoration: 'none',
              color: '#333',
              transition: 'all 0.2s',
              fontWeight: '500'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#fef08a';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#fef9c3';
            }}
            >
              <CheckCircle size={18} color="#ca8a04" />
              Pay Bills
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div style={{
        background: 'white',
        padding: '24px',
        borderRadius: '16px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
        border: '1px solid #eee',
        marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>Recent Transactions</h2>
          <Link to="/transactions" style={{
            color: '#4B0082',
            textDecoration: 'none',
            fontSize: '13px',
            fontWeight: '500',
            padding: '6px 12px',
            borderRadius: '6px',
            transition: 'background 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.background = '#f3e8ff'}
          onMouseLeave={(e) => e.target.style.background = 'transparent'}
          >
            View All →
          </Link>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', color: '#aaa', padding: '20px' }}>Loading transactions...</p>
        ) : recentTxns.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#aaa', padding: '40px 20px' }}>No transactions yet</p>
        ) : (
          recentTxns.map(txn => (
            <TransactionItem key={txn._id} txn={txn} />
          ))
        )}
      </div>

      {/* EMI Calculator */}
      <EMICalculator />
    </div>
  );
}

function adjustBrightness(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, (num >> 16) + amt);
  const G = Math.min(255, (num >> 8 & 0x00FF) + amt);
  const B = Math.min(255, (num & 0x0000FF) + amt);
  return '#' + (0x1000000 + (R << 16) + (G << 8) + B).toString(16).slice(1);
}