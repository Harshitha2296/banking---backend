import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { Receipt, Search, Check, AlertCircle } from 'lucide-react';

const transactionTypes = [
  { value: 'deposit', label: 'Deposit', color: '#4CAF50' },
  { value: 'withdrawal', label: 'Withdrawal', color: '#F44336' },
  { value: 'transfer', label: 'Transfer', color: '#2196F3' },
  { value: 'payment', label: 'Payment', color: '#FF9800' },
  { value: 'refund', label: 'Refund', color: '#9C27B0' }
];

const initialForm = {
  account_id: '',
  transaction_type: 'deposit',
  amount: '',
  description: '',
  to_account_id: ''
};

export default function RecordTransaction() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [searchAccount, setSearchAccount] = useState('');
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [showToAccountDropdown, setShowToAccountDropdown] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [viewMode, setViewMode] = useState('form'); // 'form' or 'history'

  useEffect(() => {
    fetchAccounts();
    fetchRecentTransactions();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/api/admin/accounts');
      setAccounts(response.data.accounts || response.data || []);
    } catch (error) {
      console.error('Error fetching accounts:', error);
    }
  };

  const fetchRecentTransactions = async () => {
    try {
      const response = await api.get('/api/admin/transactions?limit=20');
      setRecentTransactions(response.data.transactions || response.data || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setRecentTransactions([]);
    }
  };

  const filteredAccounts = accounts.filter(acc => 
    acc.account_number?.includes(searchAccount) ||
    acc.user_name?.toLowerCase().includes(searchAccount.toLowerCase()) ||
    acc.full_name?.toLowerCase().includes(searchAccount.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const data = {
        account_id: form.account_id,
        transaction_type: form.transaction_type,
        amount: parseFloat(form.amount),
        description: form.description,
        to_account_id: form.to_account_id || undefined
      };

      await api.post('/api/admin/transactions/record', data);
      toast.success('Transaction recorded successfully');
      
      setForm(initialForm);
      setSearchAccount('');
      fetchRecentTransactions();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to record transaction');
    } finally {
      setLoading(false);
    }
  };

  const getAccountDisplay = (accountId) => {
    const account = accounts.find(a => a._id === accountId || a.id === accountId);
    if (!account) return 'Unknown Account';
    return `${account.account_number || account.account_id?.slice(-8)} - ${account.full_name || account.user_name || 'User'}`;
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'success':
        return '#4CAF50';
      case 'pending':
        return '#FF9800';
      case 'failed':
        return '#F44336';
      default:
        return '#888';
    }
  };

  const styles = {
    container: {
      padding: '24px',
      background: '#f5f6fa',
      minHeight: '100vh'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px'
    },
    title: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#1a1a2e'
    },
    tabs: {
      display: 'flex',
      gap: '8px',
      marginBottom: '24px'
    },
    tab: {
      padding: '10px 20px',
      borderRadius: '8px',
      border: 'none',
      cursor: 'pointer',
      fontWeight: '500',
      fontSize: '14px',
      transition: 'all 0.3s'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '16px'
    },
    formGroup: {
      marginBottom: '16px'
    },
    fullWidth: {
      gridColumn: '1 / -1'
    },
    label: {
      display: 'block',
      marginBottom: '6px',
      fontWeight: '500',
      color: '#333',
      fontSize: '14px'
    },
    input: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: '14px',
      outline: 'none',
      boxSizing: 'border-box'
    },
    select: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: '14px',
      outline: 'none',
      backgroundColor: 'white'
    },
    textarea: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: '14px',
      outline: 'none',
      minHeight: '60px',
      resize: 'vertical'
    },
    submitBtn: {
      width: '100%',
      padding: '12px',
      backgroundColor: '#e94560',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      fontWeight: '600',
      fontSize: '14px',
      cursor: 'pointer',
      marginTop: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px'
    },
    accountSearch: {
      position: 'relative'
    },
    dropdown: {
      position: 'absolute',
      top: '100%',
      left: 0,
      right: 0,
      backgroundColor: 'white',
      border: '1px solid #ddd',
      borderRadius: '8px',
      maxHeight: '200px',
      overflowY: 'auto',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      zIndex: 10
    },
    dropdownItem: {
      padding: '10px 12px',
      cursor: 'pointer',
      borderBottom: '1px solid #f0f0f0',
      transition: 'background 0.2s'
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
      textTransform: 'uppercase',
      fontWeight: '600'
    },
    td: {
      padding: '12px',
      borderBottom: '1px solid #f0f0f0',
      fontSize: '14px'
    },
    statusBadge: {
      display: 'inline-block',
      padding: '4px 10px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500'
    },
    amount: {
      fontWeight: 'bold'
    },
    emptyState: {
      textAlign: 'center',
      padding: '40px',
      color: '#888'
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Record Transaction</h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '4px' }}>
            Manually record banking transactions
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        <button
          style={{
            ...styles.tab,
            backgroundColor: viewMode === 'form' ? '#e94560' : '#f0f0f0',
            color: viewMode === 'form' ? 'white' : '#333'
          }}
          onClick={() => setViewMode('form')}
        >
          <Receipt size={16} style={{ marginRight: '6px' }} />
          Record New
        </button>
        <button
          style={{
            ...styles.tab,
            backgroundColor: viewMode === 'history' ? '#e94560' : '#f0f0f0',
            color: viewMode === 'history' ? 'white' : '#333'
          }}
          onClick={() => setViewMode('history')}
        >
          <AlertCircle size={16} style={{ marginRight: '6px' }} />
          Transaction History
        </button>
      </div>

      {viewMode === 'form' ? (
        /* Form Card */
        <div style={styles.card}>
          <form onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              {/* Account Selection */}
              <div style={{ ...styles.formGroup, ...styles.fullWidth }}>
                <label style={styles.label}>Select Account *</label>
                <div style={styles.accountSearch}>
                  <input
                    type="text"
                    style={styles.input}
                    value={searchAccount}
                    onChange={(e) => {
                      setSearchAccount(e.target.value);
                      setShowAccountDropdown(true);
                    }}
                    onFocus={() => setShowAccountDropdown(true)}
                    placeholder="Search by account number or name..."
                  />
                  {showAccountDropdown && searchAccount && (
                    <div style={styles.dropdown}>
                      {filteredAccounts.length === 0 ? (
                        <div style={{ padding: '12px', color: '#888' }}>No accounts found</div>
                      ) : (
                        filteredAccounts.slice(0, 10).map((acc) => (
                          <div
                            key={acc._id || acc.id}
                            style={styles.dropdownItem}
                            onClick={() => {
                              setForm({ ...form, account_id: acc._id || acc.id });
                              setSearchAccount(getAccountDisplay(acc._id || acc.id));
                              setShowAccountDropdown(false);
                            }}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#f5f5f5'}
                            onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                          >
                            <div style={{ fontWeight: '500' }}>
                              {acc.account_number || acc.account_id?.slice(-8)}
                            </div>
                            <div style={{ fontSize: '12px', color: '#888' }}>
                              {acc.full_name || acc.user_name || 'User'} • Balance: ₹{(acc.balance || 0).toLocaleString('en-IN')}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Transaction Type */}
              <div style={styles.formGroup}>
                <label style={styles.label}>Transaction Type *</label>
                <select
                  style={styles.select}
                  value={form.transaction_type}
                  onChange={(e) => setForm({ ...form, transaction_type: e.target.value })}
                  required
                >
                  {transactionTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div style={styles.formGroup}>
                <label style={styles.label}>Amount (₹) *</label>
                <input
                  type="number"
                  style={styles.input}
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="Enter amount"
                  min="1"
                  required
                />
              </div>

              {/* To Account (for transfers) */}
              {form.transaction_type === 'transfer' && (
                <div style={{ ...styles.formGroup, ...styles.fullWidth }}>
                  <label style={styles.label}>To Account *</label>
                  <div style={styles.accountSearch}>
                    <input
                      type="text"
                      style={styles.input}
                      onFocus={() => setShowToAccountDropdown(true)}
                      onChange={(e) => setForm({ ...form, to_account_id: e.target.value })}
                      placeholder="Search destination account..."
                    />
                    {showToAccountDropdown && (
                      <div style={styles.dropdown}>
                        {filteredAccounts
                          .filter(acc => acc._id !== form.account_id && acc.id !== form.account_id)
                          .slice(0, 5)
                          .map((acc) => (
                            <div
                              key={acc._id || acc.id}
                              style={styles.dropdownItem}
                              onClick={() => {
                                setForm({ ...form, to_account_id: acc._id || acc.id });
                                setShowToAccountDropdown(false);
                              }}
                              onMouseOver={(e) => e.target.style.backgroundColor = '#f5f5f5'}
                              onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                            >
                              <div style={{ fontWeight: '500' }}>
                                {acc.account_number || acc.account_id?.slice(-8)}
                              </div>
                              <div style={{ fontSize: '12px', color: '#888' }}>
                                {acc.full_name || acc.user_name || 'User'}
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Description */}
              <div style={{ ...styles.formGroup, ...styles.fullWidth }}>
                <label style={styles.label}>Description *</label>
                <textarea
                  style={styles.textarea}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Enter transaction description (e.g., Cash deposit, cheque payment, etc.)"
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              style={styles.submitBtn}
              disabled={loading}
              onMouseOver={(e) => !loading && (e.target.style.backgroundColor = '#d63056')}
              onMouseOut={(e) => e.target.style.backgroundColor = '#e94560'}
            >
              {loading ? (
                'Recording...'
              ) : (
                <>
                  <Check size={18} />
                  Record Transaction
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        /* Transaction History */
        <div style={styles.card}>
          {recentTransactions.length === 0 ? (
            <div style={styles.emptyState}>
              <Receipt size={48} color="#ddd" style={{ marginBottom: '12px' }} />
              <p>No transactions recorded yet</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Date</th>
                    <th style={styles.th}>Account</th>
                    <th style={styles.th}>Type</th>
                    <th style={styles.th}>Amount</th>
                    <th style={styles.th}>Description</th>
                    <th style={styles.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTransactions.map((txn) => (
                    <tr key={txn._id || txn.id}>
                      <td style={styles.td}>
                        {new Date(txn.created_at || txn.timestamp).toLocaleDateString('en-IN')}
                      </td>
                      <td style={styles.td}>
                        {getAccountDisplay(txn.account_id)}
                      </td>
                      <td style={styles.td}>
                        <span style={{
                          textTransform: 'capitalize',
                          color: transactionTypes.find(t => t.value === txn.transaction_type)?.color
                        }}>
                          {txn.transaction_type}
                        </span>
                      </td>
                      <td style={{ ...styles.td, ...styles.amount }}>
                        ₹{txn.amount?.toLocaleString('en-IN')}
                      </td>
                      <td style={styles.td}>{txn.description || '-'}</td>
                      <td style={styles.td}>
                        <span style={{
                          ...styles.statusBadge,
                          backgroundColor: `${getStatusColor(txn.status)}20`,
                          color: getStatusColor(txn.status)
                        }}>
                          {txn.status || 'completed'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
