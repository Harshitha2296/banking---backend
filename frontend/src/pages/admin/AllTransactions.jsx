import { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';
import { Search, Filter, Download, Calendar } from 'lucide-react';

export default function AllTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    fetchTransactions();
  }, [page, filterType]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page,
        limit: 20,
        ...(filterType !== 'all' && { type: filterType })
      });
      
      const response = await api.get(`/api/admin/transactions?${params}`);
      setTransactions(response.data.transactions || response.data || []);
      setTotalPages(response.data.total_pages || 1);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    // Implement search functionality
    fetchTransactions();
  };

  const handleExport = () => {
    // Create CSV content
    const csvContent = [
      ['Date', 'Account', 'Type', 'Amount', 'Description', 'Status'].join(','),
      ...transactions.map(t => [
        new Date(t.created_at).toLocaleDateString(),
        t.account_id || '',
        t.transaction_type,
        t.amount,
        (t.description || '').replace(/,/g, ';'),
        t.status || 'completed'
      ].join(','))
    ].join('\n');

    // Download
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const getTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'deposit': return '#4CAF50';
      case 'withdrawal': return '#F44336';
      case 'transfer': return '#2196F3';
      case 'payment': return '#FF9800';
      case 'refund': return '#9C27B0';
      default: return '#888';
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'success': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'failed': return '#F44336';
      default: return '#888';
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
      marginBottom: '24px',
      flexWrap: 'wrap',
      gap: '16px'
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
    actions: {
      display: 'flex',
      gap: '12px',
      alignItems: 'center'
    },
    searchBox: {
      display: 'flex',
      alignItems: 'center',
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '8px 12px',
      gap: '8px',
      border: '1px solid #ddd'
    },
    input: {
      border: 'none',
      outline: 'none',
      fontSize: '14px',
      width: '200px'
    },
    filterSelect: {
      padding: '10px 12px',
      borderRadius: '8px',
      border: '1px solid #ddd',
      fontSize: '14px',
      backgroundColor: 'white',
      cursor: 'pointer'
    },
    exportBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      padding: '10px 16px',
      backgroundColor: '#4CAF50',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: '500',
      fontSize: '14px'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
      overflow: 'hidden'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    th: {
      textAlign: 'left',
      padding: '14px 16px',
      backgroundColor: '#f9fafb',
      borderBottom: '2px solid #eee',
      color: '#666',
      fontSize: '12px',
      textTransform: 'uppercase',
      fontWeight: '600'
    },
    td: {
      padding: '14px 16px',
      borderBottom: '1px solid #f0f0f0',
      fontSize: '14px'
    },
    typeBadge: {
      display: 'inline-block',
      padding: '4px 10px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500',
      textTransform: 'capitalize'
    },
    statusBadge: {
      display: 'inline-block',
      padding: '4px 10px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500'
    },
    amount: {
      fontWeight: 'bold',
      fontFamily: 'monospace'
    },
    pagination: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '16px',
      borderTop: '1px solid #eee'
    },
    pageInfo: {
      color: '#888',
      fontSize: '14px'
    },
    pageButtons: {
      display: 'flex',
      gap: '8px'
    },
    pageBtn: {
      padding: '8px 14px',
      borderRadius: '6px',
      border: '1px solid #ddd',
      backgroundColor: 'white',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500'
    },
    emptyState: {
      textAlign: 'center',
      padding: '60px',
      color: '#888'
    },
    summaryCards: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    summaryCard: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
    },
    summaryLabel: {
      color: '#888',
      fontSize: '13px',
      marginBottom: '4px'
    },
    summaryValue: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#1a1a2e'
    }
  };

  const totalAmount = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>All Transactions</h1>
          <p style={styles.subtitle}>View and manage all banking transactions</p>
        </div>
        
        <div style={styles.actions}>
          <div style={styles.searchBox}>
            <Search size={18} color="#888" />
            <input
              type="text"
              style={styles.input}
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <select 
            style={styles.filterSelect}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="deposit">Deposits</option>
            <option value="withdrawal">Withdrawals</option>
            <option value="transfer">Transfers</option>
            <option value="payment">Payments</option>
          </select>
          
          <button 
            style={styles.exportBtn}
            onClick={handleExport}
            onMouseOver={(e) => e.target.style.backgroundColor = '#388e3c'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#4CAF50'}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={styles.summaryCards}>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Total Transactions</p>
          <p style={styles.summaryValue}>{transactions.length}</p>
        </div>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Total Amount</p>
          <p style={{ ...styles.summaryValue, color: '#4CAF50' }}>
            ₹{totalAmount.toLocaleString('en-IN')}
          </p>
        </div>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Average Transaction</p>
          <p style={styles.summaryValue}>
            ₹{transactions.length > 0 ? Math.round(totalAmount / transactions.length).toLocaleString('en-IN') : 0}
          </p>
        </div>
      </div>

      {/* Transactions Table */}
      <div style={styles.card}>
        {loading ? (
          <div style={styles.emptyState}>Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No transactions found</p>
          </div>
        ) : (
          <>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Date & Time</th>
                  <th style={styles.th}>Transaction ID</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Account</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Description</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((txn) => (
                  <tr 
                    key={txn._id || txn.id}
                    style={{ 
                      transition: 'background 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = '#f9fafb'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={styles.td}>
                      {new Date(txn.created_at || txn.timestamp).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td style={{ ...styles.td, fontFamily: 'monospace', fontSize: '12px' }}>
                      {(txn._id || txn.id)?.slice(-8) || '-'}
                    </td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.typeBadge,
                        backgroundColor: `${getTypeColor(txn.transaction_type)}20`,
                        color: getTypeColor(txn.transaction_type)
                      }}>
                        {txn.transaction_type || 'unknown'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {txn.account_id?.slice(-8) || '-'}
                    </td>
                    <td style={{ ...styles.td, ...styles.amount }}>
                      ₹{txn.amount?.toLocaleString('en-IN') || 0}
                    </td>
                    <td style={styles.td}>
                      <span style={{ maxWidth: '200px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {txn.description || '-'}
                      </span>
                    </td>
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

            {/* Pagination */}
            <div style={styles.pagination}>
              <span style={styles.pageInfo}>
                Page {page} of {totalPages}
              </span>
              <div style={styles.pageButtons}>
                <button 
                  style={styles.pageBtn}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </button>
                <button 
                  style={styles.pageBtn}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
