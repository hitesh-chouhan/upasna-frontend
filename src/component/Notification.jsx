import React, { useState, useEffect } from 'react';
import { 
  FaBell, 
  FaTag, 
  FaTruck, 
  FaGift, 
  FaStar,
  FaCheckCircle,
  FaTrash,
  FaFilter,
  FaTimes,
  FaSpinner
} from 'react-icons/fa';
import { HiOutlineShoppingBag } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import axiosInstance from './api/axiosinstance';
import '../assets/css/notification.css';

const Notification = () => {
  const navigate = useNavigate();
  
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [selectMode, setSelectMode] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);

  // Fetch notifications from API
  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get("/notification/user");

      if (response.data && Array.isArray(response.data.data)) {
        const mapped = response.data.data.map((item) => ({
          id: item.id,
          type: item.type || "order",
          title: item.title,
          message: item.message,
          time: formatTime(item.createdAt || new Date()),
          read: item.read ?? item.isRead ?? false,
          icon: getNotificationIcon(item.type || "order"),
        }));

        setNotifications(mapped);
        setError(null);
      } else {
        setNotifications([]);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
      setNotifications([]);
      setError("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get icon based on type
  const getNotificationIcon = (type) => {
    switch(type) {
      case 'order':
        return <HiOutlineShoppingBag className="notif-icon order-icon" />;
      case 'promo':
        return <FaTag className="notif-icon promo-icon" />;
      case 'delivery':
        return <FaTruck className="notif-icon delivery-icon" />;
      case 'offer':
        return <FaGift className="notif-icon offer-icon" />;
      case 'review':
        return <FaStar className="notif-icon review-icon" />;
      default:
        return <FaBell className="notif-icon default-icon" />;
    }
  };

  // Format time
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-IN', { 
      day: 'numeric', 
      month: 'short',
      year: 'numeric'
    });
  };

  // SEND MESSAGE API - POST /api/admin/send-message
  const sendAdminMessage = async (messageData) => {
    setSendingMessage(true);
    try {
      console.log('Sending admin message...');
      const response = await axiosInstance.post('/admin/send-message', messageData);

      console.log('Message sent:', response.data);
      
      if (response.status === 200 || response.status === 201) {
        alert('Message sent successfully!');
        
        // Create a new notification for the sent message
        const newNotification = {
          id: Date.now(),
          type: 'message',
          title: 'Message Sent',
          message: messageData.message || 'Admin message sent',
          time: 'Just now',
          read: false,
          icon: <FaBell className="notif-icon default-icon" />
        };
        
        setNotifications([newNotification, ...notifications]);
        return true;
      }
    } catch (err) {
      console.error('Error sending message:', err);
      
      if (err.response?.status === 404) {
        alert('Message API endpoint not found. Please check the URL.');
      } else if (err.response?.status === 401) {
        alert('Unauthorized. Admin login required.');
      } else {
        alert('Failed to send message. Please try again.');
      }
      return false;
    } finally {
      setSendingMessage(false);
    }
  };

  // Example function to send a test message (you can call this from a button)
  const sendTestMessage = async () => {
    const messageData = {
      recipient: 'all', // or specific user ID
      subject: 'Test Notification',
      message: 'This is a test notification from admin',
      type: 'info'
    };
    
    await sendAdminMessage(messageData);
  };

  // Filter notifications
  const getFilteredNotifications = () => {
    switch(filter) {
      case 'unread':
        return notifications.filter(n => !n.read);
      case 'offers':
        return notifications.filter(n => n.type === 'promo' || n.type === 'offer');
      case 'orders':
        return notifications.filter(n => n.type === 'order' || n.type === 'delivery');
      default:
        return notifications;
    }
  };

  // Mark as read
  const markAsRead = async (id) => {
    setNotifications(notifications.map(notif =>
      notif.id === id ? { ...notif, read: true } : notif
    ));

    try {
      await axiosInstance.patch(`/notification/${id}/read`, {});
      window.dispatchEvent(new CustomEvent("badgeUpdate"));
    } catch (err) {
      console.error("Mark as read API failed:", err);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    setNotifications(notifications.map(notif => ({ ...notif, read: true })));

    try {
      await axiosInstance.patch("/notification/read-all", {});
      window.dispatchEvent(new CustomEvent("badgeUpdate"));
    } catch (err) {
      console.error("Mark all as read API failed:", err);
    }
  };

  // Delete notification
  const deleteNotification = async (id) => {
    setNotifications(notifications.filter(notif => notif.id !== id));

    try {
      await axiosInstance.delete(`/notification/${id}`);
      window.dispatchEvent(new CustomEvent("badgeUpdate"));
    } catch (err) {
      console.log('Delete API failed:', err.message);
    }
  };

  // Delete selected
  const deleteSelected = async () => {
    const idsToDelete = selectedNotifications;
    setNotifications(notifications.filter(notif => !idsToDelete.includes(notif.id)));
    setSelectedNotifications([]);
    setSelectMode(false);

    try {
      await axiosInstance.post('/notification/delete-multiple', { ids: idsToDelete });
      window.dispatchEvent(new CustomEvent("badgeUpdate"));
    } catch (err) {
      console.log('Bulk delete API failed:', err.message);
    }
  };

  // Toggle selection
  const toggleSelect = (id) => {
    if (selectedNotifications.includes(id)) {
      setSelectedNotifications(selectedNotifications.filter(nId => nId !== id));
    } else {
      setSelectedNotifications([...selectedNotifications, id]);
    }
  };

  // Select all
  const selectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map(n => n.id));
    }
  };

  // Handle close
  const handleClose = () => {
    navigate(-1);
  };

  const filteredNotifications = getFilteredNotifications();
  const unreadCount = notifications.filter(n => !n.read).length;

  // Loading state
  if (loading) {
    return (
      <div className="notification-page">
        <button className="notif-close-btn" onClick={handleClose}>
          <FaTimes />
        </button>
        <div className="notif-loading">
          <FaSpinner className="spinner" />
          <p>Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="notification-page">
      {/* Close Button */}
      <button className="notif-close-btn" onClick={handleClose}>
        <FaTimes />
      </button>

      {/* Admin Test Button - Remove in production */}
      {import.meta.env.MODE === 'development' && (
        <button 
          className="admin-test-btn"
          onClick={sendTestMessage}
          disabled={sendingMessage}
        >
          {sendingMessage ? 'Sending...' : 'Test Admin Message'}
        </button>
      )}

      {/* Header */}
      <div className="notif-header">
        <div className="notif-header-left">
          <FaBell className="notif-header-icon" />
          <h1>Notifications</h1>
          {unreadCount > 0 && (
            <span className="notif-unread-badge">{unreadCount} new</span>
          )}
          {error && <span className="notif-error">{error}</span>}
        </div>
        
        <div className="notif-header-right">
          {!selectMode ? (
            <>
              <button 
                className="notif-filter-btn"
                onClick={() => setShowFilterMenu(!showFilterMenu)}
              >
                <FaFilter /> Filter
              </button>
              {unreadCount > 0 && (
                <button 
                  className="notif-mark-read-btn"
                  onClick={markAllAsRead}
                >
                  Mark all as read
                </button>
              )}
              <button 
                className="notif-select-btn"
                onClick={() => setSelectMode(true)}
              >
                Select
              </button>
            </>
          ) : (
            <>
              <button 
                className="notif-select-all-btn"
                onClick={selectAll}
              >
                {selectedNotifications.length === filteredNotifications.length ? 'Deselect All' : 'Select All'}
              </button>
              <button 
                className="notif-delete-selected-btn"
                onClick={deleteSelected}
                disabled={selectedNotifications.length === 0}
              >
                <FaTrash /> Delete ({selectedNotifications.length})
              </button>
              <button 
                className="notif-cancel-btn"
                onClick={() => {
                  setSelectMode(false);
                  setSelectedNotifications([]);
                }}
              >
                Cancel
              </button>
            </>
          )}
        </div>

        {/* Filter Dropdown */}
        {showFilterMenu && (
          <div className="notif-filter-dropdown">
            <div 
              className={`filter-option ${filter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setFilter('all');
                setShowFilterMenu(false);
              }}
            >
              All Notifications
            </div>
            <div 
              className={`filter-option ${filter === 'unread' ? 'active' : ''}`}
              onClick={() => {
                setFilter('unread');
                setShowFilterMenu(false);
              }}
            >
              Unread
            </div>
            <div 
              className={`filter-option ${filter === 'offers' ? 'active' : ''}`}
              onClick={() => {
                setFilter('offers');
                setShowFilterMenu(false);
              }}
            >
              Offers & Promos
            </div>
            <div 
              className={`filter-option ${filter === 'orders' ? 'active' : ''}`}
              onClick={() => {
                setFilter('orders');
                setShowFilterMenu(false);
              }}
            >
              Order Updates
            </div>
          </div>
        )}
      </div>

      {/* Notification List */}
      <div className="notif-list">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notification) => (
            <div 
              key={notification.id} 
              className={`notif-item ${!notification.read ? 'unread' : ''} ${
                selectMode && selectedNotifications.includes(notification.id) ? 'selected' : ''
              }`}
              onClick={() => {
                if (selectMode) {
                  toggleSelect(notification.id);
                } else {
                  markAsRead(notification.id);
                  // Navigate based on type
                  if (notification.type === 'order') {
                    navigate('/orders');
                  } else if (notification.type === 'promo') {
                    navigate('/offers');
                  }
                }
              }}
            >
              {selectMode && (
                <div className="notif-checkbox">
                  <input 
                    type="checkbox"
                    checked={selectedNotifications.includes(notification.id)}
                    onChange={() => toggleSelect(notification.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              )}
              
              <div className="notif-icon-wrapper">
                {notification.icon}
              </div>
              
              <div className="notif-content">
                <div className="notif-title-row">
                  <h3>{notification.title}</h3>
                  {!notification.read && <span className="notif-dot"></span>}
                </div>
                <p className="notif-message">{notification.message}</p>
                <div className="notif-footer">
                  <span className="notif-time">{notification.time}</span>
                  {!selectMode && (
                    <button 
                      className="notif-delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notification.id);
                      }}
                    >
                      <FaTrash />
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
            <p>You're all caught up! Check back later for updates.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notification;

