import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiMail, 
  FiPhone, 
  FiMapPin, 
  FiCalendar,
  FiEdit2,
  FiSave,
  FiX,
  FiShoppingBag,
  FiLock,
  FiLogOut,
  FiStar,
  FiClock,
  FiTruck,
  FiPackage,
  FiCheckCircle,
  FiCircle,
  FiMapPin as FiMapPinIcon,
  FiPhoneCall,
  FiInfo,
  FiShoppingBag as FiShoppingBagIcon,
  FiRefreshCw
} from 'react-icons/fi';
import './profile.css';
import axiosInstance, { isAuthenticated, logout as authLogout, getUser, setUser } from "../api/axiosinstance";

const ProfilePage = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [apiLoading, setApiLoading] = useState(true);
  
  // Orders state
  const [orders, setOrders] = useState([]);
  const [orderStats, setOrderStats] = useState({
    total: 0,
    delivered: 0,
    shipped: 0,
    processing: 0,
    cancelled: 0
  });

  // User data state - REMOVED joined
  const [userData, setUserData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    avatar: '',
    orders: 0
  });

  // Edit form state
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: ''
  });

  // Check authentication on mount
  useEffect(() => {
    const auth = isAuthenticated();
    setAuthenticated(auth);
    
    if (auth) {
      const storedUser = getUser();
      if (storedUser) {
        updateUserData(storedUser);
      }
      
      fetchUserProfile();
      fetchUserOrders();
    } else {
      setApiLoading(false);
    }
  }, []);

  // Update user data helper
  const updateUserData = useCallback((user) => {
    const firstName = user.firstName || user.name?.split(' ')[0] || '';
    const lastName = user.lastName || user.name?.split(' ')[1] || '';
    
    const newUserData = {
      firstName,
      lastName,
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || '',
      avatar: firstName && lastName ? `${firstName.charAt(0)}${lastName.charAt(0)}` : 'U',
      orders: user.orders || 0
    };

    setUserData(newUserData);
    localStorage.setItem('user', JSON.stringify(newUserData));

    setEditForm({
      firstName,
      lastName,
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || ''
    });
  }, []);

  // Fetch user profile
  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axiosInstance.get('/user/me');
      
      if (response.data) {
        const userData = response.data.user || response.data.data || response.data;
        updateUserData(userData);
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
    } finally {
      setApiLoading(false);
    }
  };

  // Fetch orders from API and localStorage
  const fetchUserOrders = async () => {
    setOrdersLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setOrdersLoading(false);
        return;
      }

      let apiOrders = [];
      try {
        const response = await axiosInstance.get('/order');
        if (response.data) {
          if (Array.isArray(response.data)) {
            apiOrders = response.data;
          } else if (response.data.orders) {
            apiOrders = response.data.orders;
          }
        }
      } catch (apiErr) {
        console.log('API orders fetch failed, checking localStorage');
      }

      let localOrders = [];
      const savedOrders = localStorage.getItem('user_orders');
      if (savedOrders) {
        try {
          localOrders = JSON.parse(savedOrders);
        } catch (e) {
          console.error('Error parsing local orders:', e);
        }
      }

      const allOrders = [...apiOrders, ...localOrders];
      const uniqueOrders = allOrders.filter((order, index, self) => 
        index === self.findIndex(o => o._id === order._id || o.id === order.id)
      );

      if (uniqueOrders.length > 0) {
        const formattedOrders = await Promise.all(
          uniqueOrders.map(order => formatOrderData(order))
        );
        setOrders(formattedOrders);
        calculateOrderStats(formattedOrders);
      } else {
        setOrders([]);
        setOrderStats({ total: 0, delivered: 0, shipped: 0, processing: 0, cancelled: 0 });
      }
      
    } catch (err) {
      console.error('Error fetching orders:', err);
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Fetch product details by ID
  const fetchProductDetails = async (productId) => {
    try {
      const response = await axiosInstance.get(`/product/${productId}`);
      return response.data.product || response.data.data || response.data;
    } catch (error) {
      console.error(`Error fetching product ${productId}:`, error);
      return null;
    }
  };

  // Fetch all product details for an order
  const fetchOrderProducts = async (order) => {
    let products = [];
    
    if (order.items && Array.isArray(order.items)) {
      // Fetch product details for each item
      const productPromises = order.items.map(async (item) => {
        const productId = item.productId || item.id || item._id;
        if (productId) {
          const productDetails = await fetchProductDetails(productId);
          return {
            ...item,
            name: productDetails?.name || item.name || 'Product',
            image: productDetails?.thumbnailUrl || productDetails?.image || item.image,
            category: productDetails?.category || item.category
          };
        }
        return item;
      });
      
      products = await Promise.all(productPromises);
    } else if (order.products && Array.isArray(order.products)) {
      products = order.products;
    } else if (order.productId) {
      const productDetails = await fetchProductDetails(order.productId);
      products = [{
        name: productDetails?.name || order.productName || 'Product',
        quantity: order.quantity || 1,
        price: order.price || 0,
        image: productDetails?.thumbnailUrl || productDetails?.image,
        category: productDetails?.category
      }];
    }

    return products;
  };

  // Format order data
  const formatOrderData = async (order) => {
    // Fetch product details dynamically
    const products = await fetchOrderProducts(order);
    const productCount = products.length;
    const productNames = products.map(p => p.name || p.productName || 'Product').filter(Boolean);

    return {
      id: order._id || order.id || order.orderId || `ORD-${Date.now()}`,
      date: formatDate(order.createdAt || order.date || order.orderDate),
      total: formatCurrency(order.total || order.amount || 0),
      status: order.status || 'Processing',
      items: productCount,
      productNames: productNames,
      products: products,
      tracking: {
        number: order.trackingNumber || `TRK${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
        carrier: order.carrier || 'Blue Dart',
        estimated: order.estimatedDelivery || formatEstimatedDelivery(),
        currentLocation: getCurrentLocation(order.status),
        steps: generateTrackingSteps(order)
      },
      shippingAddress: order.shippingAddress || order.address || '',
      subtotal: formatCurrency(order.subtotal || order.total || 0)
    };
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return new Date().toLocaleDateString('en-IN');
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return '₹0';
    return `₹${Number(amount).toLocaleString('en-IN')}`;
  };

  // Get current location
  const getCurrentLocation = (status) => {
    const locations = {
      'Processing': 'Order Processing Center',
      'Shipped': 'Regional Hub',
      'Out for Delivery': 'Local Delivery Center',
      'Delivered': 'Delivered'
    };
    return locations[status] || 'Processing Center';
  };

  // Format estimated delivery
  const formatEstimatedDelivery = () => {
    const date = new Date();
    date.setDate(date.getDate() + 5);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  // Generate tracking steps
  const generateTrackingSteps = (order) => {
    const status = order.status || 'Processing';
    return [
      { status: 'Order Placed', date: order.createdAt || order.date, completed: true },
      { status: 'Confirmed', date: order.confirmedAt, completed: status !== 'Processing' },
      { status: 'Shipped', date: order.shippedAt, completed: ['Shipped', 'Delivered'].includes(status) },
      { status: 'Out for Delivery', date: order.outForDeliveryAt, completed: status === 'Delivered' },
      { status: 'Delivered', date: order.deliveredAt, completed: status === 'Delivered' }
    ].map(step => ({
      ...step,
      date: step.date ? formatDate(step.date) : (step.completed ? 'Completed' : 'Pending')
    }));
  };

  // Calculate stats
  const calculateOrderStats = (ordersList) => {
    const stats = {
      total: ordersList.length,
      delivered: ordersList.filter(o => o.status === 'Delivered').length,
      shipped: ordersList.filter(o => o.status === 'Shipped').length,
      processing: ordersList.filter(o => o.status === 'Processing').length,
      cancelled: ordersList.filter(o => o.status === 'Cancelled').length
    };
    setOrderStats(stats);
  };

  // Handle track click
  const handleTrackClick = (order) => {
    setSelectedOrder(order);
    setShowTracking(true);
  };

  const handleCloseTracking = () => {
    setShowTracking(false);
    setSelectedOrder(null);
  };

  // Profile update
  const handleSave = async () => {
    setLoading(true);
    setError('');
    
    try {
      if (!editForm.firstName?.trim() || !editForm.lastName?.trim()) {
        setError('Name is required');
        setLoading(false);
        return;
      }

      if (!editForm.email?.trim()) {
        setError('Email is required');
        setLoading(false);
        return;
      }

      const apiData = {
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim(),
        email: editForm.email.trim().toLowerCase(),
        phone: editForm.phone?.trim() || '',
        address: editForm.address?.trim() || ''
      };

      try {
        await axiosInstance.put('/user/profile', apiData);
      } catch (err) {
        console.log('API update failed, saving locally');
      }

      const updatedUser = {
        ...userData,
        firstName: apiData.firstName,
        lastName: apiData.lastName,
        email: apiData.email,
        phone: apiData.phone,
        address: apiData.address,
        avatar: `${apiData.firstName.charAt(0)}${apiData.lastName.charAt(0)}`
      };

      setUserData(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      setSuccessMessage('Profile updated!');
      setIsEditing(false);
      
    } catch (err) {
      setError('Update failed');
    } finally {
      setLoading(false);
      setTimeout(() => {
        setSuccessMessage('');
        setError('');
      }, 3000);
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const handleLogout = () => {
    authLogout();
  };

  const handleLogin = () => {
    window.location.href = '/login';
  };

  const handleCallSupport = () => {
    window.location.href = '/contact';
  };

  // Get full name
  const getFullName = () => {
    return `${userData.firstName} ${userData.lastName}`.trim() || 'User';
  };

  // Get initials
  const getInitials = () => {
    return userData.firstName && userData.lastName 
      ? `${userData.firstName.charAt(0)}${userData.lastName.charAt(0)}`
      : 'U';
  };

  // Quick actions
  const quickActions = [
    { icon: <FiShoppingBagIcon />, label: 'Total Orders', count: orderStats.total, color: '#F7C948' },
    { icon: <FiCheckCircle />, label: 'Delivered', count: orderStats.delivered, color: '#059669' },
    { icon: <FiTruck />, label: 'Shipped', count: orderStats.shipped, color: '#2563eb' },
    { icon: <FiClock />, label: 'Processing', count: orderStats.processing, color: '#9333ea' }
  ];

  // If not authenticated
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
        {/* Header */}
        <div className="ecom-header">
          <div className="ecom-welcome">
            <h1>Hello, {userData.firstName || 'User'}! 👋</h1>
            <p>Welcome back to your account</p>
          </div>
        </div>

        {/* Messages */}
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

        {/* Profile Card */}
        <div className="ecom-profile-card">
          <div className="ecom-profile-info">
            <div className="ecom-avatar-section">
              <div className="ecom-avatar">{getInitials()}</div>
              <div className="ecom-user-details">
                <h2>{getFullName()}</h2>
                <p><FiMail /> {userData.email || 'Not provided'}</p>
                <p><FiPhone /> {userData.phone || 'Not provided'}</p>
                {/* REMOVED joined member line */}
              </div>
            </div>
            
            {!isEditing ? (
              <div className="ecom-address-section">
                <div className="ecom-address-header">
                  <FiMapPin />
                  <span>Address</span>
                  <button onClick={() => setIsEditing(true)}>
                    <FiEdit2 />
                  </button>
                </div>
                <p>{userData.address || 'No address added'}</p>
              </div>
            ) : (
              <div className="ecom-edit-form">
                <h3 className="ecom-edit-title">Edit Profile</h3>
                
                {/* Name fields in row */}
                <div className="ecom-name-row">
                  <div className="ecom-form-group">
                    <label>First Name <span className="required">*</span></label>
                    <input
                      type="text"
                      name="firstName"
                      value={editForm.firstName}
                      onChange={handleInputChange}
                      placeholder="Enter first name"
                      disabled={loading}
                    />
                  </div>

                  <div className="ecom-form-group">
                    <label>Last Name <span className="required">*</span></label>
                    <input
                      type="text"
                      name="lastName"
                      value={editForm.lastName}
                      onChange={handleInputChange}
                      placeholder="Enter last name"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="ecom-form-group">
                  <label>Email <span className="required">*</span></label>
                  <input
                    type="email"
                    name="email"
                    value={editForm.email}
                    onChange={handleInputChange}
                    placeholder="Enter email"
                    disabled={loading}
                  />
                </div>

                <div className="ecom-form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={editForm.phone}
                    onChange={handleInputChange}
                    placeholder="Enter phone number"
                    disabled={loading}
                  />
                </div>

                <div className="ecom-form-group">
                  <label>Address</label>
                  <input
                    type="text"
                    name="address"
                    value={editForm.address}
                    onChange={handleInputChange}
                    placeholder="Enter address"
                    disabled={loading}
                  />
                </div>

                <div className="ecom-edit-actions">
                  <button 
                    className="ecom-save-btn" 
                    onClick={handleSave} 
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : <><FiSave /> Save Changes</>}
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

        {/* Quick Stats */}
        <div className="ecom-quick-actions">
          {quickActions.map((action, index) => (
            <div key={index} className="ecom-quick-card">
              <div className="ecom-quick-icon" style={{ background: `${action.color}15`, color: action.color }}>
                {action.icon}
              </div>
              <div>
                <span>{action.label}</span>
                <strong>{action.count}</strong>
              </div>
            </div>
          ))}
        </div>

        {/* Orders Section */}
        <div className="ecom-orders-section">
          <h3>My Orders</h3>
          
          {ordersLoading ? (
            <div className="ecom-loading">Loading orders...</div>
          ) : orders.length > 0 ? (
            <div className="ecom-orders-list">
              {orders.map(order => (
                <div key={order.id} className="ecom-order-item">
                  <div className="ecom-order-details">
                    <div>
                      <strong>{order.id}</strong>
                      <span className={`ecom-status ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </div>
                    <div>
                      <span><FiClock /> {order.date}</span>
                      <span>{order.items} {order.items === 1 ? 'item' : 'items'}</span>
                      <strong>{order.total}</strong>
                    </div>
                    {order.productNames && order.productNames.length > 0 && (
                      <div className="ecom-order-products">
                        <div className="ecom-product-list">
                          {order.products.slice(0, 3).map((product, idx) => (
                            <div key={idx} className="ecom-product-item">
                              {product.image && (
                                <img 
                                  src={product.image} 
                                  alt={product.name}
                                  className="ecom-product-image"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                  }}
                                />
                              )}
                              <span>{product.name}</span>
                            </div>
                          ))}
                          {order.products.length > 3 && (
                            <span className="ecom-more-products">
                              +{order.products.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <button onClick={() => handleTrackClick(order)}>
                    <FiTruck /> Track
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="ecom-no-orders">
              <FiShoppingBagIcon size={48} />
              <p>No orders yet</p>
              <button onClick={() => window.location.href = '/product'}>
                Start Shopping
              </button>
            </div>
          )}
        </div>

        {/* Logout */}
        <button className="ecom-logout-btn" onClick={handleLogout}>
          <FiLogOut /> Logout
        </button>
      </div>

      {/* Tracking Sidebar */}
      {showTracking && selectedOrder && (
        <>
          <div className="ecom-tracking-sidebar open">
            <div className="ecom-tracking-header">
              <h3><FiTruck /> Track Order</h3>
              <button onClick={handleCloseTracking}><FiX /></button>
            </div>

            <div className="ecom-tracking-content">
              {trackingLoading && <div>Loading...</div>}

              <div className="ecom-tracking-order">
                <strong>{selectedOrder.id}</strong>
                <span className={`ecom-status ${selectedOrder.status.toLowerCase()}`}>
                  {selectedOrder.status}
                </span>
              </div>

              {selectedOrder.tracking?.number && (
                <div className="ecom-tracking-number">
                  <span>Tracking: {selectedOrder.tracking.number}</span>
                  <small>{selectedOrder.tracking.carrier}</small>
                </div>
              )}

              {selectedOrder.products && selectedOrder.products.length > 0 && (
                <div className="ecom-tracking-products">
                  <h4>Products</h4>
                  <div className="ecom-tracking-product-list">
                    {selectedOrder.products.map((product, i) => (
                      <div key={i} className="ecom-tracking-product-item">
                        {product.image && (
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="ecom-tracking-product-image"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        )}
                        <div className="ecom-tracking-product-details">
                          <strong>{product.name}</strong>
                          <span>Qty: {product.quantity} × ₹{product.price}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="ecom-tracking-timeline">
                <h4>Tracking History</h4>
                {selectedOrder.tracking?.steps?.map((step, i) => (
                  <div key={i} className={`ecom-timeline-step ${step.completed ? 'completed' : ''}`}>
                    <div className="ecom-timeline-icon">
                      {step.completed ? <FiCheckCircle /> : <FiCircle />}
                    </div>
                    <div>
                      <strong>{step.status}</strong>
                      <small>{step.date}</small>
                    </div>
                  </div>
                ))}
              </div>

              {selectedOrder.shippingAddress && (
                <div className="ecom-shipping-address">
                  <h4><FiMapPin /> Shipping Address</h4>
                  <p>{selectedOrder.shippingAddress}</p>
                </div>
              )}

              <button className="ecom-support-btn" onClick={handleCallSupport}>
                <FiPhoneCall /> Contact Support
              </button>
            </div>
          </div>
          <div className="ecom-overlay" onClick={handleCloseTracking}></div>
        </>
      )}
    </div>
  );
};

export default ProfilePage;