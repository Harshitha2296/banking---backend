import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../../api/axiosInstance';
import { Shield, Mail, Edit2, Save, X, Activity, Users, TrendingUp, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';

const StatBox = ({ label, value, icon: Icon, color = '#4B0082' }) => (
  <div style={{
    background: 'white',
    padding: '16px',
    borderRadius: '12px',
    border: '1px solid #eee',
    borderTop: `3px solid ${color}`,
    textAlign: 'center'
  }}>
    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px', opacity: 0.6, color }}>
      <Icon size={24} />
    </div>
    <p style={{ margin: 0, color: '#888', fontSize: '12px', fontWeight: '500', textTransform: 'uppercase' }}>
      {label}
    </p>
    <h3 style={{ margin: '8px 0 0 0', fontSize: '24px', fontWeight: 'bold', color }}>
      {value}
    </h3>
  </div>
);

export default function AdminProfile() {
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProfile();
    fetchAdminStats();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/auth/me');
      setProfile(response.data);
      setFormData(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminStats = async () => {
    try {
      const response = await api.get('/api/admin/dashboard-stats');
      setAdminStats(response.data);
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    }
  };

  const handleUpdate = async () => {
    try {
      await api.patch('/api/auth/update-profile', formData);
      setProfile(formData);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.detail || 'Failed to update profile');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: '#888' }}>
        <div style={{ fontSize: '18px', margin: '40px 0' }}>Loading profile...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', background: '#f5f6fa', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Shield size={32} color="#4B0082" />
          Admin Profile
        </h1>
        <p style={{ color: '#888', margin: 0, fontSize: '14px' }}>Manage your administrator account</p>
      </div>

      {/* Admin Stats */}
      {adminStats && (
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '16px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
          border: '1px solid #eee',
          marginBottom: '24px'
        }}>
          <h2 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '600' }}>Quick Stats</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '12px'
          }}>
            <StatBox label="Total Users" value={adminStats.total_users} icon={Users} color="#2196F3" />
            <StatBox label="Active Users" value={adminStats.active_users} icon={Activity} color="#4CAF50" />
            <StatBox label="Pending Loans" value={adminStats.pending_loans} icon={TrendingUp} color="#F44336" />
            <StatBox label="Total Transactions" value={adminStats.total_transactions} icon={BarChart3} color="#00BCD4" />
          </div>
        </div>
      )}

      {/* Profile Card */}
      <div style={{
        background: 'white',
        padding: '28px',
        borderRadius: '16px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
        border: '1px solid #eee'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>Account Information</h2>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: '#4B0082',
                color: 'white',
                padding: '10px 16px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = '#6a0dad'}
              onMouseLeave={(e) => e.target.style.background = '#4B0082'}
            >
              <Edit2 size={16} />
              Edit Profile
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={handleUpdate}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#16a34a',
                  color: 'white',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.background = '#15803d'}
                onMouseLeave={(e) => e.target.style.background = '#16a34a'}
              >
                <Save size={16} />
                Save Changes
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setFormData(profile);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#dc2626',
                  color: 'white',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.background = '#b91c1c'}
                onMouseLeave={(e) => e.target.style.background = '#dc2626'}
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Profile Fields */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px'
        }}>
          <div>
            <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '14px' }}>
              Full Name
            </label>
            {isEditing ? (
              <input
                type="text"
                name="full_name"
                value={formData.full_name || ''}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box'
                }}
              />
            ) : (
              <div style={{
                padding: '12px 14px',
                background: '#f9fafb',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500'
              }}>
                {profile?.full_name || 'N/A'}
              </div>
            )}
          </div>

          <div>
            <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Mail size={14} />
              Email
            </label>
            <div style={{
              padding: '12px 14px',
              background: '#f9fafb',
              borderRadius: '8px',
              fontSize: '14px',
              color: '#444'
            }}>
              {profile?.email || 'N/A'}
            </div>
            <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#999' }}>Email cannot be changed</p>
          </div>

          <div>
            <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '14px' }}>
              Phone Number
            </label>
            {isEditing ? (
              <input
                type="tel"
                name="phone"
                value={formData.phone || ''}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box'
                }}
              />
            ) : (
              <div style={{
                padding: '12px 14px',
                background: '#f9fafb',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500'
              }}>
                {profile?.phone ? `+91 ${profile.phone}` : 'Not provided'}
              </div>
            )}
          </div>

          <div>
            <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '14px' }}>
              Admin Status
            </label>
            <div style={{
              padding: '12px 14px',
              background: '#f0e6ff',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#5b21b6',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Shield size={16} />
              Administrator
            </div>
          </div>

          <div>
            <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '14px' }}>
              Member Since
            </label>
            <div style={{
              padding: '12px 14px',
              background: '#f9fafb',
              borderRadius: '8px',
              fontSize: '14px'
            }}>
              {new Date(profile?.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '14px' }}>
              Account Status
            </label>
            <span style={{
              display: 'inline-block',
              padding: '8px 14px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '500',
              background: profile?.is_active ? '#dcfce7' : '#fee2e2',
              color: profile?.is_active ? '#166534' : '#991b1b'
            }}>
              {profile?.is_active ? '✓ Active' : '✗ Inactive'}
            </span>
          </div>
        </div>

        {/* Admin Permissions */}
        <div style={{
          marginTop: '32px',
          paddingTop: '24px',
          borderTop: '1px solid #eee'
        }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>Admin Permissions</h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            {[
              { name: 'View Dashboard', granted: true },
              { name: 'Manage Users', granted: true },
              { name: 'Approve/Reject Loans', granted: true },
              { name: 'View System Analytics', granted: true },
              { name: 'Manage Admins', granted: false },
            ].map((perm, idx) => (
              <div key={idx} style={{
                display: 'flex',
                alignItems: 'center',
                padding: '10px 14px',
                background: perm.granted ? '#f0fdf4' : '#f9fafb',
                borderRadius: '8px',
                border: `1px solid ${perm.granted ? '#dcfce7' : '#eee'}`
              }}>
                <input
                  type="checkbox"
                  checked={perm.granted}
                  disabled
                  style={{ marginRight: '12px', cursor: 'not-allowed' }}
                />
                <span style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: perm.granted ? '#166534' : '#888'
                }}>
                  {perm.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Security Settings */}
        <div style={{
          marginTop: '32px',
          paddingTop: '24px',
          borderTop: '1px solid #eee'
        }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>Security Settings</h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            <div style={{
              padding: '14px',
              background: '#f9fafb',
              borderRadius: '8px',
              border: '1px solid #eee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <p style={{ margin: 0, fontWeight: '500', fontSize: '14px' }}>Change Password</p>
                <p style={{ margin: '4px 0 0 0', color: '#888', fontSize: '12px' }}>Update your password regularly for security</p>
              </div>
              <button style={{
                background: '#4B0082',
                color: 'white',
                padding: '8px 14px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = '#6a0dad'}
              onMouseLeave={(e) => e.target.style.background = '#4B0082'}
              >
                Change
              </button>
            </div>

            <div style={{
              padding: '14px',
              background: '#f9fafb',
              borderRadius: '8px',
              border: '1px solid #eee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <p style={{ margin: 0, fontWeight: '500', fontSize: '14px' }}>Two-Factor Authentication</p>
                <p style={{ margin: '4px 0 0 0', color: '#888', fontSize: '12px' }}>Add extra security to your account</p>
              </div>
              <button style={{
                background: '#f3e8ff',
                color: '#4B0082',
                padding: '8px 14px',
                borderRadius: '6px',
                border: '1px solid #e9d5ff',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = '#e9d5ff'}
              onMouseLeave={(e) => e.target.style.background = '#f3e8ff'}
              >
                Enable
              </button>
            </div>

            <div style={{
              padding: '14px',
              background: '#f9fafb',
              borderRadius: '8px',
              border: '1px solid #eee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <p style={{ margin: 0, fontWeight: '500', fontSize: '14px' }}>Active Sessions</p>
                <p style={{ margin: '4px 0 0 0', color: '#888', fontSize: '12px' }}>Manage your active login sessions</p>
              </div>
              <button style={{
                background: '#f3e8ff',
                color: '#4B0082',
                padding: '8px 14px',
                borderRadius: '6px',
                border: '1px solid #e9d5ff',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = '#e9d5ff'}
              onMouseLeave={(e) => e.target.style.background = '#f3e8ff'}
              >
                View
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
