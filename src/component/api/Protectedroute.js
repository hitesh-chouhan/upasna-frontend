// src/component/api/Protectedroute.js
import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token') || localStorage.getItem('adminToken');
    
    console.log('ProtectedRoute Check:', location.pathname);
    console.log('Token exists:', !!token);
    
    if (!token) {
      console.log('No token - Redirecting to login');
      navigate('/login', { 
        replace: true,
        state: { from: location.pathname }
      });
    }
  }, [navigate, location.pathname]);

  // Agar token hai to children render karo, nahi to kuch mat dikhao
  const token = localStorage.getItem('token') || localStorage.getItem('adminToken');
  return token ? children : null;
};

export default ProtectedRoute;