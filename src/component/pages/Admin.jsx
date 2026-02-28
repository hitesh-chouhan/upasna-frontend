// Admin.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "../admin/Sidebar.jsx";
import Dashboard from "../admin/Dashboard.jsx";
import OrderManagement from "../admin/Order.jsx";
import Products from "../admin/Products.jsx";
// import Users from "../admin/Users.jsx";
import Settings from "../admin/Settings.jsx";
import Help from "../admin/Help.jsx";
import Users from "../admin/Users.jsx";
const Admin = () => {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      
      <div style={{ 
        flex: 1, 
        backgroundColor: '#f8fafc',
        overflow: 'auto'
      }}>
        <Routes>
          <Route path="/" element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="products" element={<Products />} />
          {/* <Route path="users" element={<Users />} /> */}
          <Route path="settings" element={<Settings />} />
          <Route path="help" element={<Help />} />
          <Route path="users" element={<Users />} />
        </Routes>
      </div>
    </div>
  );
};

export default Admin;