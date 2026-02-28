import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const navigate = useNavigate();
  
  // Direct localStorage check
  const token = localStorage.getItem('token');
  
  useEffect(() => {
    console.log('🔒 ProtectedRoute check - Token exists:', !!token);
    
    if (!token) {
      console.log('🚫 No token found, redirecting to login');
      navigate('/login', { replace: true });
    } else {
      console.log('✅ Token found, rendering protected component');
    }
  }, [token, navigate]); // Dependencies array
  
  // Agar token nahi hai to kuch mat dikhao (redirect ho jayega)
  if (!token) {
    return null; // ya loading spinner
  }
  
  // Token hai to children dikhao
  return children;
};

export default ProtectedRoute;