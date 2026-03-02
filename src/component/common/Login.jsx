import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axiosInstance, { setToken, setUser } from "../api/axiosinstance";
import "../../assets/css/login.css";
import { 
  FiMail, FiLock, FiUser, FiEye, FiEyeOff, 
  FiLogIn, FiArrowRight, FiX, FiAlertCircle, FiCheckCircle,
  FiKey, FiArrowLeft, FiShield, FiCalendar, FiUsers, FiPhone
} from "react-icons/fi";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [apiSuccess, setApiSuccess] = useState("");
  
  // Forgot Password State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");
  
  // Reset Password State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");
  
  // Login Form
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
    rememberMe: false
  });

  // Signup Form
  const [signupForm, setSignupForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    dob: "",
    gender: "",
    contact: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false
  });

  const [errors, setErrors] = useState({});

  // Check for reset token in URL on component mount
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    const email = params.get('email');
    
    if (token) {
      setResetToken(token);
      if (email) setForgotEmail(email);
      setShowResetModal(true);
    }
  }, [location]);

  // Format date
  const formatDateForBackend = (dateString) => {
    if (!dateString) return "";
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setErrors({});
    setApiError("");
    setApiSuccess("");
  };

  const handleLoginChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLoginForm({
      ...loginForm,
      [name]: type === "checkbox" ? checked : value
    });
    if (errors[name]) setErrors({ ...errors, [name]: null });
  };

  const handleSignupChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSignupForm({
      ...signupForm,
      [name]: type === "checkbox" ? checked : value
    });
    if (errors[name]) setErrors({ ...errors, [name]: null });
  };

  const validateLogin = () => {
    const newErrors = {};
    if (!loginForm.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(loginForm.email)) newErrors.email = "Email is invalid";
    if (!loginForm.password) newErrors.password = "Password is required";
    return newErrors;
  };

  const validateSignup = () => {
    const newErrors = {};
    if (!signupForm.firstName.trim()) newErrors.firstName = "First name is required";
    if (!signupForm.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!signupForm.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(signupForm.email)) newErrors.email = "Email is invalid";
    if (!signupForm.dob) newErrors.dob = "Date of birth is required";
    if (!signupForm.gender) newErrors.gender = "Gender is required";
    if (!signupForm.contact) newErrors.contact = "Contact number is required";
    else if (!/^\d{10}$/.test(signupForm.contact)) newErrors.contact = "Contact must be 10 digits";
    if (!signupForm.password) newErrors.password = "Password is required";
    else if (signupForm.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    if (!signupForm.confirmPassword) newErrors.confirmPassword = "Please confirm your password";
    else if (signupForm.password !== signupForm.confirmPassword) newErrors.confirmPassword = "Passwords do not match";
    if (!signupForm.agreeTerms) newErrors.agreeTerms = "You must agree to the terms";
    return newErrors;
  };

  // LOGIN HANDLER - UPDATED WITH ADMIN REDIRECT
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateLogin();
    
    if (Object.keys(newErrors).length === 0) {
      setLoading(true);
      setApiError("");
      setApiSuccess("");
      
      try {
        console.log("📤 Sending login request:", {
          email: loginForm.email,
          password: loginForm.password
        });
        
        const response = await axiosInstance.post('/auth/login', {
          email: loginForm.email,
          password: loginForm.password
        });
        
        console.log("✅ Login response:", response.data);
        
        if (response.data) {
          // Token save karo
          const token = response.data.token || response.data.accessToken;
          if (token) {
            setToken(token);
            console.log("✅ Token saved:", token);
          }
          
          // Refresh token save karo
          if (response.data.refreshToken) {
            localStorage.setItem('refreshToken', response.data.refreshToken);
          }
          
          // User data save karo
          if (response.data.user) {
            setUser(response.data.user);
            console.log("✅ User saved:", response.data.user);
            
            // 🔥 CHECK IF USER IS ADMIN
            const user = response.data.user;
            
            // Different ways to check admin status (based on your backend response)
            const isAdmin = 
              user.role === 'admin' || 
              user.role === 'administrator' ||
              user.isAdmin === true ||
              user.userType === 'admin' ||
              user.email === 'admin@upasna.com' || // Specific admin email
              user.email?.includes('admin');        // Email contains 'admin'
            
            setApiSuccess("✅ Login successful! Redirecting...");
            
            // Redirect based on user role
            setTimeout(() => {
              if (isAdmin) {
                console.log("👑 Admin user detected, redirecting to admin dashboard");
                navigate('/admin/dashboard');
              } else {
                console.log("👤 Normal user detected, redirecting to home");
                navigate('/');
              }
            }, 1500);
          } else {
            // Agar user data nahi hai to default redirect
            setApiSuccess("✅ Login successful! Redirecting...");
            setTimeout(() => {
              navigate('/');
            }, 1500);
          }
        }
      } catch (error) {
        console.error("❌ Login error:", error);
        
        if (error.response) {
          setApiError(error.response.data?.message || "Invalid email or password");
        } else if (error.request) {
          setApiError("❌ Cannot connect to server. Please try again.");
        } else {
          setApiError(error.message || "An error occurred");
        }
      } finally {
        setLoading(false);
      }
    } else {
      setErrors(newErrors);
    }
  };

  // SEPARATE ADMIN LOGIN HANDLER
  const handleAdminLogin = async () => {
    const newErrors = validateLogin();
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setAdminLoading(true);
    setApiError("");
    setApiSuccess("");
    
    try {
      console.log("👑 Sending admin login request");
      
      // Try admin login endpoint first
      const response = await axiosInstance.post('/auth/admin/login', {
        email: loginForm.email,
        password: loginForm.password
      }).catch(async () => {
        // If admin endpoint doesn't exist, try regular login and check role
        const regularResponse = await axiosInstance.post('/auth/login', {
          email: loginForm.email,
          password: loginForm.password
        });
        
        // Check if user is admin
        const user = regularResponse.data?.user;
        const isAdmin = user?.role === 'admin' || user?.isAdmin === true;
        
        if (!isAdmin) {
          throw new Error("Not an admin account");
        }
        
        return regularResponse;
      });
      
      console.log("✅ Admin login response:", response.data);
      
      if (response.data) {
        // Save tokens
        const token = response.data.token || response.data.accessToken;
        if (token) {
          setToken(token);
          localStorage.setItem('adminToken', token); // Extra admin token
        }
        
        if (response.data.refreshToken) {
          localStorage.setItem('refreshToken', response.data.refreshToken);
        }
        
        if (response.data.user) {
          setUser(response.data.user);
        }
        
        setApiSuccess("✅ Admin login successful! Redirecting to dashboard...");
        
        setTimeout(() => {
          navigate('/admin/dashboard');
        }, 1500);
      }
    } catch (error) {
      console.error("❌ Admin login error:", error);
      
      if (error.response?.status === 404) {
        setApiError("Admin login endpoint not configured");
      } else if (error.message === "Not an admin account") {
        setApiError("This account does not have admin privileges");
      } else {
        setApiError(error.response?.data?.message || "Admin login failed");
      }
    } finally {
      setAdminLoading(false);
    }
  };

  // SIGNUP HANDLER
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateSignup();
    
    if (Object.keys(newErrors).length === 0) {
      setLoading(true);
      setApiError("");
      setApiSuccess("");
      
      try {
        const formattedDob = formatDateForBackend(signupForm.dob);
        
        const signupData = {
          firstName: signupForm.firstName.trim(),
          lastName: signupForm.lastName.trim(),
          email: signupForm.email.trim().toLowerCase(),
          dob: formattedDob,
          gender: signupForm.gender,
          contact: signupForm.contact.trim(),
          password: signupForm.password
        };
        
        console.log("📤 Sending signup data:", signupData);
        
        const response = await axiosInstance.post('/user/register', signupData);
        
        console.log("✅ Signup response:", response.data);
        
        if (response.status === 200 || response.status === 201) {
          if (response.data.token || response.data.accessToken) {
            const token = response.data.token || response.data.accessToken;
            setToken(token);
            
            if (response.data.user) {
              setUser(response.data.user);
            }
            
            setApiSuccess("✅ Account created! Auto-login successful. Redirecting...");
            
            setTimeout(() => {
              navigate('/');
            }, 1500);
          } else {
            setApiSuccess("✅ Account created successfully! Please login.");
            setTimeout(() => {
              setIsLogin(true);
            }, 2000);
          }
        }
      } catch (error) {
        console.error("❌ Signup error:", error);
        
        if (error.response) {
          setApiError(error.response.data?.message || "Registration failed");
        } else if (error.request) {
          setApiError("❌ Cannot connect to server");
        } else {
          setApiError(error.message || "An error occurred");
        }
      } finally {
        setLoading(false);
      }
    } else {
      setErrors(newErrors);
    }
  };

  // FORGOT PASSWORD HANDLER
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    
    if (!forgotEmail) {
      setForgotError("Email is required");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(forgotEmail)) {
      setForgotError("Please enter a valid email");
      return;
    }
    
    setForgotLoading(true);
    setForgotError("");
    setForgotSuccess("");
    
    try {
      console.log("📤 Sending forgot password request for:", forgotEmail);
      
      const response = await axiosInstance.post('/auth/forgot-password', {
        email: forgotEmail
      });
      
      console.log("✅ Forgot password response:", response.data);
      
      if (response.status === 200 || response.status === 201) {
        if (response.data.resetToken) {
          setForgotSuccess(
            `✅ Reset link generated! \n\nFor testing, use this token: ${response.data.resetToken}`
          );
        } else {
          setForgotSuccess(response.data.message || "✅ Password reset link sent to your email!");
        }
        
        setTimeout(() => {
          setShowForgotModal(false);
          setForgotEmail("");
          setForgotSuccess("");
        }, 5000);
      }
    } catch (error) {
      console.error("❌ Forgot password error:", error);
      
      if (error.response) {
        setForgotError(error.response.data?.message || "Something went wrong");
        
        if (process.env.NODE_ENV === 'development') {
          setForgotError(
            "Server error. For testing, use this demo link:\n" +
            "http://localhost:5173/login?token=demo-reset-token-123&email=" + forgotEmail
          );
        }
      } else if (error.request) {
        setForgotError("❌ Cannot connect to server. Please ensure backend is running");
      } else {
        setForgotError(error.message || "An error occurred");
      }
    } finally {
      setForgotLoading(false);
    }
  };

  // RESET PASSWORD HANDLER
  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (!newPassword) {
      setResetError("New password is required");
      return;
    }
    if (newPassword.length < 6) {
      setResetError("Password must be at least 6 characters");
      return;
    }
    if (!confirmNewPassword) {
      setResetError("Please confirm your password");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setResetError("Passwords do not match");
      return;
    }
    
    setResetLoading(true);
    setResetError("");
    setResetSuccess("");
    
    try {
      console.log("📤 Resetting password with token:", resetToken);
      
      const response = await axiosInstance.post('/auth/reset-password', {
        token: resetToken,
        newPassword: newPassword,
        email: forgotEmail || undefined
      });
      
      console.log("✅ Reset password response:", response.data);
      
      if (response.status === 200 || response.status === 201) {
        setResetSuccess(response.data.message || "✅ Password reset successful! You can now login.");
        
        setTimeout(() => {
          setShowResetModal(false);
          setResetToken("");
          setNewPassword("");
          setConfirmNewPassword("");
          setResetSuccess("");
          setIsLogin(true);
          navigate('/login', { replace: true });
        }, 3000);
      }
    } catch (error) {
      console.error("❌ Reset password error:", error);
      
      if (error.response) {
        setResetError(error.response.data?.message || "Failed to reset password");
      } else if (error.request) {
        setResetError("❌ Cannot connect to server. Please try again.");
      } else {
        setResetError(error.message || "An error occurred");
      }
    } finally {
      setResetLoading(false);
    }
  };

  // Open Forgot Password Modal
  const openForgotModal = () => {
    setForgotEmail(loginForm.email);
    setForgotError("");
    setForgotSuccess("");
    setShowForgotModal(true);
  };

  // Close Modals
  const closeForgotModal = () => {
    setShowForgotModal(false);
    setForgotEmail("");
    setForgotError("");
    setForgotSuccess("");
  };

  const closeResetModal = () => {
    setShowResetModal(false);
    setResetToken("");
    setNewPassword("");
    setConfirmNewPassword("");
    setResetError("");
    setResetSuccess("");
    navigate('/login', { replace: true });
  };

  // Go back to forgot modal
  const backToForgot = () => {
    setShowResetModal(false);
    setShowForgotModal(true);
  };

  // Handle Admin Button Click - UPDATED
  const handleAdminClick = () => {
    if (!loginForm.email || !loginForm.password) {
      setApiError("Please enter admin credentials first");
      return;
    }
    handleAdminLogin();
  };

  return (
    <div className="login-section">
      <div className="login-container">
        {/* Left Side */}
        <div className="login-branding">
          <div className="branding-content">
            <h1 className="branding-title">Welcome Back!</h1>
            <p className="branding-subtitle">Your favorite products are waiting for you</p>
            
            <div className="branding-features">
              <div className="feature-item">
                <div className="feature-icon">🛒</div>
                <div className="feature-text">
                  <h4>Easy Shopping</h4>
                  <p>Browse and order with ease</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">🚚</div>
                <div className="feature-text">
                  <h4>Fast Delivery</h4>
                  <p>Get your products quickly</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">💯</div>
                <div className="feature-text">
                  <h4>Quality Assured</h4>
                  <p>100% authentic products</p>
                </div>
              </div>
            </div>
            
            <div className="branding-testimonial">
              <p>"Best shopping experience! Great quality products and excellent customer service."</p>
              <span>- Happy Customer</span>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="login-form-wrapper">
          <div className="form-header">
            <h2>{isLogin ? "Sign In" : "Create Account"}</h2>
            <p>
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button className="toggle-btn" onClick={toggleMode} type="button">
                {isLogin ? "Sign Up" : "Sign In"}
                <FiArrowRight />
              </button>
            </p>
          </div>

          {/* Messages */}
          {apiError && (
            <div className="error-message-container" style={{
              backgroundColor: '#f8d7da',
              color: '#721c24',
              padding: '15px',
              borderRadius: '5px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <FiAlertCircle size={20} />
              <span>{apiError}</span>
            </div>
          )}
          
          {apiSuccess && (
            <div className="success-message-container" style={{
              backgroundColor: '#d4edda',
              color: '#155724',
              padding: '15px',
              borderRadius: '5px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <FiCheckCircle size={20} />
              <span>{apiSuccess}</span>
            </div>
          )}

          {isLogin ? (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="login-form">
              <div className="form-group">
                <label><FiMail /> Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={loginForm.email}
                  onChange={handleLoginChange}
                  placeholder="Enter your email"
                  className={errors.email ? "error" : ""}
                  disabled={loading || adminLoading}
                />
                {errors.email && <span className="error-message">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label><FiLock /> Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={loginForm.password}
                    onChange={handleLoginChange}
                    placeholder="Enter your password"
                    className={errors.password ? "error" : ""}
                    disabled={loading || adminLoading}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {errors.password && <span className="error-message">{errors.password}</span>}
              </div>

              <div className="form-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={loginForm.rememberMe}
                    onChange={handleLoginChange}
                    disabled={loading || adminLoading}
                  />
                  <span>Remember me</span>
                </label>
                
                <button 
                  type="button" 
                  onClick={openForgotModal}
                  className="forgot-password"
                  disabled={loading || adminLoading}
                >
                  Forgot Password?
                </button>
              </div>

              <button 
                type="submit" 
                className="submit-btn" 
                disabled={loading || adminLoading}
              >
                {loading ? "Signing in..." : <><FiLogIn /> Sign In</>}
              </button>

              {/* Admin Login Section - UPDATED */}
              <div className="admin-section" style={{
                marginTop: '20px',
                textAlign: 'center',
                position: 'relative'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '10px'
                }}>
                  <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #e0e0e0' }} />
                  <span style={{ color: '#999', fontSize: '12px' }}>Admin Access</span>
                  <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #e0e0e0' }} />
                </div>
                
                <button
                  type="button"
                  onClick={handleAdminClick}
                  className="admin-btn"
                  disabled={loading || adminLoading}
                  style={{
                    background: loginForm.email && loginForm.password && !adminLoading ? '#868D3B' : '#f0f0f0',
                    border: 'none',
                    color: loginForm.email && loginForm.password && !adminLoading ? 'white' : '#999',
                    padding: '12px',
                    borderRadius: '40px',
                    fontWeight: '600',
                    fontSize: '15px',
                    cursor: loginForm.email && loginForm.password && !adminLoading ? 'pointer' : 'not-allowed',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    width: '100%',
                    opacity: loading || adminLoading ? 0.7 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (loginForm.email && loginForm.password && !adminLoading) {
                      e.target.style.background = '#6a7230';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (loginForm.email && loginForm.password && !adminLoading) {
                      e.target.style.background = '#868D3B';
                    }
                  }}
                >
                  <FiShield size={18} />
                  {adminLoading ? 'Verifying...' : 'Login as Admin'}
                </button>
                
                {(!loginForm.email || !loginForm.password) && !adminLoading && (
                  <p style={{
                    fontSize: '12px',
                    color: '#999',
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '5px'
                  }}>
                    <FiAlertCircle size={12} />
                    Enter credentials to enable admin login
                  </p>
                )}
              </div>
            </form>
          ) : (
            /* Signup Form */
            <form onSubmit={handleSignupSubmit} className="login-form">
              <div className="form-row" style={{ display: 'flex', gap: '15px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label><FiUser /> First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={signupForm.firstName}
                    onChange={handleSignupChange}
                    placeholder="First name"
                    className={errors.firstName ? "error" : ""}
                    disabled={loading}
                  />
                  {errors.firstName && <span className="error-message">{errors.firstName}</span>}
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label><FiUser /> Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={signupForm.lastName}
                    onChange={handleSignupChange}
                    placeholder="Last name"
                    className={errors.lastName ? "error" : ""}
                    disabled={loading}
                  />
                  {errors.lastName && <span className="error-message">{errors.lastName}</span>}
                </div>
              </div>

              <div className="form-group">
                <label><FiMail /> Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={signupForm.email}
                  onChange={handleSignupChange}
                  placeholder="Enter your email"
                  className={errors.email ? "error" : ""}
                  disabled={loading}
                />
                {errors.email && <span className="error-message">{errors.email}</span>}
              </div>

              <div className="form-row" style={{ display: 'flex', gap: '15px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label><FiCalendar /> Date of Birth</label>
                  <input
                    type="date"
                    name="dob"
                    value={signupForm.dob}
                    onChange={handleSignupChange}
                    className={errors.dob ? "error" : ""}
                    disabled={loading}
                  />
                  {errors.dob && <span className="error-message">{errors.dob}</span>}
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label><FiUsers /> Gender</label>
                  <select
                    name="gender"
                    value={signupForm.gender}
                    onChange={handleSignupChange}
                    className={errors.gender ? "error" : ""}
                    disabled={loading}
                  >
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.gender && <span className="error-message">{errors.gender}</span>}
                </div>
              </div>

              <div className="form-group">
                <label><FiPhone /> Contact Number</label>
                <input
                  type="tel"
                  name="contact"
                  value={signupForm.contact}
                  onChange={handleSignupChange}
                  placeholder="10 digit number"
                  maxLength="10"
                  className={errors.contact ? "error" : ""}
                  disabled={loading}
                />
                {errors.contact && <span className="error-message">{errors.contact}</span>}
              </div>

              <div className="form-group">
                <label><FiLock /> Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={signupForm.password}
                    onChange={handleSignupChange}
                    placeholder="Create password"
                    className={errors.password ? "error" : ""}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {errors.password && <span className="error-message">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label><FiLock /> Confirm Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={signupForm.confirmPassword}
                    onChange={handleSignupChange}
                    placeholder="Confirm password"
                    className={errors.confirmPassword ? "error" : ""}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
              </div>

              <div className="form-group checkbox">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={signupForm.agreeTerms}
                    onChange={handleSignupChange}
                    disabled={loading}
                  />
                  <span>I agree to Terms & Privacy</span>
                </label>
                {errors.agreeTerms && <span className="error-message">{errors.agreeTerms}</span>}
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? "Creating..." : "Create Account"}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div className="modal-content" style={{
            backgroundColor: 'white',
            borderRadius: '10px',
            padding: '30px',
            width: '90%',
            maxWidth: '400px',
            position: 'relative',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <button
              onClick={closeForgotModal}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: 'none',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer',
                color: '#666'
              }}
            >
              <FiX />
            </button>

            <h3 style={{
              margin: '0 0 10px 0',
              color: '#333',
              fontSize: '24px'
            }}>
              Forgot Password?
            </h3>
            <p style={{
              color: '#666',
              marginBottom: '25px',
              fontSize: '14px'
            }}>
              Enter your email address and we'll send you a link to reset your password.
            </p>

            <form onSubmit={handleForgotPassword}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '5px',
                  color: '#555',
                  fontWeight: '500'
                }}>
                  <FiMail style={{ marginRight: '5px' }} /> Email Address
                </label>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Enter your email"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: forgotError ? '1px solid #dc3545' : '1px solid #ddd',
                    borderRadius: '5px',
                    fontSize: '14px'
                  }}
                  disabled={forgotLoading}
                />
              </div>

              {forgotError && (
                <div style={{
                  backgroundColor: '#f8d7da',
                  color: '#721c24',
                  padding: '10px',
                  borderRadius: '5px',
                  marginBottom: '15px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  whiteSpace: 'pre-line'
                }}>
                  <FiAlertCircle size={16} />
                  <span>{forgotError}</span>
                </div>
              )}

              {forgotSuccess && (
                <div style={{
                  backgroundColor: '#d4edda',
                  color: '#155724',
                  padding: '10px',
                  borderRadius: '5px',
                  marginBottom: '15px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  whiteSpace: 'pre-line'
                }}>
                  <FiCheckCircle size={16} />
                  <span>{forgotSuccess}</span>
                </div>
              )}

              <div style={{
                display: 'flex',
                gap: '10px',
                marginTop: '20px'
              }}>
                <button
                  type="button"
                  onClick={closeForgotModal}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#868D3B',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: forgotLoading ? 'not-allowed' : 'pointer',
                    opacity: forgotLoading ? 0.7 : 1
                  }}
                >
                  {forgotLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetModal && (
        <div className="modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div className="modal-content" style={{
            backgroundColor: 'white',
            borderRadius: '10px',
            padding: '30px',
            width: '90%',
            maxWidth: '400px',
            position: 'relative',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <button
              onClick={closeResetModal}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: 'none',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer',
                color: '#666'
              }}
            >
              <FiX />
            </button>

            <button
              onClick={backToForgot}
              style={{
                position: 'absolute',
                top: '15px',
                left: '15px',
                background: 'none',
                border: 'none',
                fontSize: '16px',
                cursor: 'pointer',
                color: '#868D3B',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <FiArrowLeft /> Back
            </button>

            <h3 style={{
              margin: '0 0 10px 0',
              color: '#333',
              fontSize: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              justifyContent: 'center'
            }}>
              <FiKey /> Reset Password
            </h3>
            <p style={{
              color: '#666',
              marginBottom: '25px',
              fontSize: '14px',
              textAlign: 'center'
            }}>
              Enter your new password below.
              {forgotEmail && <><br /><strong>Email: {forgotEmail}</strong></>}
            </p>

            <form onSubmit={handleResetPassword}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '5px',
                  color: '#555',
                  fontWeight: '500'
                }}>
                  <FiLock style={{ marginRight: '5px' }} /> New Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min. 6 characters)"
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: resetError ? '1px solid #dc3545' : '1px solid #ddd',
                      borderRadius: '5px',
                      fontSize: '14px',
                      paddingRight: '40px'
                    }}
                    disabled={resetLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#666'
                    }}
                  >
                    {showNewPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '5px',
                  color: '#555',
                  fontWeight: '500'
                }}>
                  <FiLock style={{ marginRight: '5px' }} /> Confirm New Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmNewPassword ? "text" : "password"}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Confirm new password"
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: resetError ? '1px solid #dc3545' : '1px solid #ddd',
                      borderRadius: '5px',
                      fontSize: '14px',
                      paddingRight: '40px'
                    }}
                    disabled={resetLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#666'
                    }}
                  >
                    {showConfirmNewPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              {resetError && (
                <div style={{
                  backgroundColor: '#f8d7da',
                  color: '#721c24',
                  padding: '10px',
                  borderRadius: '5px',
                  marginBottom: '15px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}>
                  <FiAlertCircle size={16} />
                  <span>{resetError}</span>
                </div>
              )}

              {resetSuccess && (
                <div style={{
                  backgroundColor: '#d4edda',
                  color: '#155724',
                  padding: '10px',
                  borderRadius: '5px',
                  marginBottom: '15px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}>
                  <FiCheckCircle size={16} />
                  <span>{resetSuccess}</span>
                </div>
              )}

              <div style={{
                display: 'flex',
                gap: '10px',
                marginTop: '20px'
              }}>
                <button
                  type="button"
                  onClick={closeResetModal}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: resetLoading ? 'not-allowed' : 'pointer',
                    opacity: resetLoading ? 0.7 : 1
                  }}
                >
                  {resetLoading ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;