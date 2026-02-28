import React, { useState, useEffect } from 'react';
import { 
  FiUser, 
  FiMail, 
  FiPhone, 
  FiMapPin, 
  FiCalendar,
  FiEdit2,
  FiSave,
  FiX,
  FiShoppingBag,
  FiChevronRight,
  FiChevronLeft,
  FiLock,
  FiBell,
  FiHome,
  FiLogOut,
  FiStar,
  FiClock,
  FiCreditCard,
  FiGift,
  FiHeart,
  FiTruck,
  FiRefreshCw,
  FiPackage,
  FiCheckCircle,
  FiCircle,
  FiMapPin as FiMapPinIcon,
  FiPhoneCall,
  FiMessageSquare,
  FiInfo,
  FiDollarSign,
  FiShoppingCart,
  FiTrendingUp,
  FiAward
} from 'react-icons/fi';
import './profile.css';
import axiosInstance, { isAuthenticated, logout as authLogout, getUser, setUser } from "../api/axiosinstance"; // Import your axios instance

const ProfilePage = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [apiLoading, setApiLoading] = useState(true);

  // Check if user is logged in on component mount
  useEffect(() => {
    const auth = isAuthenticated();
    setAuthenticated(auth);
    
    if (auth) {
      // Try to get user from localStorage first
      const storedUser = getUser();
      if (storedUser) {
        updateUserData(storedUser);
        setApiLoading(false);
      }
      
      // Then fetch fresh data from API
      fetchUserProfile();
    } else {
      setError('Please login to access your profile');
      setApiLoading(false);
    }
  }, []);

  // Update user data helper function
  const updateUserData = (user) => {
    const firstName = user.firstName || user.name?.split(' ')[0] || 'Rajesh';
    const lastName = user.lastName || user.name?.split(' ')[1] || 'Kumar';
    
    setUserData({
      firstName: firstName,
      lastName: lastName,
      email: user.email || 'rajesh.k@example.com',
      phone: user.phone || '+91 98765 43210',
      joined: user.joined || 'Jan 2023',
      address: user.address || 'B-42, Green Park, New Delhi - 110016',
      avatar: `${firstName.charAt(0)}${lastName.charAt(0)}`,
      orders: user.orders || 24,
      wishlist: user.wishlist || 12,
      reviews: user.reviews || 8,
      coins: user.coins || 450
    });

    // Update edit form
    setEditForm({
      firstName: firstName,
      lastName: lastName,
      email: user.email || 'rajesh.k@example.com',
      phone: user.phone || '+91 98765 43210',
      address: user.address || 'B-42, Green Park, New Delhi - 110016'
    });
  };

  // Fetch user profile from API
  const fetchUserProfile = async () => {
    setApiLoading(true);
    try {
      // Try different possible endpoints
      const endpoints = [
        '/user/profile',
        '/user/me',
        '/profile',
        '/user'
      ];

      let userData = null;
      
      for (const endpoint of endpoints) {
        try {
          console.log(`Trying to fetch from: ${endpoint}`);
          const response = await axiosInstance.get(endpoint);
          
          if (response.data) {
            // Handle different response structures
            if (response.data.success && response.data.user) {
              userData = response.data.user;
            } else if (response.data.data) {
              userData = response.data.data;
            } else if (response.data.user) {
              userData = response.data.user;
            } else {
              userData = response.data;
            }
            
            if (userData) {
              console.log('User data fetched successfully:', userData);
              updateUserData(userData);
              setUser(userData); // Save to localStorage
              break;
            }
          }
        } catch (err) {
          console.log(`Endpoint ${endpoint} failed:`, err.message);
          // Continue to next endpoint
        }
      }
      
      if (!userData) {
        console.log('Using default user data');
      }
      
    } catch (err) {
      console.error('Error fetching profile:', err);
      // Keep using existing data
    } finally {
      setApiLoading(false);
    }
  };

  // User data with first name and last name
  const [userData, setUserData] = useState({
    firstName: 'Rajesh',
    lastName: 'Kumar',
    email: 'rajesh.k@example.com',
    phone: '+91 98765 43210',
    joined: 'Jan 2023',
    address: 'B-42, Green Park, New Delhi - 110016',
    avatar: 'RK',
    orders: 24,
    wishlist: 12,
    reviews: 8,
    coins: 450
  });

  // Get full name for display
  const getFullName = () => {
    return `${userData.firstName} ${userData.lastName}`;
  };

  // Get initials for avatar
  const getInitials = () => {
    return `${userData.firstName.charAt(0)}${userData.lastName.charAt(0)}`;
  };

  // Recent orders with tracking data (static)
  const recentOrders = [
    { 
      id: '#ORD-001', 
      date: '20 Mar 2024', 
      total: '₹2,499', 
      status: 'Delivered',
      items: 3,
      image: '🛍️',
      tracking: {
        number: 'TRK123456789',
        carrier: 'Blue Dart',
        estimated: '22 Mar 2024',
        delivered: '20 Mar 2024',
        currentLocation: 'New Delhi Hub',
        steps: [
          { status: 'Order Placed', date: '18 Mar 2024, 10:30 AM', completed: true },
          { status: 'Order Confirmed', date: '18 Mar 2024, 11:45 AM', completed: true },
          { status: 'Shipped', date: '19 Mar 2024, 09:15 AM', completed: true },
          { status: 'Out for Delivery', date: '20 Mar 2024, 08:30 AM', completed: true },
          { status: 'Delivered', date: '20 Mar 2024, 02:15 PM', completed: true }
        ],
        to: userData.address
      }
    },
    { 
      id: '#ORD-002', 
      date: '15 Mar 2024', 
      total: '₹1,899', 
      status: 'Shipped',
      items: 2,
      image: '🛒',
      tracking: {
        number: 'TRK987654321',
        carrier: 'Delhivery',
        estimated: '18 Mar 2024',
        currentLocation: 'Gurugram Sorting Center',
        steps: [
          { status: 'Order Placed', date: '14 Mar 2024, 02:30 PM', completed: true },
          { status: 'Order Confirmed', date: '14 Mar 2024, 03:45 PM', completed: true },
          { status: 'Shipped', date: '15 Mar 2024, 10:15 AM', completed: true },
          { status: 'Out for Delivery', date: 'Pending', completed: false },
          { status: 'Delivered', date: 'Pending', completed: false }
        ],
        to: userData.address
      }
    },
    { 
      id: '#ORD-003', 
      date: '10 Mar 2024', 
      total: '₹3,299', 
      status: 'Processing',
      items: 4,
      image: '📦',
      tracking: {
        number: 'TRK456789123',
        carrier: 'Ecom Express',
        estimated: '14 Mar 2024',
        currentLocation: 'Mumbai Warehouse',
        steps: [
          { status: 'Order Placed', date: '10 Mar 2024, 09:30 AM', completed: true },
          { status: 'Order Confirmed', date: '10 Mar 2024, 11:45 AM', completed: true },
          { status: 'Shipped', date: 'Pending', completed: false },
          { status: 'Out for Delivery', date: 'Pending', completed: false },
          { status: 'Delivered', date: 'Pending', completed: false }
        ],
        to: userData.address
      }
    }
  ];

  // Quick actions
  const quickActions = [
    { icon: <FiShoppingBag />, label: 'My Orders', count: userData.orders, color: '#F7C948' },
    { icon: <FiStar />, label: 'Reviews', count: userData.reviews, color: '#059669' },
  ];

  // Saved cards
  const savedCards = [
    { type: 'Paytm', last4: '4242', expiry: '12/25', color: '#0A1B40' },
    { type: 'Phone Pe', last4: '8888', expiry: '08/24', color: '#F7C948' },
    { type: 'Google Pay', last4: '5678', expiry: '03/26', color: '#059669' },
    
  ];

  // Recent searches
  const recentSearches = [
    'A2 Ghee', 'Cold Pressed Oil', 'Organic Honey', 'Almonds', 'Dry Fruits', 'Spices'
  ];

  // Edit form with first name and last name
  const [editForm, setEditForm] = useState({
    firstName: userData.firstName,
    lastName: userData.lastName,
    email: userData.email,
    phone: userData.phone,
    address: userData.address
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm({ ...editForm, [name]: value });
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');
    setSuccessMessage('');
    
    try {
      // Validate required fields
      if (!editForm.firstName?.trim() || !editForm.lastName?.trim()) {
        setError('First name and last name are required');
        setLoading(false);
        return;
      }

      if (!editForm.email?.trim()) {
        setError('Email is required');
        setLoading(false);
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(editForm.email)) {
        setError('Please enter a valid email address');
        setLoading(false);
        return;
      }

      // Prepare data for API
      const apiData = {
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim(),
        email: editForm.email.trim().toLowerCase(),
        phone: editForm.phone?.trim() || '',
        address: editForm.address?.trim() || ''
      };

      console.log('Sending data to API:', apiData);
      
      // Try different possible endpoints for updating profile
      const endpoints = [
        { url: '/user/edit', method: 'post' },
        { url: '/user/update', method: 'put' },
        { url: '/user/profile', method: 'put' },
        { url: '/user', method: 'put' },
        { url: '/profile/update', method: 'post' },
        { url: '/user/me', method: 'patch' }
      ];

      let success = false;
      let responseData = null;

      for (const endpoint of endpoints) {
        try {
          console.log(`Trying ${endpoint.method.toUpperCase()} ${endpoint.url}`);
          
          let response;
          if (endpoint.method === 'post') {
            response = await axiosInstance.post(endpoint.url, apiData);
          } else if (endpoint.method === 'put') {
            response = await axiosInstance.put(endpoint.url, apiData);
          } else {
            response = await axiosInstance.patch(endpoint.url, apiData);
          }

          if (response.status === 200 || response.status === 201) {
            responseData = response.data;
            success = true;
            console.log(`Success with ${endpoint.url}:`, responseData);
            break;
          }
        } catch (err) {
          console.log(`Endpoint ${endpoint.url} failed:`, err.message);
          // Continue to next endpoint
        }
      }

      if (success) {
        // Extract updated user data from response
        let updatedUser = null;
        
        if (responseData) {
          if (responseData.user) {
            updatedUser = responseData.user;
          } else if (responseData.data) {
            updatedUser = responseData.data;
          } else {
            updatedUser = responseData;
          }
        }

        // Update user data
        const newUserData = {
          firstName: updatedUser?.firstName || editForm.firstName,
          lastName: updatedUser?.lastName || editForm.lastName,
          email: updatedUser?.email || editForm.email,
          phone: updatedUser?.phone || editForm.phone,
          address: updatedUser?.address || editForm.address,
          avatar: `${(updatedUser?.firstName || editForm.firstName).charAt(0)}${(updatedUser?.lastName || editForm.lastName).charAt(0)}`,
          joined: userData.joined,
          orders: userData.orders,
          wishlist: userData.wishlist,
          reviews: userData.reviews,
          coins: userData.coins
        };

        setUserData(newUserData);
        setUser(newUserData); // Save to localStorage
        setSuccessMessage('Profile updated successfully!');
        setIsEditing(false);
      } else {
        // If all endpoints fail, still update UI for demo purposes
        setUserData({
          ...userData,
          firstName: editForm.firstName,
          lastName: editForm.lastName,
          email: editForm.email,
          phone: editForm.phone,
          address: editForm.address,
          avatar: `${editForm.firstName.charAt(0)}${editForm.lastName.charAt(0)}`
        });
        setSuccessMessage('Profile updated (Demo Mode)');
        setIsEditing(false);
      }
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error in handleSave:', err);
      
      // Demo mode - update UI anyway
      setUserData({
        ...userData,
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        email: editForm.email,
        phone: editForm.phone,
        address: editForm.address,
        avatar: `${editForm.firstName.charAt(0)}${editForm.lastName.charAt(0)}`
      });
      setSuccessMessage('Profile updated (Demo Mode)');
      setIsEditing(false);
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditForm({
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      phone: userData.phone,
      address: userData.address
    });
    setIsEditing(false);
    setError('');
    setSuccessMessage('');
  };

  const handleTrackClick = (order) => {
    setSelectedOrder(order);
    setShowTracking(true);
  };

  const handleCloseTracking = () => {
    setShowTracking(false);
    setSelectedOrder(null);
  };

  const handleLogout = () => {
    authLogout();
  };

  const handleLogin = () => {
    window.location.href = '/login';
  };

  // If not authenticated, show login prompt
  if (!authenticated && !localStorage.getItem('token')) {
    return (
      <div className="ecom-profile">
        <div className="ecom-container">
          <div className="ecom-login-prompt">
            <FiLock size={48} />
            <h2>Please Login</h2>
            <p>You need to be logged in to view your profile.</p>
            <button className="ecom-login-btn" onClick={handleLogin}>
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ecom-profile">
      <div className="ecom-container">
        {/* Header with Welcome Message */}
        <div className="ecom-header">
          <div className="ecom-welcome">
            <h1 className="ecom-title">Hello, {userData.firstName}! 👋</h1>
            <p className="ecom-subtitle">Welcome back to your account</p>
          </div>
          <div className="ecom-header-actions">
            <div className="ecom-coins-badge">
              <FiGift /> {userData.coins} Coins
            </div>
          </div>
        </div>

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="ecom-success-message">
            <FiCheckCircle /> {successMessage}
          </div>
        )}
        
        {error && (
          <div className="ecom-error-message">
            <FiInfo /> {error}
          </div>
        )}

        {/* Loading Indicator */}
        {apiLoading && (
          <div className="ecom-loading-overlay">
            <div className="ecom-spinner"></div>
            <p>Loading profile...</p>
          </div>
        )}

        {/* Profile Card */}
        <div className="ecom-profile-card">
          <div className="ecom-profile-info">
            <div className="ecom-avatar-section">
              <div className="ecom-avatar">
                {getInitials()}
              </div>
              <div className="ecom-user-details">
                <h2>{getFullName()}</h2>
                <p className="ecom-user-email"><FiMail /> {userData.email}</p>
                <p className="ecom-user-phone"><FiPhone /> {userData.phone}</p>
                <p className="ecom-user-joined"><FiCalendar /> Member since {userData.joined}</p>
              </div>
            </div>
            
            {!isEditing ? (
              <div className="ecom-address-section">
                <div className="ecom-address-header">
                  <FiMapPin className="ecom-address-icon" />
                  <span>Default Address</span>
                  <button className="ecom-edit-icon" onClick={() => setIsEditing(true)}>
                    <FiEdit2 />
                  </button>
                </div>
                <p className="ecom-address-text">{userData.address}</p>
              </div>
            ) : (
              <div className="ecom-edit-form">
                <h3 className="ecom-edit-title">Edit Profile</h3>
                
                <div className="ecom-form-group">
                  <label htmlFor="firstName">First Name <span className="required">*</span></label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    placeholder="Enter your first name"
                    value={editForm.firstName}
                    onChange={handleInputChange}
                    disabled={loading}
                    className={error ? 'error' : ''}
                  />
                </div>

                <div className="ecom-form-group">
                  <label htmlFor="lastName">Last Name <span className="required">*</span></label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    placeholder="Enter your last name"
                    value={editForm.lastName}
                    onChange={handleInputChange}
                    disabled={loading}
                    className={error ? 'error' : ''}
                  />
                </div>

                <div className="ecom-form-group">
                  <label htmlFor="email">Email Address <span className="required">*</span></label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Enter your email"
                    value={editForm.email}
                    onChange={handleInputChange}
                    disabled={loading}
                    className={error ? 'error' : ''}
                  />
                </div>

                <div className="ecom-form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={editForm.phone}
                    onChange={handleInputChange}
                    disabled={loading}
                    className={error ? 'error' : ''}
                  />
                </div>

                <div className="ecom-form-group">
                  <label htmlFor="address">Address</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    placeholder="Enter your address"
                    value={editForm.address}
                    onChange={handleInputChange}
                    disabled={loading}
                    className={error ? 'error' : ''}
                  />
                </div>

                <div className="ecom-edit-actions">
                  <button 
                    className="ecom-save-btn" 
                    onClick={handleSave}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-small"></span>
                        Saving...
                      </>
                    ) : (
                      <><FiSave /> Save Changes</>
                    )}
                  </button>
                  <button 
                    className="ecom-cancel-btn" 
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    <FiX /> Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="ecom-quick-actions">
          {quickActions.map((action, index) => (
            <div key={index} className="ecom-quick-card">
              <div className="ecom-quick-icon" style={{ background: `${action.color}15`, color: action.color }}>
                {action.icon}
              </div>
              <div className="ecom-quick-content">
                <span className="ecom-quick-label">{action.label}</span>
                <span className="ecom-quick-count">{action.count}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="ecom-main-grid">
          {/* Left Column - Orders */}
          <div className="ecom-left-col">
            <div className="ecom-section-header">
              <h3>Recent Orders</h3>
              <button className="ecom-view-all">
                View All <FiChevronRight />
              </button>
            </div>
            
            <div className="ecom-orders-list">
              {recentOrders.map(order => (
                <div key={order.id} className="ecom-order-item">
                  <div className="ecom-order-image">
                    {order.image}
                  </div>
                  <div className="ecom-order-details">
                    <div className="ecom-order-header">
                      <span className="ecom-order-id">{order.id}</span>
                      <span className={`ecom-order-status ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="ecom-order-meta">
                      <span className="ecom-order-date">
                        <FiClock /> {order.date}
                      </span>
                      <span className="ecom-order-items">
                        {order.items} items
                      </span>
                      <span className="ecom-order-total">
                        {order.total}
                      </span>
                    </div>
                  </div>
                  <button 
                    className="ecom-track-btn"
                    onClick={() => handleTrackClick(order)}
                  >
                    <FiTruck /> Track
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column - Account Info */}
          <div className="ecom-right-col">
            {/* Saved Cards */}
            <div className="ecom-card">
              <div className="ecom-card-header">
                <FiCreditCard />
                <span>Saved Cards</span>
                <button className="ecom-add-btn">+ Add</button>
              </div>
              <div className="ecom-cards-list">
                {savedCards.map((card, index) => (
                  <div key={index} className="ecom-card-item">
                    <span className="ecom-card-type" style={{ color: card.color }}>{card.type}</span>
                    <span className="ecom-card-number">•••• {card.last4}</span>
                    <span className="ecom-card-expiry">{card.expiry}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Searches */}
            <div className="ecom-card">
              <div className="ecom-card-header">
                <FiRefreshCw />
                <span>Recent Searches</span>
              </div>
              <div className="ecom-searches-list">
                {recentSearches.map((search, index) => (
                  <span key={index} className="ecom-search-tag">
                    {search}
                  </span>
                ))}
              </div>
            </div>

            {/* Logout */}
            <button className="ecom-logout-btn" onClick={handleLogout}>
              <FiLogOut /> Logout
            </button>
          </div>
        </div>
      </div>

      {/* Tracking Sidebar */}
      <div className={`ecom-tracking-sidebar ${showTracking ? 'open' : ''}`}>
        <div className="ecom-tracking-header">
          <div className="ecom-tracking-title">
            <FiTruck className="ecom-tracking-icon" />
            <h3>Track Order</h3>
          </div>
          <button className="ecom-tracking-close" onClick={handleCloseTracking}>
            <FiX />
          </button>
        </div>

        {selectedOrder && (
          <div className="ecom-tracking-content">
            {/* Order Info */}
            <div className="ecom-tracking-order-info">
              <div className="ecom-tracking-order-id">
                <FiPackage />
                <span>{selectedOrder.id}</span>
              </div>
              <div className="ecom-tracking-status">
                <span className={`ecom-order-status ${selectedOrder.status.toLowerCase()}`}>
                  {selectedOrder.status}
                </span>
              </div>
            </div>

            {/* Tracking Number */}
            <div className="ecom-tracking-number">
              <span className="ecom-tracking-label">Tracking Number</span>
              <div className="ecom-tracking-value">
                <strong>{selectedOrder.tracking.number}</strong>
                <span className="ecom-tracking-carrier">{selectedOrder.tracking.carrier}</span>
              </div>
            </div>

            {/* Delivery Info */}
            <div className="ecom-delivery-info">
              <div className="ecom-delivery-item">
                <FiCalendar />
                <div>
                  <span>Estimated Delivery</span>
                  <strong>{selectedOrder.tracking.estimated}</strong>
                </div>
              </div>
              {selectedOrder.tracking.delivered && (
                <div className="ecom-delivery-item">
                  <FiCheckCircle />
                  <div>
                    <span>Delivered on</span>
                    <strong>{selectedOrder.tracking.delivered}</strong>
                  </div>
                </div>
              )}
              <div className="ecom-delivery-item">
                <FiMapPinIcon />
                <div>
                  <span>Current Location</span>
                  <strong>{selectedOrder.tracking.currentLocation}</strong>
                </div>
              </div>
            </div>

            {/* Tracking Timeline */}
            <div className="ecom-tracking-timeline">
              <h4>Tracking History</h4>
              <div className="ecom-timeline-steps">
                {selectedOrder.tracking.steps.map((step, index) => (
                  <div key={index} className={`ecom-timeline-step ${step.completed ? 'completed' : ''}`}>
                    <div className="ecom-timeline-icon">
                      {step.completed ? <FiCheckCircle /> : <FiCircle />}
                    </div>
                    <div className="ecom-timeline-content">
                      <div className="ecom-timeline-status">
                        <span className="ecom-step-status">{step.status}</span>
                        <span className="ecom-step-date">{step.date}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="ecom-shipping-address">
              <h4>
                <FiMapPin /> Shipping Address
              </h4>
              <p>{selectedOrder.tracking.to}</p>
            </div>

            {/* Support Actions */}
            <div className="ecom-support-actions">
              <button className="ecom-support-btn">
                <FiPhoneCall /> Call Support
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Overlay */}
      {showTracking && (
        <div className="ecom-overlay" onClick={handleCloseTracking}></div>
      )}
    </div>
  );
};

export default ProfilePage;