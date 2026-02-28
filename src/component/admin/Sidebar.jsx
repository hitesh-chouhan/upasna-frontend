// Updated Sidebar.jsx with fixed paths and new icons
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeItem, setActiveItem] = useState('Dashboard');
  const [isMobile, setIsMobile] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Update active item based on current URL
  useEffect(() => {
    const path = location.pathname.split('/').pop();
    if (path === 'dashboard' || path === 'admin') setActiveItem('Dashboard');
    else if (path === 'orders') setActiveItem('Orders');
    else if (path === 'products') setActiveItem('Products');
    else if (path === 'users') setActiveItem('Users');
    else if (path === 'settings') setActiveItem('Settings');
    else if (path === 'help') setActiveItem('Help');
    else if (path === 'hero') setActiveItem('Hero Section');
    else if (path === 'video') setActiveItem('Video Section');
  }, [location]);

  // Icons as SVG components
  const Icons = {
    Dashboard: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>,
    Orders: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>,
    Products: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
    Users: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    Settings: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
    Help: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    MLM: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    Menu: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    Close: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    ChevronLeft: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
    ChevronRight: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>,
    Profile: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    Logout: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" x2="9"/></svg>,
    // New icons for Hero and Video sections
    AutoAwesome: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><circle cx="12" cy="12" r="2"/></svg>,
    OndemandVideo: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 8l-4-4-4 4"/><path d="M2 14h12v2H2z"/><path d="M2 18h12v2H2z"/><path d="M2 10h8v2H2z"/><path d="M18 14v6"/><circle cx="18" cy="10" r="2"/></svg>
  };

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: 'Dashboard', path: '/admin/dashboard' },
    { id: 'orders', name: 'Orders', icon: 'Orders', path: '/admin/orders' },
    { id: 'products', name: 'Products', icon: 'Products', path: '/admin/products' },
    { id: 'users', name: 'Users', icon: 'Users', path: '/admin/users' },
    { id: 'settings', name: 'Settings', icon: 'Settings', path: '/admin/settings' },
    { id: 'help', name: 'Help', icon: 'Help', path: '/admin/help' },
    { id: 'hero', name: 'Hero Section', icon: 'AutoAwesome', path: '/admin/hero' },
    { id: 'video', name: 'Video Section', icon: 'OndemandVideo', path: '/admin/video' }
  ];

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth <= 768) {
        setCollapsed(false);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleItemClick = (item) => {
    console.log("Navigating to:", item.path); // Debug
    setActiveItem(item.name);
    navigate(item.path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const handleLogout = () => {
    console.log('Logging out...');
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Header with Hamburger and Admin Panel */}
      {isMobile && (
        <div className="upasna-mobile-header">
          <button 
            className="upasna-hamburger-btn"
            onClick={() => setMobileOpen(true)}
            aria-label="Toggle menu"
          >
            {Icons.Menu}
          </button>
          <span className="upasna-header-title">Admin Panel</span>
          <div className="upasna-header-profile">
            {Icons.Profile}
          </div>
        </div>
      )}

      {/* Overlay for Mobile */}
      {isMobile && mobileOpen && (
        <div className="upasna-sidebar-overlay" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`upasna-sidebar ${collapsed ? 'upasna-sidebar-collapsed' : ''} ${isMobile ? 'upasna-sidebar-mobile' : ''} ${mobileOpen ? 'upasna-sidebar-open' : ''}`}>
        {/* Sidebar Header */}
        <div className="upasna-sidebar-header">
          <div className="upasna-logo-wrapper">
            <div className="upasna-logo-icon">U</div>
            {!collapsed && <span className="upasna-logo-text">Upasna Admin</span>}
          </div>
          
          {!isMobile && (
            <button 
              className="upasna-collapse-btn"
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? Icons.ChevronRight : Icons.ChevronLeft}
            </button>
          )}
          
          {isMobile && (
            <button 
              className="upasna-close-btn"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              {Icons.Close}
            </button>
          )}
        </div>

        {/* Menu Container */}
        <div className="upasna-menu-container">
          <div className="upasna-menu-items">
            {menuItems.map((item, index) => (
              <button
                key={item.id}
                className={`upasna-menu-item ${activeItem === item.name ? 'upasna-menu-item-active' : ''}`}
                onClick={() => handleItemClick(item)}
                style={{ '--item-index': index }}
              >
                <span className="upasna-menu-icon">{Icons[item.icon]}</span>
                {!collapsed && <span className="upasna-menu-text">{item.name}</span>}
                {collapsed && <span className="upasna-tooltip">{item.name}</span>}
              </button>
            ))}
          </div>

          {/* Logout Button */}
          <div className="upasna-logout-wrapper">
            <button 
              className="upasna-logout-btn"
              onClick={handleLogout}
            >
              <span className="upasna-logout-icon">{Icons.Logout}</span>
              {!collapsed && <span className="upasna-logout-text">Logout</span>}
              {collapsed && <span className="upasna-tooltip">Logout</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;