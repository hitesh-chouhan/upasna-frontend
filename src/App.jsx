// src/App.jsx
import React, { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

/* ================= PAGES ================= */
import Home from "./component/pages/Home.jsx";
import About from "./component/pages/About.jsx";
import ProfilePage from "./component/pages/Myprofile.jsx";
import Photospage from "./component/pages/Photospage.jsx";
import Contact from "./component/pages/Contact.jsx";
import Product from "./component/pages/Product.jsx"; // Comment out if not exists
import Admin from "./component/pages/Admin.jsx";

/* ================= COMMON ================= */
import Checkout from "./component/common/Checkout.jsx"; // UNCOMMENT THIS
import Userprofile from "./component/common/Userprofile.jsx";
import CartPage from "./component/common/Cart.jsx";
import Login from "./component/common/Login.jsx";
import LabReport from "./component/common/LabReports.jsx";
import TraditionalProcess from "./component/common/Traditionalprocess.jsx";

/* ================= OTHER ================= */
import Wishlist from "./component/Wishlist.jsx";
import GheeCategory from "./component/GheeCategory";
import OilCategory from "./component/OilCategory";
import MasalaCategory from "./component/MasalaCategory";
import Notification from "./component/Notification";

/* ================= PROTECTED ROUTE ================= */
import ProtectedRoute from "./component/api/Protectedroute.js";

/* ================= AUTH CHECK ================= */
import { isAuthenticated } from './component/api/axiosinstance';

const App = () => {
  const location = useLocation();

  useEffect(() => {
    console.log('Route changed to:', location.pathname);
    console.log('Auth status:', isAuthenticated());
  }, [location]);

  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/product" element={<Product />} />
      <Route path="/photospage" element={<Photospage />} />
      <Route path="/labreport" element={<LabReport />} />
      <Route path="/GheeCategory" element={<GheeCategory />} />
      <Route path="/notifications" element={<Notification />} />
      <Route path="/OilCategory" element={<OilCategory />} />
      <Route path="/MasalaCategory" element={<MasalaCategory />} />
      <Route path="/traditional-process" element={<TraditionalProcess />} />
      <Route path="/wishlist" element={<Wishlist />} />
      
      {/* LOGIN ROUTE */}
      <Route 
        path="/login" 
        element={
          isAuthenticated() ? <Home /> : <Login />
        } 
      />

      {/* PROTECTED ROUTES */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/userprofile"
        element={
          <ProtectedRoute>
            <Userprofile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/cart"
        element={
          <ProtectedRoute>
            <CartPage />
          </ProtectedRoute>
        }
      />

      {/* CHECKOUT ROUTE - NOW UNCOMMENTED */}
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/*"
        element={
          <ProtectedRoute>
            <Admin />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default App;