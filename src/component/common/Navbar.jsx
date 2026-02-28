import React, { useState, useEffect, useCallback } from "react";
import {
  FaMapMarkerAlt,
  FaChevronDown,
  FaUser,
  FaSearch,
  FaBars,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaRegHeart,
  FaRegBell,
  FaUserCircle,
  FaSignOutAlt,
  FaUserAlt,
  FaShoppingBag,
  FaBell,
  FaHeart
} from "react-icons/fa";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { useNavigate, useLocation } from "react-router-dom";
import axiosInstance from "../api/axiosinstance";
import logo from "../../assets/image/logo.png";
import "../../assets/css/navbar.css";

/** Get count for list-style APIs (notifications, wishlist). Defensive parsing. */
const getListCount = (data) => {
  if (data == null || typeof data !== "object") return 0;
  if (Array.isArray(data)) return data.length;
  if (Array.isArray(data.data)) return data.data.length;
  if (Array.isArray(data.notifications)) return data.notifications.length;
  return 0;
};

/** Get count for cart API. Defensive parsing. */
const getCartCount = (data) => {
  if (data == null || typeof data !== "object") return 0;
  if (Array.isArray(data)) return data.length;
  const inner = data.data !== undefined ? data.data : data;
  if (Array.isArray(inner)) return inner.length;
  if (inner != null && typeof inner === "object" && Array.isArray(inner.items)) return inner.items.length;
  return 0;
};

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [pincodeOpen, setPincodeOpen] = useState(false);
  const [selectedPincode, setSelectedPincode] = useState("Select Pincode");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const [productCategories, setProductCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Auth states - Initialize from localStorage (support both authToken and token)
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    const token = localStorage.getItem("authToken") || sessionStorage.getItem("authToken") ||
      localStorage.getItem("token") || sessionStorage.getItem("token");
    return !!token;
  });

  const [userData, setUserData] = useState(() => {
    const user = localStorage.getItem('userData') || sessionStorage.getItem('userData') ||
      localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  });

  // ===== OFFERS - Continuous Slider =====
  const offers = [
    "Get Flat ₹100 on 1st UPI with MobiKwik (Min ₹999)",
    "Free Shipping on orders above ₹500",
  ];

  const [currentOfferIndex, setCurrentOfferIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);

  // Check login status on mount and when storage changes
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("authToken") || sessionStorage.getItem("authToken") ||
        localStorage.getItem("token") || sessionStorage.getItem("adminToken");
      const user = localStorage.getItem("userData") || sessionStorage.getItem("userData") ||
        localStorage.getItem("user");
      const parsed = user ? JSON.parse(user) : null;
      setIsLoggedIn(!!token);
      setUserData(parsed);
    };

    checkAuth();
    window.addEventListener("storage", checkAuth);
    return () => window.removeEventListener("storage", checkAuth);
  }, []);

  // Reusable: fetch badge counts from backend. Uses defensive response parsing.
  const fetchBadgeCounts = useCallback(async () => {
    const token = localStorage.getItem("token") || localStorage.getItem("adminToken") ||
      sessionStorage.getItem("token") || sessionStorage.getItem("adminToken");
    if (!token) {
      setCartCount(0);
      setWishlistCount(0);
      setNotificationCount(0);
      return;
    }

    setNotificationCount(0);
    setWishlistCount(0);
    setCartCount(0);

    try {
      const [notifRes, wishlistRes, cartRes] = await Promise.allSettled([
        axiosInstance.get("/notification/user"),
        axiosInstance.get("/wishlist"),
        axiosInstance.get("/cart"),
      ]);

      if (notifRes.status === "fulfilled" && notifRes.value?.data !== undefined) {
        setNotificationCount(getListCount(notifRes.value.data));
      } else {
        setNotificationCount(0);
      }

      if (wishlistRes.status === "fulfilled" && wishlistRes.value?.data !== undefined) {
        setWishlistCount(getListCount(wishlistRes.value.data));
      } else {
        setWishlistCount(0);
      }

      if (cartRes.status === "fulfilled" && cartRes.value?.data !== undefined) {
        setCartCount(getCartCount(cartRes.value.data));
      } else {
        setCartCount(0);
      }
    } catch {
      setNotificationCount(0);
      setWishlistCount(0);
      setCartCount(0);
    }
  }, []);

  // Run on mount, when isLoggedIn changes, and when user navigates (location change)
  useEffect(() => {
    fetchBadgeCounts();
  }, [isLoggedIn, location.pathname, fetchBadgeCounts]);

  // Global refresh: other components dispatch "badgeUpdate" after cart/wishlist/notification changes
  useEffect(() => {
    const handler = () => fetchBadgeCounts();
    window.addEventListener("badgeUpdate", handler);
    return () => window.removeEventListener("badgeUpdate", handler);
  }, [fetchBadgeCounts]);

  // Fetch product categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axiosInstance.get("/product/");
        if (response.data?.success && response.data?.products) {
          const categories = [...new Set(response.data.products.map((p) => p.category))];
          setProductCategories(categories.filter(Boolean));
        } else {
          setProductCategories(["Ghee", "Oil", "Masala"]);
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
        setProductCategories(["Ghee", "Oil", "Masala"]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('userData');
    
    setIsLoggedIn(false);
    setUserData(null);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    navigate('/');
  };

  // Handle navigation
  const handleNavigation = (path) => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    navigate(path);
  };

  // Auto Slide
  useEffect(() => {
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setCurrentOfferIndex((prev) => {
        if (prev === offers.length - 1) {
          setTimeout(() => {
            setIsTransitioning(false);
            setCurrentOfferIndex(0);
          }, 50);
          return prev;
        }
        return prev + 1;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [offers.length]);

  const nextOffer = () => {
    setIsTransitioning(true);
    setCurrentOfferIndex((prev) => {
      if (prev === offers.length - 1) {
        setTimeout(() => {
          setIsTransitioning(false);
          setCurrentOfferIndex(0);
        }, 50);
        return prev;
      }
      return prev + 1;
    });
  };

  const prevOffer = () => {
    setIsTransitioning(true);
    setCurrentOfferIndex((prev) => {
      if (prev === 0) {
        setTimeout(() => {
          setIsTransitioning(false);
          setCurrentOfferIndex(offers.length - 1);
        }, 50);
        return prev;
      }
      return prev - 1;
    });
  };

  const pincodes = ["Mumbai", "Delhi", "Bangalore"];

  const toggleMobileDropdown = (e) => {
    e.preventDefault();
    setMobileDropdownOpen(!mobileDropdownOpen);
  };

  // Toggle profile dropdown
  const toggleProfileDropdown = () => {
    setProfileDropdownOpen(!profileDropdownOpen);
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!userData || !userData.name) return 'U';
    const nameParts = userData.name.split(' ');
    if (nameParts.length > 1) {
      return (nameParts[0][0] + nameParts[1][0]).toUpperCase();
    }
    return nameParts[0][0].toUpperCase();
  };

  return (
    <header className="navbar-wrapper">
      
      {/* ===== OFFER STRIP ===== */}
      <div className="offer-strip">
        <FaChevronLeft className="offer-arrow" onClick={prevOffer} />
        
        <div className="offer-marquee">
          <div 
            className={`offer-marquee-content ${!isTransitioning ? 'no-transition' : ''}`}
            style={{ transform: `translateX(-${currentOfferIndex * 100}%)` }}
          >
            {offers.map((offer, index) => (
              <span key={index} className="offer-text">{offer}</span>
            ))}
          </div>
        </div>

        <FaChevronRight className="offer-arrow" onClick={nextOffer} />
      </div>

      {/* ===== MAIN HEADER ===== */}
      <div className="navbar-main">
        {/* LEFT */}
        <div className="nav-left">
          <a href="/">
            <img src={logo} alt="logo" className="logo" />
          </a>

          <div
            className="pincode-box"
            onClick={() => setPincodeOpen(!pincodeOpen)}
          >
            <FaMapMarkerAlt />
            <span>{selectedPincode}</span>
            <FaChevronDown />
          </div>
        </div>

        {/* SEARCH */}
        <div className="nav-search">
          <FaSearch />
          <input placeholder="What are you looking for?" />
        </div>

        {/* RIGHT SECTION */}
        <div className="nav-right">
          {/* ACCOUNT SECTION - Changes based on login status */}
          {isLoggedIn ? (
            <div className="profile-section desktop-only">
              <div className="profile-trigger" onClick={toggleProfileDropdown}>
               
                <div className="profile-info">
                  <p className="profile-name">{userData?.name?.split(' ')[0] || 'User'}</p>
                  <span className="profile-email">My Account</span>
                </div>
                <FaChevronDown className={`dropdown-icon ${profileDropdownOpen ? 'rotate' : ''}`} />
              </div>
              
              {/* Profile Dropdown Menu */}
              {profileDropdownOpen && (
                <div className="profile-dropdown">
                  <div className="dropdown-header">
                    
                  </div>
                  <div className="dropdown-menu-items">
                    <a href="/profile" onClick={() => handleNavigation('/profile')}>
                      <FaUserAlt /> My Profile
                    </a>
                    <a href="/orders" onClick={() => handleNavigation('/orders')}>
                      <FaUserCircle /> Admin
                    </a>
                    <a href="/wishlist" onClick={() => handleNavigation('/wishlist')}>
                      <FaHeart /> Wishlist
                    </a>
                    <div className="dropdown-divider"></div>
                    <button onClick={handleLogout} className="dropdown-logout">
                      <FaSignOutAlt /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <a href="/login" className="desktop-account-link desktop-only">
              <div className="account-box">
                <FaUser />
                <div>
                  <p>Account</p>
                  <span>Login / Register</span>
                </div>
              </div>
            </a>
          )}

          {/* Notification Icon */}
          <a href="/notifications" className="notification-link">
            <div className="notification-icon-container">
              <FaBell className="icon" />
              {notificationCount > 0 && (
                <span className="notification-badge">{notificationCount}</span>
              )}
            </div>
          </a>

          {/* Wishlist Icon */}
          <a href="/wishlist" className="wishlist-link">
            <div className="wishlist-icon-container">
              <FaHeart className="icon" />
              {wishlistCount > 0 && (
                <span className="wishlist-badge">{wishlistCount}</span>
              )}
            </div>
          </a>

          {/* Cart Icon */}
          <a href="/cart" className="cart-link">
            <div className="cart-icon-container">
              <HiOutlineShoppingBag className="icon" />
              {cartCount > 0 && (
                <span className="cart-badge">{cartCount}</span>
              )}
            </div>
          </a>

          {/* HAMBURGER MENU ICON */}
          <FaBars
            className="icon menu-icon mobile-only"
            onClick={() => setMobileMenuOpen(true)}
          />
        </div>

        {/* PINCODE DROPDOWN */}
        {pincodeOpen && (
          <div className="pincode-dropdown">
            {pincodes.map((pin, i) => (
              <div
                key={i}
                onClick={() => {
                  setSelectedPincode(pin);
                  setPincodeOpen(false);
                }}
              >
                {pin}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== DESKTOP MENU ===== */}
      <nav className="menu-bar desktop-only">
        <ul>
          <li><a href="/">Home</a></li>
          <li className="dropdown">
            <a href="/product" className="dropdown-trigger">
              Our Products <FaChevronDown className="dropdown-arrow" />
            </a>
            <div className="dropdown-menu">
              <div className="dropdown-grid">
                {loading ? (
                  <div className="dropdown-item">Loading...</div>
                ) : (
                  productCategories.map((category, index) => (
                    <a 
                      key={index} 
                      href={`/${category}Category`} 
                      className="dropdown-item"
                    >
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </a>
                  ))
                )}
              </div>
            </div>
          </li>
          <li><a href="/about">About Us</a></li>
          <li><a href="/contact">Contact</a></li>
          <li><a href="/LabReport">Lab Reports</a></li>
        </ul>
      </nav>

      {/* ===== MOBILE DRAWER ===== */}
      <div className={`mobile-menu ${mobileMenuOpen ? "open" : ""}`}>
        <div className="mobile-menu-header">
          <FaTimes onClick={() => {
            setMobileMenuOpen(false);
            setMobileDropdownOpen(false);
          }} />
        </div>

        {/* Mobile Account Section - Changes based on login */}
        {isLoggedIn ? (
          <div className="mobile-user-section">
            <div className="mobile-user-info">
              <div className="mobile-avatar">
                {userData?.avatar ? (
                  <img src={userData.avatar} alt={userData.name} />
                ) : (
                  <span>{getUserInitials()}</span>
                )}
              </div>
              <div>
                <p className="mobile-user-name">{userData?.name || 'User'}</p>
                <p className="mobile-user-email">{userData?.email || ''}</p>
              </div>
            </div>
          </div>
        ) : (
          <a href="/login" className="mobile-account-link">
            <div className="mobile-account">
              <FaUser />
              <div>
                <p>Account</p>
                <span>Login / Register</span>
              </div>
            </div>
          </a>
        )}

        <ul className="mobile-links">
          <li><a href="/" onClick={() => setMobileMenuOpen(false)}>Home</a></li>
          <li className="mobile-dropdown">
            <div className="mobile-dropdown-trigger" onClick={toggleMobileDropdown}>
              <a href="/product">Our Products</a>
              <FaChevronDown className={`mobile-dropdown-arrow ${mobileDropdownOpen ? 'open' : ''}`} />
            </div>
            {mobileDropdownOpen && (
              <ul className="mobile-submenu">
                {loading ? (
                  <li><a href="#">Loading...</a></li>
                ) : (
                  productCategories.map((category, index) => (
                    <li key={index}>
                      <a 
                        href={`/${category}Category`} 
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </a>
                    </li>
                  ))
                )}
              </ul>
            )}
          </li>
          <li><a href="/about" onClick={() => setMobileMenuOpen(false)}>About Us</a></li>
          <li><a href="/contact" onClick={() => setMobileMenuOpen(false)}>Contact</a></li>
          <li><a href="/LabReport" onClick={() => setMobileMenuOpen(false)}>Lab Reports</a></li>
          
          {/* Additional mobile links for logged in users */}
          {isLoggedIn && (
            <>
              <li className="mobile-section-title">My Account</li>
              <li>
                <a href="/profile" onClick={() => setMobileMenuOpen(false)}>
                  <FaUserAlt /> My Profile
                </a>
              </li>
              <li>
                <a href="/orders" onClick={() => setMobileMenuOpen(false)}>
                  <FaShoppingBag /> My Orders
                </a>
              </li>
              <li>
                <a href="/wishlist" onClick={() => setMobileMenuOpen(false)}>
                  <FaHeart /> Wishlist
                </a>
              </li>
              <li>
                <a href="/notifications" onClick={() => setMobileMenuOpen(false)}>
                  <FaBell /> Notifications
                </a>
              </li>
              <li className="mobile-logout-item">
                <button onClick={handleLogout} className="mobile-logout-btn">
                  <FaSignOutAlt /> Logout
                </button>
              </li>
            </>
          )}
        </ul>
      </div>

    </header>
  );
};

export default Navbar;