import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { Gift, Plus, Edit, Trash2, X, Check } from 'lucide-react';

const initialScheme = {
  name: '',
  type: 'fixed_deposit',
  min_amount: '',
  max_amount: '',
  tenure_months_min: '',
  tenure_months_max: '',
  interest_rate: '',
  description: ''
};

const schemeTypes = [
  { value: 'fixed_deposit', label: 'Fixed Deposit (FD)' },
  { value: 'recurring_deposit', label: 'Recurring Deposit (RD)' },
  { value: 'savings', label: 'Savings Scheme' },
  { value: 'loan', label: 'Loan Scheme' }
];

export default function SchemesManagement() {
  const [schemes, setSchemes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingScheme, setEditingScheme] = useState(null);
  const [form, setForm] = useState(initialScheme);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSchemes();
  }, []);

  const fetchSchemes = async () => {
    try {
      const response = await api.get('/api/admin/schemes');
      setSchemes(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching schemes:', error);
      setSchemes([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = {
        ...form,
        min_amount: parseFloat(form.min_amount),
        max_amount: parseFloat(form.max_amount),
        tenure_months_min: parseInt(form.tenure_months_min),
        tenure_months_max: parseInt(form.tenure_months_max),
        interest_rate: parseFloat(form.interest_rate)
      };

      if (editingScheme) {
        await api.patch(`/api/admin/schemes/${editingScheme._id || editingScheme.id}`, data);
        toast.success('Scheme updated successfully');
      } else {
        await api.post('/api/admin/schemes', data);
        toast.success('Scheme created successfully');
      }
      
      setShowModal(false);
      setEditingScheme(null);
      setForm(initialScheme);
      fetchSchemes();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save scheme');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (scheme) => {
    setEditingScheme(scheme);
    setForm({
      name: scheme.name || '',
      type: scheme.type || 'fixed_deposit',
      min_amount: scheme.min_amount?.toString() || '',
      max_amount: scheme.max_amount?.toString() || '',
      tenure_months_min: scheme.tenure_months_min?.toString() || '',
      tenure_months_max: scheme.tenure_months_max?.toString() || '',
      interest_rate: scheme.interest_rate?.toString() || '',
      description: scheme.description || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (schemeId) => {
    if (!window.confirm('Are you sure you want to delete this scheme?')) return;
    
    try {
      await api.delete(`/api/admin/schemes/${schemeId}`);
      toast.success('Scheme deleted successfully');
      fetchSchemes();
    } catch (error) {
      toast.error('Failed to delete scheme');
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
    addBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '12px 20px',
      backgroundColor: '#e94560',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: '600',
      fontSize: '14px',
      transition: 'all 0.3s'
    },
    cardsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
      gap: '20px'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
      border: '1px solid #eee'
    },
    cardHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '16px'
    },
    schemeName: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#1a1a2e'
    },
    schemeType: {
      display: 'inline-block',
      padding: '4px 10px',
      backgroundColor: '#e94560',
      color: 'white',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500'
    },
    cardBody: {
      marginBottom: '16px'
    },
    infoRow: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '8px 0',
      borderBottom: '1px solid #f0f0f0'
    },
    infoLabel: {
      color: '#888',
      fontSize: '13px'
    },
    infoValue: {
      fontWeight: '600',
      color: '#333',
      fontSize: '13px'
    },
    cardActions: {
      display: 'flex',
      gap: '8px'
    },
    actionBtn: {
      padding: '8px 12px',
      borderRadius: '6px',
      border: 'none',
      cursor: 'pointer',
      fontSize: '12px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '24px',
      width: '500px',
      maxHeight: '90vh',
      overflowY: 'auto'
    },
    formGroup: {
      marginBottom: '16px'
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
      minHeight: '80px',
      resize: 'vertical'
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px'
    },
    modalTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#1a1a2e'
    },
    closeBtn: {
      padding: '8px',
      borderRadius: '8px',
      border: 'none',
      backgroundColor: '#f0f0f0',
      cursor: 'pointer'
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
      marginTop: '8px'
    },
    emptyState: {
      textAlign: 'center',
      padding: '60px 20px',
      color: '#888'
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Schemes Management</h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '4px' }}>
            Create and manage banking schemes (FD, RD, Savings, Loans)
          </p>
        </div>
        <button 
          style={styles.addBtn}
          onClick={() => {
            setForm(initialScheme);
            setEditingScheme(null);
            setShowModal(true);
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#d63056'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#e94560'}
        >
          <Plus size={18} />
          Add New Scheme
        </button>
      </div>

      {/* Schemes Grid */}
      {schemes.length === 0 ? (
        <div style={{ ...styles.card, ...styles.emptyState }}>
          <Gift size={48} color="#ddd" style={{ marginBottom: '16px' }} />
          <h3 style={{ color: '#888', marginBottom: '8px' }}>No schemes created yet</h3>
          <p style={{ fontSize: '14px' }}>Click "Add New Scheme" to create your first banking scheme.</p>
        </div>
      ) : (
        <div style={styles.cardsGrid}>
          {schemes.map((scheme) => (
            <div key={scheme._id || scheme.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <h3 style={styles.schemeName}>{scheme.name}</h3>
                </div>
                <span style={styles.schemeType}>
                  {scheme.type?.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              
              <div style={styles.cardBody}>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Min Amount</span>
                  <span style={styles.infoValue}>₹{scheme.min_amount?.toLocaleString('en-IN')}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Max Amount</span>
                  <span style={styles.infoValue}>₹{scheme.max_amount?.toLocaleString('en-IN')}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Tenure</span>
                  <span style={styles.infoValue}>{scheme.tenure_months_min} - {scheme.tenure_months_max} months</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Interest Rate</span>
                  <span style={{ ...styles.infoValue, color: '#e94560', fontWeight: 'bold' }}>
                    {scheme.interest_rate}% p.a.
                  </span>
                </div>
                {scheme.description && (
                  <p style={{ marginTop: '12px', fontSize: '13px', color: '#666' }}>
                    {scheme.description}
                  </p>
                )}
              </div>

              <div style={styles.cardActions}>
                <button 
                  style={{ ...styles.actionBtn, backgroundColor: '#e3f2fd', color: '#1976d2' }}
                  onClick={() => handleEdit(scheme)}
                >
                  <Edit size={14} />
                  Edit
                </button>
                <button 
                  style={{ ...styles.actionBtn, backgroundColor: '#ffebee', color: '#c62828' }}
                  onClick={() => handleDelete(scheme._id || scheme.id)}
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={styles.modal} onClick={() => setShowModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                {editingScheme ? 'Edit Scheme' : 'Create New Scheme'}
              </h2>
              <button style={styles.closeBtn} onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Scheme Name *</label>
                <input
                  type="text"
                  style={styles.input}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Premium FD"
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Scheme Type *</label>
                <select
                  style={styles.select}
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  required
                >
                  {schemeTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Min Amount (₹) *</label>
                  <input
                    type="number"
                    style={styles.input}
                    value={form.min_amount}
                    onChange={(e) => setForm({ ...form, min_amount: e.target.value })}
                    placeholder="1000"
                    required
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Max Amount (₹) *</label>
                  <input
                    type="number"
                    style={styles.input}
                    value={form.max_amount}
                    onChange={(e) => setForm({ ...form, max_amount: e.target.value })}
                    placeholder="10000000"
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Min Tenure (months) *</label>
                  <input
                    type="number"
                    style={styles.input}
                    value={form.tenure_months_min}
                    onChange={(e) => setForm({ ...form, tenure_months_min: e.target.value })}
                    placeholder="6"
                    required
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Max Tenure (months) *</label>
                  <input
                    type="number"
                    style={styles.input}
                    value={form.tenure_months_max}
                    onChange={(e) => setForm({ ...form, tenure_months_max: e.target.value })}
                    placeholder="60"
                    required
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Interest Rate (% p.a.) *</label>
                <input
                  type="number"
                  step="0.01"
                  style={styles.input}
                  value={form.interest_rate}
                  onChange={(e) => setForm({ ...form, interest_rate: e.target.value })}
                  placeholder="7.5"
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  style={styles.textarea}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Brief description of the scheme..."
                />
              </div>

              <button 
                type="submit" 
                style={styles.submitBtn}
                disabled={loading}
              >
                {loading ? 'Saving...' : (editingScheme ? 'Update Scheme' : 'Create Scheme')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
