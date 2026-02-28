// OrderManagement.jsx - Complete with API Integration
import React, { useState, useEffect } from 'react';
import './Order.css';
import axios from '../api/axiosinstance'; // Axios instance with baseURL + token

const OrderManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    completedOrders: 0
  });

  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [trackingOrderId, setTrackingOrderId] = useState(null);
  const [trackData, setTrackData] = useState(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'CREATED', label: 'Created' },
    { value: 'CONFIRMED', label: 'Confirmed' },
    { value: 'SHIPPED', label: 'Shipped' },
    { value: 'DELIVERED', label: 'Delivered' },
    { value: 'CANCELLED', label: 'Cancelled' },
  ];
  const rowsOptions = [5, 10, 25, 50];

  // Get current month in YYYY-MM format
  const getCurrentMonth = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const getStatusLabel = (status) => {
    if (!status) return 'Unknown';
    return status.charAt(0) + status.slice(1).toLowerCase();
  };

  // Fetch orders + overview from API
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);

        const [ordersRes, overviewRes] = await Promise.all([
          axios.get('/order/all'),
          axios.get('/order/orders-overview'),
        ]);

        const rawOrders = Array.isArray(ordersRes.data?.data)
          ? ordersRes.data.data
          : [];

        const mappedOrders = rawOrders.map((order) => ({
          id: order.orderId,
          buyerName: order.buyerName || 'N/A',
          buyerEmail: order.email || 'N/A',
          amount: order.orderAmount || 0,
          orderStatus: order.orderStatus || 'CREATED',
          paymentStatus: order.paymentStatus || 'PENDING',
          createdAt: order.date,
        }));

        setOrders(mappedOrders);

        const overview = overviewRes.data?.data || {};
        setStats((prev) => ({
          ...prev,
          totalOrders: overview.totalOrders ?? mappedOrders.length,
          totalRevenue: overview.totalRevenue ?? 0,
        }));

        if (mappedOrders.length === 0) {
          setError('No orders found.');
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
        
        if (err.response) {
          if (err.response.status === 401) {
            setError('Authentication failed. Please log in again.');
          } else if (err.response.status === 403) {
            setError('');
          } else {
            setError(`API Error: ${err.response.status} - ${err.response.statusText}`);
          }
        } else if (err.request) {
          setError('Network error. Please check your connection.');
        } else {
          setError('Failed to load orders.');
        }
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []); // Empty dependency array means fetch once on mount

  // Update order status
  const handleStatusChange = async (id, newStatus) => {
    try {
      setUpdatingOrderId(id);
      await axios.patch(`/order/${id}/status`, { status: newStatus });
      setOrders((prev) =>
        prev.map((order) =>
          order.id === id ? { ...order, orderStatus: newStatus } : order
        )
      );
    } catch (err) {
      console.error('Error updating order status:', err);
      setError('Failed to update order status.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Update payment status
  const handlePaymentStatus = async (id) => {
    try {
      setUpdatingOrderId(id);
      await axios.patch(`/order/${id}/payment-status`, {
        paymentStatus: 'PAID',
      });
      setOrders((prev) =>
        prev.map((order) =>
          order.id === id ? { ...order, paymentStatus: 'PAID' } : order
        )
      );
    } catch (err) {
      console.error('Error updating payment status:', err);
      setError('Failed to update payment status.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Track order
  const handleTrackOrder = async (id) => {
    try {
      setTrackingOrderId(id);
      setTrackLoading(true);
      setTrackError('');
      setIsTrackModalOpen(true);

      const res = await axios.get(`/order/${id}/track`);
      setTrackData(res.data?.data || res.data);
    } catch (err) {
      console.error('Error tracking order:', err);
      setTrackError('Failed to fetch tracking details.');
      setTrackData(null);
    } finally {
      setTrackLoading(false);
      setTrackingOrderId(null);
    }
  };

  // Filter orders based on search and status
  const filteredOrders = orders.filter(order => {
    const idStr = String(order.id || '').toLowerCase();
    const matchesSearch = 
      idStr.includes(searchTerm.toLowerCase()) ||
      (order.buyerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.buyerEmail || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus =
      statusFilter === 'all' || order.orderStatus === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + rowsPerPage);

  // Handle page change
  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  // Loading state
  if (loading) {
    return (
      <div className="order-management">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="order-management">
      {/* Header with Stats */}
      <div className="order-header">
        <div className="title-section">
          <h1 className="order-title">ORDER MANAGEMENT</h1>
          {error && <span className="error-message">{error}</span>}
        </div>
        <div className="order-stats">
          <div className="stat-card">
            <span className="stat-label">Total Orders</span>
            <span className="stat-value">{stats.totalOrders || filteredOrders.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Revenue</span>
            <span className="stat-value">₹{stats.totalRevenue || '0'}</span>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="search-filter-bar">
        <div className="search-wrapper">
          <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            placeholder="Search by ID, Name or Email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="search-input"
          />
        </div>

        <div className="filter-wrapper">
          <select 
            value={statusFilter} 
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="status-filter"
          >
            {statusOptions.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="table-container">
        <table className="orders-table">
          <thead>
            <tr>
              <th>ORDER ID</th>
              <th>BUYER NAME</th>
              <th>BUYER EMAIL</th>
              <th>AMOUNT</th>
              <th>ORDER STATUS</th>
              <th>PAYMENT</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders.length === 0 ? (
              <tr>
                <td colSpan="5" className="no-data">
                  <div className="empty-state">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#F7C948" strokeWidth="1">
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="12" y1="8" x2="12" y2="12"/>
                      <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <h3>NO MATCHING ORDERS FOUND</h3>
                    <p>Try adjusting your search or filter to find what you're looking for.</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedOrders.map(order => (
                <tr key={order.id}>
                  <td className="order-id">{order.id}</td>
                  <td>{order.buyerName}</td>
                  <td>{order.buyerEmail}</td>
                  <td className="order-amount">
                    {formatCurrency(order.amount)}
                  </td>
                  <td>
                    <span className={`status-badge ${order.orderStatus?.toLowerCase()}`}>
                      {getStatusLabel(order.orderStatus)}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${order.paymentStatus?.toLowerCase()}`}>
                      {getStatusLabel(order.paymentStatus)}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      disabled={updatingOrderId === order.id}
                      className="status-select"
                    >
                      {statusOptions
                        .filter((s) => s.value !== 'all')
                        .map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                    </select>
                    <button
                      className="action-btn"
                      disabled={updatingOrderId === order.id || order.paymentStatus === 'PAID'}
                      onClick={() => handlePaymentStatus(order.id)}
                    >
                      Mark Paid
                    </button>
                    <button
                      className="action-btn secondary"
                      onClick={() => handleTrackOrder(order.id)}
                    >
                      Track
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination and Rows Per Page */}
      {filteredOrders.length > 0 && (
        <div className="table-footer">
          <div className="rows-selector">
            <span>ROWS:</span>
            <select 
              value={rowsPerPage} 
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rows-dropdown"
            >
              {rowsOptions.map(option => (
                <option key={option} value={option}>{option} ▼</option>
              ))}
            </select>
          </div>

          <div className="pagination-info">
            Showing {startIndex + 1} to {Math.min(startIndex + rowsPerPage, filteredOrders.length)} of {filteredOrders.length} orders
          </div>

          <div className="pagination-controls">
            <button 
              className="page-btn"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              ←
            </button>
            <span className="page-indicator">{currentPage} / {totalPages || 1}</span>
            <button 
              className="page-btn"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages || totalPages === 0}
            >
              →
            </button>
          </div>
        </div>
      )}
      {isTrackModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsTrackModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order Tracking #{trackingOrderId || trackData?.id}</h2>
              <button className="modal-close" onClick={() => setIsTrackModalOpen(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              {trackLoading && <p>Loading tracking details...</p>}
              {trackError && <p className="error-message">{trackError}</p>}
              {!trackLoading && !trackError && trackData && (
                <pre className="track-json">
                  {JSON.stringify(trackData, null, 2)}
                </pre>
              )}
              {!trackLoading && !trackError && !trackData && (
                <p>No tracking information available.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;