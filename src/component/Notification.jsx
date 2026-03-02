import React, { useState, useEffect } from 'react';
import {
  FaBell,
  FaTag,
  FaTruck,
  FaGift,
  FaStar,
  FaTrash,
  FaFilter,
  FaTimes,
  FaSpinner,
  FaEnvelope,
  FaInfoCircle,
  FaExclamationTriangle,
  FaCheckCircle,
  FaExclamationCircle,
  FaPlusCircle
} from 'react-icons/fa';
import { HiOutlineShoppingBag } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../assets/css/notification.css';

// ✅ API Base URL
const API_BASE_URL = 'https://upasna.onrender.com/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

// ✅ Token Interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Storage Keys
const STORAGE_KEY = 'app_notifications';
const DELETED_IDS_KEY = 'deleted_notification_ids';

const Notification = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [selectMode, setSelectMode] = useState(false);
  const [stats, setStats] = useState({ total: 0, unread: 0, read: 0 });
  const [statusMessage, setStatusMessage] = useState({ show: false, message: '', type: '' });
  const [deletingIds, setDeletingIds] = useState([]);
  const [deletedIds, setDeletedIds] = useState(new Set());

  // ✅ Add Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newNotification, setNewNotification] = useState({
    title: '',
    message: '',
    type: 'info'
  });

  // ========== STORAGE FUNCTIONS ==========
  const saveToStorage = (data) => {
    try {
      // Remove icons before saving (they can't be stringified)
      const toSave = data.map(({ icon, ...rest }) => rest);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      console.log('Saved to storage:', toSave.length, 'items');
    } catch (e) {
      console.error('Save to storage failed:', e);
    }
  };

  const loadFromStorage = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        console.log('Loaded from storage:', parsed.length, 'items');
        // Add icons back
        return parsed.map(n => ({
          ...n,
          icon: getNotificationIcon(n.type)
        }));
      }
    } catch (e) {
      console.error('Load from storage failed:', e);
    }
    return [];
  };

  // Track deleted IDs in localStorage
  const saveDeletedIds = (ids) => {
    try {
      localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(ids)));
    } catch (e) {
      console.error('Save deleted IDs failed:', e);
    }
  };

  const loadDeletedIds = () => {
    try {
      const saved = localStorage.getItem(DELETED_IDS_KEY);
      if (saved) {
        return new Set(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Load deleted IDs failed:', e);
    }
    return new Set();
  };

  // ========== ICON HELPER ==========
  const getNotificationIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'order': return <HiOutlineShoppingBag className="notif-icon order-icon" />;
      case 'promo': case 'offer': return <FaTag className="notif-icon promo-icon" />;
      case 'delivery': return <FaTruck className="notif-icon delivery-icon" />;
      case 'message': return <FaEnvelope className="notif-icon message-icon" />;
      case 'alert': return <FaExclamationTriangle className="notif-icon alert-icon" />;
      default: return <FaBell className="notif-icon default-icon" />;
    }
  };

  // ========== TIME FORMATTER ==========
  const formatTime = (timestamp) => {
    if (!timestamp) return 'Just now';
    try {
      const diff = Math.floor((new Date() - new Date(timestamp)) / 60000);
      if (diff < 1) return 'Just now';
      if (diff < 60) return `${diff} min ago`;
      if (diff < 1440) return `${Math.floor(diff / 60)} hours ago`;
      return `${Math.floor(diff / 1440)} days ago`;
    } catch (e) {
      return 'Just now';
    }
  };

  // ========== INITIAL LOAD ==========
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      
      // Load deleted IDs
      const deleted = loadDeletedIds();
      setDeletedIds(deleted);
      
      // First load from localStorage
      const localData = loadFromStorage();
      // Filter out any deleted notifications from local storage
      const filteredLocal = localData.filter(n => !deleted.has(n.id));
      
      if (filteredLocal.length > 0) {
        setNotifications(filteredLocal);
        updateStats(filteredLocal);
      }

      // Then fetch from API and filter out deleted ones
      await fetchFromAPI(deleted);
    };

    initializeData();
  }, []);

  // ========== SAVE TO STORAGE WHEN NOTIFICATIONS CHANGE ==========
  useEffect(() => {
    saveToStorage(notifications);
    updateStats(notifications);
  }, [notifications]);

  // ========== FETCH FROM API ==========
  const fetchFromAPI = async (deleted = deletedIds) => {
    try {
      const response = await axiosInstance.get('/notification/user');
      
      let apiData = response.data?.data || response.data || [];
      
      // Filter out deleted notifications
      apiData = apiData.filter(item => !deleted.has(item.id));
      
      const apiNotifications = apiData.map((item) => ({
        id: item.id,
        type: item.type?.toLowerCase() || 'info',
        title: item.title || item.subject || 'Notification',
        message: item.message || item.content || 'No content',
        time: formatTime(item.createdAt),
        read: item.read || false,
        icon: getNotificationIcon(item.type),
        createdAt: item.createdAt,
        fromAPI: true
      }));

      console.log('Fetched from API:', apiNotifications.length, 'items');

      setNotifications(prev => {
        // Get local notifications that are NOT from API and NOT deleted
        const localNotifs = prev.filter(n => !n.fromAPI && !deleted.has(n.id));
        
        // Combine API and local
        const allNotifs = [...apiNotifications, ...localNotifs];
        
        // Remove duplicates by ID
        const uniqueMap = new Map();
        allNotifs.forEach(n => {
          if (!deleted.has(n.id)) {
            uniqueMap.set(n.id, n);
          }
        });
        
        const uniqueNotifs = Array.from(uniqueMap.values());
        
        // Sort by date (newest first)
        uniqueNotifs.sort((a, b) => 
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
        
        return uniqueNotifs;
      });
      
      setError(null);
    } catch (err) {
      console.error('API fetch error:', err);
      setError('Failed to fetch from server');
    } finally {
      setLoading(false);
    }
  };

  // ========== FETCH STATS ==========
  const fetchStats = async () => {
    try {
      const response = await axiosInstance.get('/notification/stats');
      if (response.data?.data) {
        setStats(response.data.data);
      }
    } catch (err) {
      updateStats(notifications);
    }
  };

  const updateStats = (notifList = notifications) => {
    setStats({
      total: notifList.length,
      unread: notifList.filter(n => !n.read).length,
      read: notifList.filter(n => n.read).length
    });
  };

  // ========== DELETE SINGLE - FIXED ==========
  const deleteNotification = async (id) => {
    setDeletingIds(prev => [...prev, id]);
    setStatusMessage({ show: true, message: 'Deleting...', type: 'info' });

    // Find the notification
    const notifToDelete = notifications.find(n => n.id === id);
    
    // Add to deleted IDs set
    const updatedDeletedIds = new Set(deletedIds);
    updatedDeletedIds.add(id);
    setDeletedIds(updatedDeletedIds);
    saveDeletedIds(updatedDeletedIds);
    
    // Remove from state immediately
    const updatedNotifications = notifications.filter(n => n.id !== id);
    setNotifications(updatedNotifications);
    saveToStorage(updatedNotifications);

    try {
      if (notifToDelete?.fromAPI) {
        // Delete from API if it came from there
        await axiosInstance.delete(`/notification/${id}`);
        console.log('Deleted from API:', id);
      }
      
      setStatusMessage({ show: true, message: '✅ Deleted successfully!', type: 'success' });
      
    } catch (err) {
      console.error('Delete failed:', err);
      setStatusMessage({ show: true, message: '✅ Removed from view', type: 'success' });
    } finally {
      setDeletingIds(prev => prev.filter(did => did !== id));
      setTimeout(() => setStatusMessage(p => ({ ...p, show: false })), 2000);
    }
  };

  // ========== DELETE MULTIPLE - FIXED ==========
  const deleteSelected = async () => {
    if (selectedNotifications.length === 0) return;

    setStatusMessage({ show: true, message: `Deleting ${selectedNotifications.length}...`, type: 'info' });

    const idsToDelete = selectedNotifications;
    
    // Add to deleted IDs set
    const updatedDeletedIds = new Set(deletedIds);
    idsToDelete.forEach(id => updatedDeletedIds.add(id));
    setDeletedIds(updatedDeletedIds);
    saveDeletedIds(updatedDeletedIds);
    
    // Filter out the selected notifications
    const updatedNotifications = notifications.filter(n => !idsToDelete.includes(n.id));
    setNotifications(updatedNotifications);
    saveToStorage(updatedNotifications);

    try {
      // Try bulk delete
      await axiosInstance.post('/notification/delete-multiple', { ids: idsToDelete });
      setStatusMessage({ show: true, message: `✅ ${idsToDelete.length} deleted successfully`, type: 'success' });
    } catch (err) {
      setStatusMessage({ show: true, message: `✅ Removed from view`, type: 'success' });
    } finally {
      setSelectedNotifications([]);
      setSelectMode(false);
      setTimeout(() => setStatusMessage(p => ({ ...p, show: false })), 2000);
    }
  };

  // ========== ADD NOTIFICATION - FIXED ==========
  const addNotification = async () => {
    if (!newNotification.title || !newNotification.message) {
      alert('Please fill title and message');
      return;
    }

    setShowAddModal(false);
    setStatusMessage({ show: true, message: 'Adding notification...', type: 'info' });

    // Create temporary ID
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Create new notification object
    const newNotif = {
      id: tempId,
      type: newNotification.type,
      title: newNotification.title,
      message: newNotification.message,
      time: 'Just now',
      read: false,
      icon: getNotificationIcon(newNotification.type),
      createdAt: new Date().toISOString(),
      fromAPI: false
    };

    // Add to state immediately
    const updatedNotifications = [newNotif, ...notifications];
    setNotifications(updatedNotifications);
    saveToStorage(updatedNotifications);

    try {
      // Try to save to API
      const response = await axiosInstance.post('/notification/create', {
        title: newNotification.title,
        message: newNotification.message,
        type: newNotification.type
      });

      // If API returns ID, update the notification
      if (response.data?.notification?.id) {
        const apiId = response.data.notification.id;
        
        // Remove temp notification and add the real one
        const finalNotifications = notifications
          .filter(n => n.id !== tempId)
          .concat({
            ...newNotif,
            id: apiId,
            fromAPI: true,
            createdAt: response.data.notification.createdAt || newNotif.createdAt
          });
        
        // Sort by date
        finalNotifications.sort((a, b) => 
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
        
        setNotifications(finalNotifications);
        saveToStorage(finalNotifications);
        console.log('Notification saved to API with ID:', apiId);
      }

      setStatusMessage({ show: true, message: '✅ Notification added!', type: 'success' });
    } catch (err) {
      console.error('API save failed:', err);
      setStatusMessage({ show: true, message: '✅ Saved locally', type: 'success' });
    } finally {
      setNewNotification({ title: '', message: '', type: 'info' });
      setTimeout(() => setStatusMessage(p => ({ ...p, show: false })), 2000);
    }
  };

  // ========== MARK AS READ ==========
  const markAsRead = async (id) => {
    const updatedNotifications = notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    );
    setNotifications(updatedNotifications);
    saveToStorage(updatedNotifications);
    
    try {
      await axiosInstance.patch(`/notification/${id}/read`, {});
    } catch (err) {
      console.error('Mark as read failed:', err);
    }
  };

  // ========== MARK ALL AS READ ==========
  const markAllAsRead = async () => {
    const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updatedNotifications);
    saveToStorage(updatedNotifications);
    
    try {
      await axiosInstance.patch('/notification/read-all', {});
    } catch (err) {
      console.error('Mark all as read failed:', err);
    }
  };

  // ========== FORCE REFRESH FROM API ==========
  const refreshFromAPI = async () => {
    setLoading(true);
    await fetchFromAPI(deletedIds);
    setLoading(false);
  };

  // ========== SELECTION HANDLERS ==========
  const toggleSelect = (id) => {
    setSelectedNotifications(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map(n => n.id));
    }
  };

  // ========== FILTER ==========
  const getFilteredNotifications = () => {
    switch (filter) {
      case 'unread': return notifications.filter(n => !n.read);
      case 'offers': return notifications.filter(n => ['promo', 'offer'].includes(n.type));
      case 'orders': return notifications.filter(n => ['order', 'delivery'].includes(n.type));
      default: return notifications;
    }
  };

  const filteredNotifications = getFilteredNotifications();
  const handleClose = () => navigate(-1);

  if (loading) {
    return (
      <div className="notification-page">
        <button className="notif-close-btn" onClick={handleClose}><FaTimes /></button>
        <div className="notif-loading"><FaSpinner className="spinner" /><p>Loading...</p></div>
      </div>
    );
  }

  return (
    <div className="notification-page">
      <button className="notif-close-btn" onClick={handleClose}><FaTimes /></button>

      {/* Status Message */}
      {statusMessage.show && (
        <div className="status-message" style={{ 
          ...styles.status, 
          background: statusMessage.type === 'success' ? '#4caf50' : 
                     statusMessage.type === 'error' ? '#f44336' : 
                     statusMessage.type === 'warning' ? '#ff9800' : '#2196f3' 
        }}>
          {statusMessage.type === 'success' && <FaCheckCircle />}
          {statusMessage.type === 'error' && <FaExclamationCircle />}
          {statusMessage.type === 'warning' && <FaExclamationTriangle />}
          {statusMessage.type === 'info' && <FaSpinner className="spinner" />}
          {statusMessage.message}
        </div>
      )}

      {/* Header */}
      <div className="notif-header">
        <div className="notif-header-left">
          <FaBell className="notif-header-icon" />
          <h1>Notifications</h1>
          {stats.unread > 0 && <span className="notif-unread-badge">{stats.unread} new</span>}
          {error && <span className="notif-error">{error}</span>}
        </div>

        <div className="notif-header-right">
          {!selectMode ? (
            <>
              <button className="notif-filter-btn" onClick={() => setShowFilterMenu(!showFilterMenu)}>
                <FaFilter /> Filter
              </button>
              {stats.unread > 0 && (
                <button className="notif-mark-read-btn" onClick={markAllAsRead}>
                  Mark all as read
                </button>
              )}
              <button className="notif-add-btn" onClick={() => setShowAddModal(true)}>
                <FaPlusCircle /> Add
              </button>
              <button className="notif-select-btn" onClick={() => setSelectMode(true)}>
                Select
              </button>
              <button className="notif-refresh-btn" onClick={refreshFromAPI} style={styles.refreshBtn}>
                <FaSpinner /> Refresh
              </button>
            </>
          ) : (
            <>
              <button className="notif-select-all-btn" onClick={selectAll}>
                {selectedNotifications.length === filteredNotifications.length ? 'Deselect All' : 'Select All'}
              </button>
              <button className="notif-delete-selected-btn" onClick={deleteSelected} disabled={selectedNotifications.length === 0}>
                <FaTrash /> Delete ({selectedNotifications.length})
              </button>
              <button className="notif-cancel-btn" onClick={() => { setSelectMode(false); setSelectedNotifications([]); }}>
                Cancel
              </button>
            </>
          )}
        </div>

        {/* Filter Dropdown */}
        {showFilterMenu && (
          <div className="notif-filter-dropdown">
            {['all', 'unread', 'offers', 'orders'].map(f => (
              <div key={f} className={`filter-option ${filter === f ? 'active' : ''}`} onClick={() => { setFilter(f); setShowFilterMenu(false); }}>
                {f.charAt(0).toUpperCase() + f.slice(1)} {f === 'all' && `(${stats.total})`} {f === 'unread' && `(${stats.unread})`}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div style={styles.stats}>
        <div>Total: {stats.total}</div>
        <div>Unread: {stats.unread}</div>
        <div>Read: {stats.read}</div>
      </div>

      {/* Notification List */}
      <div className="notif-list">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map(n => (
            <div key={n.id} className={`notif-item ${!n.read ? 'unread' : ''} ${selectMode && selectedNotifications.includes(n.id) ? 'selected' : ''} ${deletingIds.includes(n.id) ? 'deleting' : ''}`}
              onClick={() => { 
                if (selectMode) {
                  toggleSelect(n.id); 
                } else if (!n.read) {
                  markAsRead(n.id); 
                }
              }}>
              {selectMode && (
                <div className="notif-checkbox">
                  <input 
                    type="checkbox" 
                    checked={selectedNotifications.includes(n.id)} 
                    onChange={() => toggleSelect(n.id)} 
                    onClick={e => e.stopPropagation()} 
                  />
                </div>
              )}
              <div className="notif-icon-wrapper">{n.icon}</div>
              <div className="notif-content">
                <div className="notif-title-row">
                  <h3>{n.title}</h3>
                  {!n.read && <span className="notif-dot"></span>}
                </div>
                <p className="notif-message">{n.message}</p>
                <div className="notif-footer">
                  <span className="notif-time">{n.time}</span>
                  {!selectMode && (
                    <button 
                      className="notif-delete-btn" 
                      disabled={deletingIds.includes(n.id)} 
                      onClick={e => { 
                        e.stopPropagation(); 
                        deleteNotification(n.id); 
                      }}
                    >
                      {deletingIds.includes(n.id) ? <FaSpinner className="spinner" /> : <FaTrash />}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="notif-empty">
            <FaBell className="empty-icon" />
            <h3>No notifications</h3>
            <p>Click + Add to create one</p>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={styles.modal}>
            <h2>➕ Add New Notification</h2>
            
            <input 
              placeholder="Title" 
              value={newNotification.title} 
              onChange={e => setNewNotification({ ...newNotification, title: e.target.value })} 
              style={styles.input} 
            />
            
            <textarea 
              placeholder="Message" 
              value={newNotification.message} 
              onChange={e => setNewNotification({ ...newNotification, message: e.target.value })} 
              style={styles.textarea} 
            />
            
            <select 
              value={newNotification.type} 
              onChange={e => setNewNotification({ ...newNotification, type: e.target.value })} 
              style={styles.select}
            >
              <option value="info">Info</option>
              <option value="order">Order</option>
              <option value="offer">Offer</option>
              <option value="delivery">Delivery</option>
              <option value="alert">Alert</option>
            </select>

            <div style={styles.modalButtons}>
              <button onClick={addNotification} style={styles.saveBtn}>
                <FaPlusCircle /> Add
              </button>
              <button onClick={() => setShowAddModal(false)} style={styles.cancelBtn}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ✅ Styles
const styles = {
  status: { 
    position: 'fixed', 
    top: 20, 
    right: 20, 
    padding: '12px 24px', 
    borderRadius: 8, 
    color: 'white', 
    display: 'flex', 
    alignItems: 'center', 
    gap: 10, 
    zIndex: 1100, 
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    fontWeight: 500
  },
  stats: { 
    display: 'flex', 
    gap: 20, 
    padding: '10px 20px', 
    background: '#f8f9fa', 
    margin: '10px 0', 
    borderRadius: 8 
  },
  modal: { 
    background: 'white', 
    padding: 30, 
    borderRadius: 12, 
    maxWidth: 500, 
    margin: '50px auto',
    boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
  },
  input: { 
    width: '100%', 
    padding: 12, 
    margin: '10px 0', 
    borderRadius: 6, 
    border: '1px solid #ddd',
    fontSize: 14
  },
  textarea: { 
    width: '100%', 
    padding: 12, 
    margin: '10px 0', 
    borderRadius: 6, 
    border: '1px solid #ddd', 
    minHeight: 100,
    fontSize: 14,
    fontFamily: 'inherit'
  },
  select: { 
    width: '100%', 
    padding: 12, 
    margin: '10px 0', 
    borderRadius: 6, 
    border: '1px solid #ddd',
    fontSize: 14
  },
  modalButtons: { 
    display: 'flex', 
    gap: 10, 
    justifyContent: 'flex-end', 
    marginTop: 20 
  },
  saveBtn: { 
    background: '#4caf50', 
    color: 'white', 
    border: 'none', 
    padding: '12px 24px', 
    borderRadius: 6, 
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontWeight: 500
  },
  cancelBtn: { 
    background: '#f44336', 
    color: 'white', 
    border: 'none', 
    padding: '12px 24px', 
    borderRadius: 6, 
    cursor: 'pointer',
    fontWeight: 500
  },
  refreshBtn: {
    background: '#2196f3',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: 6,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginLeft: 8
  }
};

export default Notification;