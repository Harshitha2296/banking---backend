import { useEffect, useState } from 'react';
import {
  getAllUsers,
  getUserById,
  updateUser,
  toggleUserStatus,
  updateUserKYC,
  updateUserRole,
  createAdmin
} from '../../api/adminApi';
import toast from 'react-hot-toast';
import './AdminStyles.css';

const KYCStatus = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected'
};

const UserRole = {
  ADMIN: 'admin',
  CUSTOMER: 'customer'
};

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    role: '',
    isActive: ''
  });
  const [pagination, setPagination] = useState({
    skip: 0,
    limit: 20,
    total: 0
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showCreateAdminModal, setShowCreateAdminModal] = useState(false);
  const [newAdminData, setNewAdminData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    date_of_birth: '',
    address: ''
  });

  useEffect(() => {
    loadUsers();
  }, [filters, pagination.skip, pagination.limit]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const params = {
        skip: pagination.skip,
        limit: pagination.limit
      };
      if (filters.role) params.role = filters.role;
      if (filters.isActive) params.is_active = filters.isActive === 'active';

      const data = await getAllUsers(params);
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, skip: 0 }));
  };

  const handleToggleStatus = async (userId) => {
    if (!window.confirm('Are you sure you want to toggle this user\'s status?')) return;

    try {
      await toggleUserStatus(userId);
      toast.success('User status updated');
      loadUsers();
    } catch (error) {
      console.error('Error toggling user status:', error);
      toast.error(error.response?.data?.detail || 'Failed to update user status');
    }
  };

  const handleUpdateKYC = async (userId, kycStatus) => {
    try {
      await updateUserKYC(userId, { kyc_status: kycStatus });
      toast.success('KYC status updated');
      loadUsers();
      if (selectedUser && (selectedUser._id === userId || selectedUser.id === userId)) {
        setSelectedUser(prev => ({ ...prev, kyc_status: kycStatus }));
      }
    } catch (error) {
      console.error('Error updating KYC:', error);
      toast.error('Failed to update KYC status');
    }
  };

  const handleUpdateRole = async (userId, role) => {
    if (!window.confirm(`Are you sure you want to change this user's role to ${role}?`)) return;

    try {
      await updateUserRole(userId, role);
      toast.success('User role updated');
      loadUsers();
      if (selectedUser && (selectedUser._id === userId || selectedUser.id === userId)) {
        setSelectedUser(prev => ({ ...prev, role }));
      }
    } catch (error) {
      console.error('Error updating role:', error);
      toast.error('Failed to update user role');
    }
  };

  const handleViewUser = async (userId) => {
    try {
      const user = await getUserById(userId);
      setSelectedUser(user);
      setShowModal(true);
    } catch (error) {
      console.error('Error loading user:', error);
      toast.error('Failed to load user details');
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    try {
      await createAdmin(newAdminData);
      toast.success('Admin user created successfully');
      setShowCreateAdminModal(false);
      setNewAdminData({
        full_name: '',
        email: '',
        phone: '',
        password: '',
        date_of_birth: '',
        address: ''
      });
      loadUsers();
    } catch (error) {
      console.error('Error creating admin:', error);
      toast.error(error.response?.data?.detail || 'Failed to create admin');
    }
  };

  const getRoleBadgeClass = (role) => {
    return role === 'admin' ? 'badge-admin' : 'badge-customer';
  };

  const getKYCBadgeClass = (status) => {
    switch (status) {
      case 'verified': return 'kyc-verified';
      case 'rejected': return 'kyc-rejected';
      default: return 'kyc-pending';
    }
  };

  if (loading) {
    return (
      <div className="admin-page-container">
        <div className="loading-spinner">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="admin-page-container">
      <div className="page-header">
        <h1>User Management</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowCreateAdminModal(true)}
        >
          Create Admin
        </button>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-group">
          <label>Role:</label>
          <select
            value={filters.role}
            onChange={(e) => handleFilterChange('role', e.target.value)}
          >
            <option value="">All</option>
            <option value="admin">Admin</option>
            <option value="customer">Customer</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Status:</label>
          <select
            value={filters.isActive}
            onChange={(e) => handleFilterChange('isActive', e.target.value)}
          >
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Status</th>
              <th>KYC</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-data">No users found</td>
              </tr>
            ) : (
              users.map(user => (
                <tr key={user._id || user.id}>
                  <td>{user.full_name}</td>
                  <td>{user.email}</td>
                  <td>{user.phone}</td>
                  <td>
                    <span className={`badge ${getRoleBadgeClass(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${user.is_active ? 'active' : 'inactive'}`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <span className={`kyc-badge ${getKYCBadgeClass(user.kyc_status)}`}>
                      {user.kyc_status}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button
                      className="btn btn-sm btn-info"
                      onClick={() => handleViewUser(user._id || user.id)}
                    >
                      View
                    </button>
                    <button
                      className="btn btn-sm btn-warning"
                      onClick={() => handleToggleStatus(user._id || user.id)}
                    >
                      {user.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          className="btn btn-sm"
          disabled={pagination.skip === 0}
          onClick={() => setPagination(p => ({ ...p, skip: Math.max(0, p.skip - p.limit) }))}
        >
          Previous
        </button>
        <span>Page {Math.floor(pagination.skip / pagination.limit) + 1}</span>
        <button
          className="btn btn-sm"
          disabled={users.length < pagination.limit}
          onClick={() => setPagination(p => ({ ...p, skip: p.skip + p.limit }))}
        >
          Next
        </button>
      </div>

      {/* User Details Modal */}
      {showModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>User Details</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="user-detail-grid">
                <div className="detail-item">
                  <label>Full Name</label>
                  <span>{selectedUser.full_name}</span>
                </div>
                <div className="detail-item">
                  <label>Email</label>
                  <span>{selectedUser.email}</span>
                </div>
                <div className="detail-item">
                  <label>Phone</label>
                  <span>{selectedUser.phone}</span>
                </div>
                <div className="detail-item">
                  <label>Role</label>
                  <select
                    value={selectedUser.role}
                    onChange={(e) => handleUpdateRole(selectedUser._id || selectedUser.id, e.target.value)}
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="detail-item">
                  <label>Status</label>
                  <span className={selectedUser.is_active ? 'text-success' : 'text-danger'}>
                    {selectedUser.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="detail-item">
                  <label>KYC Status</label>
                  <select
                    value={selectedUser.kyc_status}
                    onChange={(e) => handleUpdateKYC(selectedUser._id || selectedUser.id, e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="verified">Verified</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                {selectedUser.date_of_birth && (
                  <div className="detail-item">
                    <label>Date of Birth</label>
                    <span>{selectedUser.date_of_birth}</span>
                  </div>
                )}
                {selectedUser.pan_number && (
                  <div className="detail-item">
                    <label>PAN Number</label>
                    <span>{selectedUser.pan_number}</span>
                  </div>
                )}
                {selectedUser.aadhaar_number && (
                  <div className="detail-item">
                    <label>Aadhaar Number</label>
                    <span>{selectedUser.aadhaar_number}</span>
                  </div>
                )}
                {selectedUser.address && (
                  <div className="detail-item full-width">
                    <label>Address</label>
                    <span>{selectedUser.address}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Admin Modal */}
      {showCreateAdminModal && (
        <div className="modal-overlay" onClick={() => setShowCreateAdminModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Admin User</h2>
              <button className="close-btn" onClick={() => setShowCreateAdminModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateAdmin}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newAdminData.full_name}
                    onChange={(e) => setNewAdminData(prev => ({ ...prev, full_name: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    required
                    value={newAdminData.email}
                    onChange={(e) => setNewAdminData(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input
                    type="tel"
                    required
                    value={newAdminData.phone}
                    onChange={(e) => setNewAdminData(prev => ({ ...prev, phone: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Password *</label>
                  <input
                    type="password"
                    required
                    minLength="6"
                    value={newAdminData.password}
                    onChange={(e) => setNewAdminData(prev => ({ ...prev, password: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    value={newAdminData.date_of_birth}
                    onChange={(e) => setNewAdminData(prev => ({ ...prev, date_of_birth: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <textarea
                    value={newAdminData.address}
                    onChange={(e) => setNewAdminData(prev => ({ ...prev, address: e.target.value }))}
                    rows="3"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateAdminModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}