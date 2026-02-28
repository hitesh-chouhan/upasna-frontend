// Users.jsx - Complete Updated Code with Add User API and LocalStorage
import React, { useState, useEffect } from 'react';
import { 
  FiUsers, 
  FiUserCheck, 
  FiClock,
  FiUserPlus,
  FiSearch,
  FiFilter,
  FiEdit2,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCalendar,
  FiMoreVertical,
  FiCheckCircle,
  FiX,
  FiSave,
  FiRefreshCw
} from 'react-icons/fi';
import { MdOutlineVerified } from 'react-icons/md';
import './Users.css';
import axios from '../api/axiosinstance';

const Users = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState('table');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Local storage key
  const LOCAL_USERS_KEY = 'local_users';

  const statuses = ['All Status', 'Active', 'Inactive'];
  const rowsOptions = [10, 25, 50, 100];

  // Load users from localStorage
  const loadLocalUsers = () => {
    try {
      const saved = localStorage.getItem(LOCAL_USERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        console.log('📦 Loaded local users:', parsed.length);
        return parsed;
      }
    } catch (error) {
      console.error('Error loading local users:', error);
    }
    return [];
  };

  // Save users to localStorage
  const saveLocalUsers = (usersToSave) => {
    try {
      // Only save non-API users (locally created/edited ones)
      const localUsers = usersToSave.filter(u => u.source === 'local' || u.source === 'fallback');
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(localUsers));
      console.log('💾 Saved local users:', localUsers.length);
    } catch (error) {
      console.error('Error saving local users:', error);
    }
  };

  // Get initials from name
  const getInitials = (name) => {
    if (!name) return 'U';
    const nameParts = name.split(' ');
    return nameParts.map(part => part[0]).join('').toUpperCase().slice(0, 2);
  };

  // Fallback users data
  const fallbackUsers = [
    {
      id: '#USR-001',
      name: 'Rajesh Kumar',
      email: 'rajesh.k@example.com',
      phone: '+91 98765 43210',
      status: 'Active',
      joined: '2024-01-15',
      location: 'Mumbai, India',
      avatar: 'RK',
      verified: true,
      source: 'fallback'
    },
    {
      id: '#USR-002',
      name: 'Priya Sharma',
      email: 'priya.s@example.com',
      phone: '+91 98765 43211',
      status: 'Active',
      joined: '2024-02-10',
      location: 'Delhi, India',
      avatar: 'PS',
      verified: true,
      source: 'fallback'
    },
    {
      id: '#USR-003',
      name: 'Amit Patel',
      email: 'amit.p@example.com',
      phone: '+91 98765 43212',
      status: 'Active',
      joined: '2023-11-05',
      location: 'Ahmedabad, India',
      avatar: 'AP',
      verified: true,
      source: 'fallback'
    },
    {
      id: '#USR-004',
      name: 'Neha Gupta',
      email: 'neha.g@example.com',
      phone: '+91 98765 43213',
      status: 'Inactive',
      joined: '2024-01-20',
      location: 'Bangalore, India',
      avatar: 'NG',
      verified: false,
      source: 'fallback'
    },
    {
      id: '#USR-005',
      name: 'Vikram Singh',
      email: 'vikram.s@example.com',
      phone: '+91 98765 43214',
      status: 'Active',
      joined: '2023-09-12',
      location: 'Jaipur, India',
      avatar: 'VS',
      verified: true,
      source: 'fallback'
    }
  ];

  // Merge API users with local users
  const mergeUsers = (apiUsers, localUsers) => {
    // Create a map of existing user IDs
    const userMap = new Map();
    
    // Add API users to map
    apiUsers.forEach(u => userMap.set(u.id, u));
    
    // Add local users to map (only if they don't exist in API)
    localUsers.forEach(u => {
      if (!userMap.has(u.id)) {
        userMap.set(u.id, u);
      }
    });
    
    // Convert map back to array and sort
    return Array.from(userMap.values()).sort((a, b) => {
      return (b.joined || 0) - (a.joined || 0);
    });
  };

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setRefreshing(true);
      
      // Load local users first
      const localUsers = loadLocalUsers();
      
      // Get admin token from storage
      const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
      
      if (!token) {
        console.log('No admin token found, using local users');
        
        if (localUsers.length > 0) {
          setUsers(localUsers);
        } else {
          setUsers(fallbackUsers);
          saveLocalUsers(fallbackUsers);
        }
        
        setError('');
        setRefreshing(false);
        setLoading(false);
        return;
      }

      console.log('Fetching users from API...');
      
      const response = await axios.get('/admin/all', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Users API Response:', response.data);

      let apiUsers = [];

      if (response.data && response.data.users) {
        // Map API response to user structure
        apiUsers = response.data.users.map((user, index) => ({
          id: user.id || `#USR-${String(index + 1).padStart(3, '0')}`,
          name: user.name || user.fullName || 'User',
          email: user.email || 'user@example.com',
          phone: user.phone || '+91 98765 43210',
          status: user.status || 'Active',
          joined: user.joinedAt || user.createdAt || '2024-01-15',
          location: user.location || 'India',
          avatar: getInitials(user.name || user.fullName || 'User'),
          verified: user.verified || false,
          source: 'api'
        }));
      } else if (Array.isArray(response.data)) {
        // If API returns array directly
        apiUsers = response.data.map((user, index) => ({
          id: user.id || `#USR-${String(index + 1).padStart(3, '0')}`,
          name: user.name || user.fullName || 'User',
          email: user.email || 'user@example.com',
          phone: user.phone || '+91 98765 43210',
          status: user.status || 'Active',
          joined: user.joinedAt || user.createdAt || '2024-01-15',
          location: user.location || 'India',
          avatar: getInitials(user.name || user.fullName || 'User'),
          verified: user.verified || false,
          source: 'api'
        }));
      }
      
      // Merge API users with local users
      const mergedUsers = mergeUsers(apiUsers, localUsers);
      
      if (mergedUsers.length > 0) {
        setUsers(mergedUsers);
        setError(null);
      } else {
        // If no users at all, use fallback
        setUsers(fallbackUsers);
        saveLocalUsers(fallbackUsers);
        setError('Using demo data - API returned no users');
      }
      
    } catch (err) {
      console.error('Error fetching users:', err);
      
      // Load from localStorage on error
      const localUsers = loadLocalUsers();
      
      if (localUsers.length > 0) {
        setUsers(localUsers);
        setError('Using locally saved users (API unavailable)');
      } else {
        setUsers(fallbackUsers);
        saveLocalUsers(fallbackUsers);
        
        if (err.response) {
          if (err.response.status === 401) {
            setError('Authentication failed. Using demo data.');
          } else if (err.response.status === 403) {
            setError('Permission denied. Using demo data.');
          } else {
            setError(`API Error: ${err.response.status}. Using demo data.`);
          }
        } else if (err.request) {
          setError('Network error. Using demo data.');
        } else {
          setError('Failed to load users. Using demo data.');
        }
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = (user.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         (user.id?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
                         (user.status?.toLowerCase() || '') === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + rowsPerPage);

  // Stats
  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.status === 'Active').length;
  const inactiveUsers = users.filter(u => u.status === 'Inactive').length;

  // Handle select all
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedUsers(paginatedUsers.map(u => u.id));
    } else {
      setSelectedUsers([]);
    }
  };

  // Handle select single
  const handleSelectUser = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  // Open add modal
  const openAddModal = () => {
    setModalMode('add');
    setCurrentUser(null);
    setShowModal(true);
  };

  // Open edit modal
  const openEditModal = (user) => {
    setModalMode('edit');
    setCurrentUser(user);
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setModalMode('');
    setCurrentUser(null);
  };

  // Add user to API
  const addUserToAPI = async (userData) => {
    const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    // Prepare data for API
    const apiData = {
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      status: userData.status,
      location: userData.location,
      verified: userData.verified,
    };

    console.log('Sending to API:', apiData);

    const response = await axios.post('/admin/users', apiData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  };

  // Update user in API
  const updateUserInAPI = async (userId, userData) => {
    const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    const apiData = {
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      status: userData.status,
      location: userData.location,
      verified: userData.verified,
    };

    const response = await axios.put(`/admin/users/${userId}`, apiData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  };

  // Save user (add or edit)
  const saveUser = async (userData) => {
    setSaving(true);
    try {
      let updatedUsers;
      let newUser;
      
      if (modalMode === 'add') {
        // Create new user object
        const nameParts = userData.name.split(' ');
        const initials = nameParts.map(part => part[0]).join('').toUpperCase().slice(0, 2);
        
        newUser = {
          id: `#USR-${String(users.length + 1).padStart(3, '0')}-${Date.now()}`,
          name: userData.name,
          email: userData.email,
          phone: userData.phone,
          status: userData.status,
          location: userData.location,
          verified: userData.verified || false,
          avatar: initials,
          joined: new Date().toISOString().split('T')[0],
          source: 'local'
        };
        
        // Try API if token exists
        const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
        
        if (token) {
          try {
            const response = await addUserToAPI(userData);
            console.log('Add user response:', response);
            if (response && response.user) {
              newUser = {
                ...newUser,
                id: response.user.id || newUser.id,
                source: 'api'
              };
            }
          } catch (apiErr) {
            console.log('API add failed, saving locally:', apiErr);
          }
        }
        
        // Add to users array
        updatedUsers = [newUser, ...users];
        
      } else {
        // Edit existing user
        updatedUsers = users.map(u => {
          if (u.id === userData.id) {
            const nameParts = userData.name.split(' ');
            const initials = nameParts.map(part => part[0]).join('').toUpperCase().slice(0, 2);
            
            return {
              ...u,
              name: userData.name,
              email: userData.email,
              phone: userData.phone,
              status: userData.status,
              location: userData.location,
              verified: userData.verified,
              avatar: initials,
              source: u.source === 'api' ? 'api' : 'local',
              updatedAt: new Date().toISOString()
            };
          }
          return u;
        });
        
        // Try API if token exists
        const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
        
        if (token && userData.source === 'api') {
          try {
            await updateUserInAPI(userData.id, userData);
            console.log('Update successful');
          } catch (apiErr) {
            console.log('API update failed, keeping local changes:', apiErr);
          }
        }
      }
      
      // Update state
      setUsers(updatedUsers);
      
      // Save to localStorage
      saveLocalUsers(updatedUsers);
      
      alert(modalMode === 'add' ? 'User added successfully!' : 'User updated successfully!');
      closeModal();
      
    } catch (err) {
      console.error('Error saving user:', err);
      alert('Failed to save user: ' + (err.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  // Delete user
  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      // Find user to delete
      const userToDelete = users.find(u => u.id === userId);
      
      // Try API if token exists and user is from API
      const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
      
      if (token && userToDelete?.source === 'api') {
        try {
          await axios.delete(`/admin/users/${userId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          console.log('API delete successful');
        } catch (apiErr) {
          console.log('API delete failed, deleting locally:', apiErr);
        }
      }
      
      // Update local state
      const updatedUsers = users.filter(u => u.id !== userId);
      setUsers(updatedUsers);
      
      // Save to localStorage
      saveLocalUsers(updatedUsers);
      
      // Remove from selected if present
      if (selectedUsers.includes(userId)) {
        setSelectedUsers(selectedUsers.filter(id => id !== userId));
      }
      
      alert('User deleted successfully!');
      
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Failed to delete user');
    }
  };

  // Bulk delete users
  const deleteSelectedUsers = async () => {
    if (selectedUsers.length === 0) return;
    
    if (!window.confirm(`Delete ${selectedUsers.length} selected users?`)) return;
    
    try {
      const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
      
      // Try API deletes for API users
      if (token) {
        const apiUsers = users.filter(u => selectedUsers.includes(u.id) && u.source === 'api');
        
        for (const user of apiUsers) {
          try {
            await axios.delete(`/admin/users/${user.id}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
          } catch (apiErr) {
            console.log(`API delete failed for ${user.id}:`, apiErr);
          }
        }
      }
      
      // Update local state
      const updatedUsers = users.filter(u => !selectedUsers.includes(u.id));
      setUsers(updatedUsers);
      
      // Save to localStorage
      saveLocalUsers(updatedUsers);
      
      setSelectedUsers([]);
      alert(`${selectedUsers.length} users deleted successfully!`);
      
    } catch (err) {
      console.error('Error in bulk delete:', err);
      alert('Error deleting users');
    }
  };

  // Get status badge class
  const getStatusClass = (status) => {
    switch(status) {
      case 'Active': return 'active';
      case 'Inactive': return 'inactive';
      default: return '';
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="users-dashboard">
        <div className="users-content">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading users...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="users-dashboard">
      <div className="users-content">
        {/* Header */}
        <div className="users-header">
          <div className="users-title-section">
            <h1 className="users-title">USER MANAGEMENT</h1>
            <span className="users-count">{filteredUsers.length} Users Found</span>
            {error && <span className="error-message">{error}</span>}
            {users.some(u => u.source === 'api') && (
              <span className="api-badge-header">API Connected</span>
            )}
            {users.some(u => u.source === 'local') && (
              <span className="local-badge-header">Local Users</span>
            )}
          </div>
          <div className="header-actions">
            <button 
              className="refresh-btn" 
              onClick={fetchUsers} 
              disabled={refreshing}
            >
              <FiRefreshCw className={refreshing ? 'spinning' : ''} /> Refresh
            </button>
            <button className="add-user-btn" onClick={openAddModal}>
              <FiUserPlus /> Add User
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <FiUsers size={24} />
            </div>
            <div className="stat-info">
              <p>Total Users</p>
              <h3>{totalUsers}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <FiUserCheck size={24} />
            </div>
            <div className="stat-info">
              <p>Active Users</p>
              <h3>{activeUsers}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon yellow">
              <FiClock size={24} />
            </div>
            <div className="stat-info">
              <p>Inactive</p>
              <h3>{inactiveUsers}</h3>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="search-filter-bar">
          <div className="search-wrapper">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <select 
              value={statusFilter} 
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="filter-select"
            >
              {statuses.map(status => (
                <option key={status} value={status === 'All Status' ? 'all' : status.toLowerCase()}>
                  {status}
                </option>
              ))}
            </select>

            <div className="view-toggle">
              <button 
                className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
              >
                <FiUsers />
              </button>
              <button 
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <FiUserCheck />
              </button>
            </div>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedUsers.length > 0 && (
          <div className="bulk-actions">
            <span>{selectedUsers.length} {selectedUsers.length === 1 ? 'user' : 'users'} selected</span>
            <div className="bulk-buttons">
              <button className="bulk-btn delete-btn" onClick={deleteSelectedUsers}>
                <FiX /> Delete Selected
              </button>
            </div>
          </div>
        )}

        {/* Users Table View */}
        {viewMode === 'table' ? (
          <div className="table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ width: '5%' }}>
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll}
                      checked={selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0}
                    />
                  </th>
                  <th style={{ width: '30%' }}>USER</th>
                  <th style={{ width: '35%' }}>CONTACT</th>
                  <th style={{ width: '10%' }}>STATUS</th>
                  <th style={{ width: '10%' }}>JOINED</th>
                  <th style={{ width: '10%' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.length > 0 ? (
                  paginatedUsers.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <input 
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={() => handleSelectUser(user.id)}
                        />
                      </td>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {user.avatar}
                            {user.verified && <MdOutlineVerified className="verified-badge" />}
                          </div>
                          <div className="user-details">
                            <div className="user-name">
                              <strong>{user.name}</strong>
                              {user.source === 'local' && (
                                <span className="local-badge-small">Local</span>
                              )}
                            </div>
                            <div className="user-id">{user.id}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="contact-info">
                          <div className="contact-item">
                            <FiMail className="contact-icon" /> {user.email}
                          </div>
                          <div className="contact-item">
                            <FiPhone className="contact-icon" /> {user.phone}
                          </div>
                          <div className="contact-item">
                            <FiMapPin className="contact-icon" /> {user.location}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusClass(user.status)}`}>
                          {user.status === 'Active' && <FiCheckCircle />}
                          {user.status === 'Inactive' && <FiClock />}
                          {user.status}
                        </span>
                      </td>
                      <td>
                        <div className="date-info">
                          <FiCalendar className="date-icon" />
                          <span>{new Date(user.joined).toLocaleDateString('en-IN')}</span>
                        </div>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button className="action-btn edit" onClick={() => openEditModal(user)} title="Edit User">
                            <FiEdit2 />
                          </button>
                          <button className="action-btn delete" onClick={() => deleteUser(user.id)} title="Delete User">
                            <FiX />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="no-data-message">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          // Grid View
          <div className="users-grid">
            {paginatedUsers.length > 0 ? (
              paginatedUsers.map((user) => (
                <div key={user.id} className="user-card">
                  <div className="user-card-header">
                    <input 
                      type="checkbox"
                      className="user-checkbox"
                      checked={selectedUsers.includes(user.id)}
                      onChange={() => handleSelectUser(user.id)}
                    />
                    {user.source === 'local' && (
                      <span className="local-badge-card">Local</span>
                    )}
                  </div>
                  
                  <div className="user-card-avatar">
                    <div className="avatar-large">
                      {user.avatar}
                      {user.verified && <MdOutlineVerified className="verified-badge-large" />}
                    </div>
                    <h3 className="user-card-name">{user.name}</h3>
                    <p className="user-card-id">{user.id}</p>
                  </div>

                  <div className="user-card-info">
                    <div className="info-row">
                      <FiMail className="info-icon" />
                      <span>{user.email}</span>
                    </div>
                    <div className="info-row">
                      <FiPhone className="info-icon" />
                      <span>{user.phone}</span>
                    </div>
                    <div className="info-row">
                      <FiMapPin className="info-icon" />
                      <span>{user.location}</span>
                    </div>
                    <div className="info-row">
                      <FiCalendar className="info-icon" />
                      <span>Joined: {new Date(user.joined).toLocaleDateString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="user-card-stats">
                    <div className="stat-item">
                      <span className={`status-badge ${getStatusClass(user.status)}`}>
                        {user.status}
                      </span>
                    </div>
                  </div>

                  <div className="user-card-actions">
                    <button className="card-action-btn edit" onClick={() => openEditModal(user)}>
                      <FiEdit2 /> Edit
                    </button>
                    <button className="card-action-btn delete" onClick={() => deleteUser(user.id)}>
                      <FiX /> Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-users-message">
                <FiUsers size={48} color="#ccc" />
                <p>No users found</p>
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {filteredUsers.length > 0 && (
          <div className="table-footer">
            <div className="rows-selector">
              <span>Rows per page:</span>
              <select 
                value={rowsPerPage} 
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="rows-dropdown"
              >
                {rowsOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div className="pagination-info">
              Showing {startIndex + 1} to {Math.min(startIndex + rowsPerPage, filteredUsers.length)} of {filteredUsers.length}
            </div>

            <div className="pagination-controls">
              <button 
                className="page-btn"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                ←
              </button>
              <span className="page-indicator">{currentPage} / {totalPages || 1}</span>
              <button 
                className="page-btn"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages || totalPages === 0}
              >
                →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Modal - Add/Edit */}
      {showModal && (
        <UserModal 
          mode={modalMode}
          user={currentUser}
          onClose={closeModal}
          onSave={saveUser}
          saving={saving}
        />
      )}
    </div>
  );
};

// User Modal Component
const UserModal = ({ mode, user, onClose, onSave, saving }) => {
  const [formData, setFormData] = useState({
    id: user?.id || '',
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    status: user?.status || 'Active',
    location: user?.location || '',
    verified: user?.verified || false
  });
  
  const statuses = ['Active', 'Inactive'];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name.trim()) {
      alert('Name is required');
      return;
    }
    if (!formData.email.trim()) {
      alert('Email is required');
      return;
    }
    if (!formData.phone.trim()) {
      alert('Phone is required');
      return;
    }
    
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === 'add' ? 'Add New User' : 'Edit User'}</h2>
          <button className="modal-close" onClick={onClose} disabled={saving}>
            <FiX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {mode === 'edit' && (
              <div className="form-group">
                <label>User ID</label>
                <input
                  type="text"
                  value={formData.id}
                  disabled
                  className="disabled-input"
                />
              </div>
            )}

            <div className="form-group">
              <label>Full Name <span className="required">*</span></label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter full name"
                disabled={saving}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email <span className="required">*</span></label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="user@example.com"
                  disabled={saving}
                />
              </div>

              <div className="form-group">
                <label>Phone <span className="required">*</span></label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="+91 98765 43210"
                  disabled={saving}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Status <span className="required">*</span></label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                  disabled={saving}
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="City, Country"
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="verified"
                  checked={formData.verified}
                  onChange={handleChange}
                  disabled={saving}
                />
                Verified User
              </label>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={saving}>
              <FiSave /> {saving ? 'Saving...' : (mode === 'add' ? 'Add User' : 'Save Changes')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Users;