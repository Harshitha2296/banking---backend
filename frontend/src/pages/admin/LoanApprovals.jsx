import { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { FileText, CheckCircle, XCircle, Search, RefreshCw, Filter } from 'lucide-react';

export default function LoanApprovals() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchLoans();
  }, [filter]);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const endpoint = filter === 'all' 
        ? '/api/admin/loans' 
        : `/api/admin/loans?status=${filter}`;
      const res = await api.get(endpoint);
      setLoans(res.data.loans || res.data || []);
    } catch (err) {
      console.error('Error fetching loans:', err);
      toast.error('Failed to load loans');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (loanId) => {
    try {
      await api.patch(`/api/admin/loans/${loanId}/approve`, {
        status: 'approved',
        interest_rate: 10.5,
        admin_remarks: 'Approved after review'
      });
      toast.success('Loan approved successfully');
      fetchLoans();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to approve loan');
    }
  };

  const handleReject = async (loanId) => {
    const reason = prompt('Enter rejection reason (optional):');
    try {
      await api.patch(`/api/admin/loans/${loanId}/reject`, {
        admin_remarks: reason || 'Does not meet criteria'
      });
      toast.success('Loan rejected');
      fetchLoans();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to reject loan');
    }
  };

  const filteredLoans = loans.filter(loan =>
    loan.loan_type?.toLowerCase().includes(search.toLowerCase()) ||
    loan.user_id?.toLowerCase().includes(search.toLowerCase())
  );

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
      width: '180px'
    },
    filterSelect: {
      padding: '10px 12px',
      borderRadius: '8px',
      border: '1px solid #ddd',
      fontSize: '14px',
      backgroundColor: 'white',
      cursor: 'pointer'
    },
    refreshBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      padding: '10px 16px',
      backgroundColor: '#4B0082',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: '500',
      fontSize: '14px'
    },
    cardsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
      gap: '20px'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
      border: '1px solid #eee',
      transition: 'all 0.3s'
    },
    cardHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '16px'
    },
    loanType: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#1a1a2e',
      textTransform: 'capitalize'
    },
    amount: {
      backgroundColor: '#4B0082',
      color: 'white',
      padding: '6px 12px',
      borderRadius: '20px',
      fontWeight: 'bold',
      fontSize: '14px'
    },
    infoGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '12px',
      marginBottom: '16px'
    },
    infoItem: {
      padding: '8px 0'
    },
    infoLabel: {
      color: '#888',
      fontSize: '12px',
      marginBottom: '2px'
    },
    infoValue: {
      fontWeight: '600',
      color: '#1a1a2e',
      fontSize: '14px'
    },
    purpose: {
      color: '#666',
      fontSize: '13px',
      marginBottom: '16px',
      lineHeight: '1.5'
    },
    statusBadge: {
      display: 'inline-block',
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500',
      textTransform: 'capitalize'
    },
    actions: {
      display: 'flex',
      gap: '10px',
      marginTop: '16px'
    },
    approveBtn: {
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '6px',
      padding: '10px',
      backgroundColor: '#4CAF50',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: '500',
      fontSize: '14px',
      transition: 'all 0.2s'
    },
    rejectBtn: {
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '6px',
      padding: '10px',
      backgroundColor: '#F44336',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: '500',
      fontSize: '14px',
      transition: 'all 0.2s'
    },
    emptyState: {
      textAlign: 'center',
      padding: '60px',
      backgroundColor: 'white',
      borderRadius: '12px'
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Loan Approvals</h1>
          <p style={styles.subtitle}>Review and manage loan applications</p>
        </div>
        
        <div style={styles.actions}>
          <div style={styles.searchBox}>
            <Search size={18} color="#888" />
            <input
              type="text"
              style={styles.input}
              placeholder="Search loans..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <select 
            style={styles.filterSelect}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All Loans</option>
          </select>
          
          <button 
            style={styles.refreshBtn}
            onClick={fetchLoans}
            onMouseOver={(e) => e.target.style.backgroundColor = '#3a0066'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#4B0082'}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <div style={{ ...styles.card, padding: '16px', flex: 1 }}>
          <p style={{ color: '#888', fontSize: '12px', margin: 0 }}>Total Loans</p>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1a1a2e', margin: '4px 0 0 0' }}>
            {loans.length}
          </p>
        </div>
        <div style={{ ...styles.card, padding: '16px', flex: 1 }}>
          <p style={{ color: '#888', fontSize: '12px', margin: 0 }}>Total Amount</p>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#4CAF50', margin: '4px 0 0 0' }}>
            ₹{loans.reduce((sum, l) => sum + (l.amount_requested || 0), 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Loans Grid */}
      {loading ? (
        <div style={{ ...styles.emptyState, color: '#888' }}>
          Loading loans...
        </div>
      ) : filteredLoans.length === 0 ? (
        <div style={styles.emptyState}>
          <FileText size={48} color="#ddd" style={{ marginBottom: '12px' }} />
          <p style={{ color: '#888' }}>No loans found</p>
        </div>
      ) : (
        <div style={styles.cardsGrid}>
          {filteredLoans.map((loan) => (
            <div 
              key={loan._id || loan.id} 
              style={styles.card}
              onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)'}
              onMouseOut={(e) => e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)'}
            >
              <div style={styles.cardHeader}>
                <div>
                  <h3 style={styles.loanType}>{loan.loan_type || 'Personal'} Loan</h3>
                  <span style={{
                    ...styles.statusBadge,
                    backgroundColor: loan.status === 'approved' ? '#e8f5e9' : 
                                    loan.status === 'rejected' ? '#ffebee' : '#fff3e0',
                    color: loan.status === 'approved' ? '#2e7d32' : 
                           loan.status === 'rejected' ? '#c62828' : '#ef6c00'
                  }}>
                    {loan.status?.replace('_', ' ')}
                  </span>
                </div>
                <span style={styles.amount}>
                  ₹{(loan.amount_requested || 0).toLocaleString('en-IN')}
                </span>
              </div>

              <div style={styles.infoGrid}>
                <div style={styles.infoItem}>
                  <p style={styles.infoLabel}>Tenure</p>
                  <p style={styles.infoValue}>{loan.tenure_months || 0} months</p>
                </div>
                <div style={styles.infoItem}>
                  <p style={styles.infoLabel}>Employment</p>
                  <p style={{ ...styles.infoValue, textTransform: 'capitalize' }}>
                    {loan.employment_type || 'N/A'}
                  </p>
                </div>
                <div style={styles.infoItem}>
                  <p style={styles.infoLabel}>Monthly Income</p>
                  <p style={styles.infoValue}>
                    ₹{(loan.monthly_income || 0).toLocaleString('en-IN')}
                  </p>
                </div>
                <div style={styles.infoItem}>
                  <p style={styles.infoLabel}>User ID</p>
                  <p style={{ ...styles.infoValue, fontFamily: 'monospace', fontSize: '12px' }}>
                    {(loan.user_id || '-').slice(-8)}
                  </p>
                </div>
              </div>

              {loan.purpose && (
                <p style={styles.purpose}>
                  <strong>Purpose:</strong> {loan.purpose}
                </p>
              )}

              {(loan.status === 'pending' || loan.status === 'under_review') && (
                <div style={styles.actions}>
                  <button 
                    style={styles.approveBtn}
                    onClick={() => handleApprove(loan._id || loan.id)}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#388e3c'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#4CAF50'}
                  >
                    <CheckCircle size={16} />
                    Approve
                  </button>
                  <button 
                    style={styles.rejectBtn}
                    onClick={() => handleReject(loan._id || loan.id)}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#d32f2f'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#F44336'}
                  >
                    <XCircle size={16} />
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
