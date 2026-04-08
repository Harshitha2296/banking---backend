import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../api/axiosInstance';
import { User, Mail, Phone, MapPin, FileText, Camera, Edit2, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProfile();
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
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: '0 0 8px 0' }}>My Profile</h1>
        <p style={{ color: '#888', margin: 0, fontSize: '14px' }}>Manage your account information</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
        gap: '24px'
      }}>
        {/* Profile Card */}
        <div style={{
          background: 'white',
          padding: '28px',
          borderRadius: '16px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
          border: '1px solid #eee'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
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
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '500',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.background = '#6a0dad'}
                onMouseLeave={(e) => e.target.style.background = '#4B0082'}
              >
                <Edit2 size={14} />
                Edit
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
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '500',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#15803d'}
                  onMouseLeave={(e) => e.target.style.background = '#16a34a'}
                >
                  <Save size={14} />
                  Save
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
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '500',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#b91c1c'}
                  onMouseLeave={(e) => e.target.style.background = '#dc2626'}
                >
                  <X size={14} />
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Profile Fields */}
          <div style={{ display: 'grid', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '13px' }}>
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
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box'
                  }}
                />
              ) : (
                <p style={{ margin: 0, fontSize: '14px', fontWeight: '500' }}>
                  {profile?.full_name || 'N/A'}
                </p>
              )}
            </div>

            <div>
              <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Mail size={14} />
                Email
              </label>
              <p style={{ margin: 0, fontSize: '14px', color: '#444' }}>
                {profile?.email || 'N/A'}
              </p>
              <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#999' }}>Email cannot be changed</p>
            </div>

            <div>
              <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '13px' }}>
                Phone
              </label>
              {isEditing ? (
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box'
                  }}
                />
              ) : (
                <p style={{ margin: 0, fontSize: '14px', fontWeight: '500' }}>
                  {profile?.phone ? `+91 ${profile.phone}` : 'Not provided'}
                </p>
              )}
            </div>

            <div>
              <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '13px' }}>
                Account Status
              </label>
              <span style={{
                display: 'inline-block',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '13px',
                fontWeight: '500',
                background: profile?.is_active ? '#dcfce7' : '#fee2e2',
                color: profile?.is_active ? '#166534' : '#991b1b'
              }}>
                {profile?.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div>
              <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '13px' }}>
                Role
              </label>
              <span style={{
                display: 'inline-block',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '13px',
                fontWeight: '500',
                background: '#f3e8ff',
                color: '#5b21b6',
                textTransform: 'capitalize'
              }}>
                {profile?.role || 'N/A'}
              </span>
            </div>

            <div>
              <label style={{ display: 'block', margin: '0 0 8px 0', color: '#666', fontWeight: '500', fontSize: '13px' }}>
                KYC Status
              </label>
              <span style={{
                display: 'inline-block',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '13px',
                fontWeight: '500',
                background: profile?.kyc_status === 'verified' ? '#dcfce7' : profile?.kyc_status === 'pending' ? '#fef9c3' : '#fee2e2',
                color: profile?.kyc_status === 'verified' ? '#166534' : profile?.kyc_status === 'pending' ? '#854d0e' : '#991b1b',
                textTransform: 'capitalize'
              }}>
                {profile?.kyc_status || 'pending'}
              </span>
            </div>

            <div style={{ paddingTop: '12px', borderTop: '1px solid #eee' }}>
              <p style={{ margin: 0, fontSize: '12px', color: '#888' }}>
                Member since {new Date(profile?.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })}
              </p>
            </div>
          </div>
        </div>

        {/* KYC Information */}
        {profile?.kyc_status && (
          <div style={{
            background: 'white',
            padding: '28px',
            borderRadius: '16px',
            boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
            border: '1px solid #eee'
          }}>
            <h2 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={20} />
              KYC Information
            </h2>

            <div style={{ display: 'grid', gap: '14px' }}>
              {profile?.date_of_birth && (
                <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                  <p style={{ margin: 0, color: '#666', fontSize: '12px', fontWeight: '500' }}>Date of Birth</p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: '500' }}>
                    {new Date(profile.date_of_birth).toLocaleDateString('en-IN')}
                  </p>
                </div>
              )}

              {profile?.pan && (
                <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                  <p style={{ margin: 0, color: '#666', fontSize: '12px', fontWeight: '500' }}>PAN</p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: '500', fontFamily: 'monospace' }}>
                    {profile.pan}
                  </p>
                </div>
              )}

              {profile?.aadhaar && (
                <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                  <p style={{ margin: 0, color: '#666', fontSize: '12px', fontWeight: '500' }}>Aadhaar</p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: '500', fontFamily: 'monospace' }}>
                    ••••••••{profile.aadhaar?.slice(-4)}
                  </p>
                </div>
              )}

              {profile?.address && (
                <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                  <p style={{ margin: 0, color: '#666', fontSize: '12px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} />
                    Address
                  </p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>
                    {profile.address}
                  </p>
                </div>
              )}

              {!profile?.pan && !profile?.aadhaar && (
                <div style={{ padding: '14px', background: '#fef9c3', borderRadius: '8px', border: '1px solid #fef08a', textAlign: 'center' }}>
                  <p style={{ margin: 0, color: '#854d0e', fontSize: '13px', fontWeight: '500' }}>
                    KYC information not yet verified
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Account Settings */}
        <div style={{
          background: 'white',
          padding: '28px',
          borderRadius: '16px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
          border: '1px solid #eee'
        }}>
          <h2 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '600' }}>Settings</h2>

          <div style={{ display: 'grid', gap: '14px' }}>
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
                <p style={{ margin: 0, fontWeight: '500', fontSize: '14px' }}>Change Password</p>
                <p style={{ margin: '4px 0 0 0', color: '#888', fontSize: '12px' }}>Update your password regularly</p>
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
                Change
              </button>
            </div>

            <div style={{
              padding: '14px',
              background: '#fee2e2',
              borderRadius: '8px',
              border: '1px solid #fecaca',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <p style={{ margin: 0, fontWeight: '500', fontSize: '14px', color: '#991b1b' }}>Delete Account</p>
                <p style={{ margin: '4px 0 0 0', color: '#7f1d1d', fontSize: '12px' }}>Permanently delete your account and data</p>
              </div>
              <button style={{
                background: '#dc2626',
                color: 'white',
                padding: '8px 14px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = '#b91c1c'}
              onMouseLeave={(e) => e.target.style.background = '#dc2626'}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
