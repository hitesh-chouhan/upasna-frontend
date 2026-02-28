// Settings.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
  FaUser,
  FaLock,
  FaCreditCard,
  FaSave,
  FaUndo,
  FaCamera,
  FaEnvelope,
  FaCalendarAlt,
  FaShieldAlt,
  FaKey,
  FaDollarSign,
  FaPercentage,
  FaFileInvoice,
  FaLanguage,
  FaMapMarkerAlt,
  FaPhone,
  FaIdCard,
  FaMoon,
  FaBug,
  FaCheckCircle,
  FaExclamationCircle,
  FaSpinner,
  FaTimes,
  FaEye,
  FaEyeSlash
} from 'react-icons/fa';
import './Setting.css';
import axios from '../api/axiosinstance';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [saveStatus, setSaveStatus] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  
  // Password update states
  const [passwordUpdateStatus, setPasswordUpdateStatus] = useState('');
  const [showPasswordOtpModal, setShowPasswordOtpModal] = useState(false);
  const [passwordOtpCode, setPasswordOtpCode] = useState(['', '', '', '', '', '']);
  const [passwordOtpVerified, setPasswordOtpVerified] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Password form data
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // File input refs
  const avatarInputRef = useRef(null);

  const [settings, setSettings] = useState({
    // Profile Settings
    profile: {
      name: '',
      email: '',
      phone: '',
      role: '',
      avatar: 'A',
      avatarUrl: null,
      bio: ''
    },
    // Security Settings (minimal - only Change Password used)
    security: {},
    // Payment Settings
    payment: {
      taxRate: '10',
      paymentMethods: ['credit_card', 'paypal'],
      invoicePrefix: 'INV-',
      autoInvoice: true,
      paymentGateway: 'razorpay'
    }
  });

  const tabs = [
    { id: 'profile', name: 'Profile', icon: <FaUser /> },
    { id: 'security', name: 'Security', icon: <FaLock /> },
    { id: 'payment', name: 'Payment', icon: <FaCreditCard /> }
  ];

  const handleInputChange = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handlePasswordInputChange = (field, value) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Fetch profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoadingProfile(true);
        setProfileError('');
        const res = await axios.get('/user/me');
        const data = res.data || {};
        const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ');
        setSettings(prev => ({
          ...prev,
          profile: {
            ...prev.profile,
            name: fullName || '',
            email: data.email || '',
            phone: data.contact || '',
            role: data.role || '',
            avatar: (data.firstName?.[0] || 'A').toUpperCase(),
            avatarUrl: data.profileImageUrl || null,
          },
        }));
      } catch (err) {
        console.error('Failed to load profile:', err);
        setProfileError('Failed to load profile details.');
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async () => {
    try {
      setSavingProfile(true);
      setSaveStatus('saving');
      setProfileError('');

      const [firstName, ...rest] = settings.profile.name.trim().split(' ');
      const lastName = rest.join(' ');

      await axios.patch('/user/edit', {
        firstName: firstName || '',
        lastName: lastName || '',
        contact: settings.profile.phone || '',
      });

      setSaveStatus('success');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      console.error('Failed to update profile:', err);
      setProfileError('Failed to update profile.');
      setSaveStatus('');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all changes?')) {
      window.location.reload();
    }
  };

  // File upload handlers
  const handleAvatarClick = () => {
    avatarInputRef.current.click();
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileError('Please select an image file (jpg, png, webp).');
      return;
    }
    try {
      setUploadStatus('uploading');
      setProfileError('');
      const formData = new FormData();
      formData.append('image', file);
      const res = await axios.put('/user/profile/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = res.data?.profileImageUrl;
      if (url) {
        setSettings(prev => ({
          ...prev,
          profile: {
            ...prev.profile,
            avatarUrl: url,
          },
        }));
        setUploadStatus('success');
        setTimeout(() => setUploadStatus(''), 2000);
      }
    } catch (err) {
      console.error('Failed to upload profile picture:', err);
      setProfileError(err.response?.data?.message || 'Failed to upload profile picture.');
      setUploadStatus('');
    }
    e.target.value = '';
  };

  // Password Update Handler
  const handlePasswordUpdateClick = () => {
    // Validate password fields
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      alert('Please fill in all password fields');
      return;
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New password and confirm password do not match');
      return;
    }
    
    if (passwordData.newPassword.length < 8) {
      alert('Password must be at least 8 characters long');
      return;
    }
    
    // Show OTP modal for password update
    setShowPasswordOtpModal(true);
    setPasswordUpdateStatus('');
    setPasswordOtpCode(['', '', '', '', '', '']);
  };

  // Password OTP Handlers
  const handlePasswordOtpChange = (index, value) => {
    if (value.length <= 1) {
      const newOtp = [...passwordOtpCode];
      newOtp[index] = value;
      setPasswordOtpCode(newOtp);

      // Auto-focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`password-otp-${index + 1}`);
        if (nextInput) nextInput.focus();
      }
    }
  };

  const handlePasswordOtpSubmit = () => {
    setPasswordUpdateStatus('verifying');
    // Simulate OTP verification for password update
    setTimeout(() => {
      setPasswordUpdateStatus('verified');
      setPasswordOtpVerified(true);
      
      // Simulate password update API call
      setTimeout(() => {
        setShowPasswordOtpModal(false);
        setPasswordUpdateStatus('');
        setPasswordOtpCode(['', '', '', '', '', '']);
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        
        // Show success message
        setSaveStatus('success');
        setTimeout(() => setSaveStatus(''), 3000);
        
        alert('Password updated successfully!');
      }, 1500);
    }, 1500);
  };

  const handlePasswordOtpModalClose = () => {
    setShowPasswordOtpModal(false);
    setPasswordOtpCode(['', '', '', '', '', '']);
    setPasswordUpdateStatus('');
  };

  const renderProfileSection = () => (
    <div className="settings-section">
      <h2 className="section-title">
        <FaUser className="section-icon" />
        Profile Information
      </h2>
      
      <div className="profile-avatar-section">
        <div className="avatar-wrapper">
          {settings.profile.avatarUrl ? (
            <img src={settings.profile.avatarUrl} alt="Avatar" className="profile-avatar-img" />
          ) : (
            <div className="profile-avatar">{settings.profile.avatar}</div>
          )}
          <input
            type="file"
            ref={avatarInputRef}
            onChange={handleAvatarChange}
            accept="image/*"
            style={{ display: 'none' }}
          />
          <button 
            className={`change-avatar-btn ${uploadStatus}`}
            onClick={handleAvatarClick}
            disabled={uploadStatus === 'uploading'}
          >
            {uploadStatus === 'uploading' ? (
              <><FaSpinner className="spinner" /> Uploading...</>
            ) : uploadStatus === 'success' ? (
              <><FaCheckCircle /> Uploaded!</>
            ) : (
              <><FaCamera /> Change</>
            )}
          </button>
        </div>
        <div className="avatar-info">
          <h3>{settings.profile.name}</h3>
          <p><FaShieldAlt /> {settings.profile.role}</p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="form-group">
          <label><FaUser className="label-icon" /> Full Name</label>
          <input 
            type="text" 
            value={settings.profile.name}
            onChange={(e) => handleInputChange('profile', 'name', e.target.value)}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label><FaEnvelope className="label-icon" /> Email Address</label>
          <input 
            type="email" 
            value={settings.profile.email}
            onChange={(e) => handleInputChange('profile', 'email', e.target.value)}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label><FaPhone className="label-icon" /> Phone Number</label>
          <input 
            type="tel" 
            value={settings.profile.phone}
            onChange={(e) => handleInputChange('profile', 'phone', e.target.value)}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label><FaShieldAlt className="label-icon" /> Role</label>
          <input
            type="text"
            value={settings.profile.role}
            readOnly
            className="form-input"
          />
        </div>
      </div>
    </div>
  );

  const renderSecuritySection = () => (
    <div className="settings-section">
      <h2 className="section-title">
        <FaLock className="section-icon" />
        Security Settings
      </h2>

      <div className="password-section">
        <h3 className="group-title"><FaKey className="group-icon" /> Change Password</h3>
        <div className="settings-grid">
          <div className="form-group password-input-group">
            <label>Current Password</label>
            <div className="password-input-wrapper">
              <input 
                type={showCurrentPassword ? "text" : "password"} 
                className="form-input"
                value={passwordData.currentPassword}
                onChange={(e) => handlePasswordInputChange('currentPassword', e.target.value)}
              />
              <button 
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
          <div className="form-group password-input-group">
            <label>New Password</label>
            <div className="password-input-wrapper">
              <input 
                type={showNewPassword ? "text" : "password"} 
                className="form-input"
                value={passwordData.newPassword}
                onChange={(e) => handlePasswordInputChange('newPassword', e.target.value)}
              />
              <button 
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
          <div className="form-group password-input-group">
            <label>Confirm Password</label>
            <div className="password-input-wrapper">
              <input 
                type={showConfirmPassword ? "text" : "password"} 
                className="form-input"
                value={passwordData.confirmPassword}
                onChange={(e) => handlePasswordInputChange('confirmPassword', e.target.value)}
              />
              <button 
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
        </div>
        <button 
          className={`update-password-btn ${passwordUpdateStatus}`}
          onClick={handlePasswordUpdateClick}
          disabled={passwordUpdateStatus === 'verifying'}
        >
          {passwordUpdateStatus === 'verifying' ? (
            <><FaSpinner className="spinner" /> Updating...</>
          ) : (
            <><FaKey /> Update Password</>
          )}
        </button>
      </div>
    </div>
  );

  const renderPaymentSection = () => (
    <div className="settings-section">
      <h2 className="section-title">
        <FaCreditCard className="section-icon" />
        Payment Configuration
      </h2>

      <div className="settings-grid">
        <div className="form-group">
          <label><FaPercentage className="label-icon" /> Tax Rate (%)</label>
          <input 
            type="number" 
            value={settings.payment.taxRate}
            onChange={(e) => handleInputChange('payment', 'taxRate', e.target.value)}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label><FaFileInvoice className="label-icon" /> Invoice Prefix</label>
          <input 
            type="text" 
            value={settings.payment.invoicePrefix}
            onChange={(e) => handleInputChange('payment', 'invoicePrefix', e.target.value)}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label><FaCreditCard className="label-icon" /> Payment Gateway</label>
          <select 
            value={settings.payment.paymentGateway}
            onChange={(e) => handleInputChange('payment', 'paymentGateway', e.target.value)}
            className="form-select"
          >
            <option value="razorpay">Razorpay</option>
          </select>
          <p className="field-note">Only Razorpay is available</p>
        </div>

        <div className="toggle-item full-width">
          <label className="toggle-label">
            <span><FaFileInvoice /> Auto Generate Invoice</span>
            <div className="toggle-switch">
              <input 
                type="checkbox" 
                checked={settings.payment.autoInvoice}
                onChange={(e) => handleInputChange('payment', 'autoInvoice', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </div>
          </label>
        </div>
      </div>
    </div>
  );

  const renderActiveTab = () => {
    switch(activeTab) {
      case 'profile':
        return renderProfileSection();
      case 'security':
        return renderSecuritySection();
      case 'payment':
        return renderPaymentSection();
      default:
        return renderProfileSection();
    }
  };

  return (
    <div className="settings-container">
      {/* Header */}
      <div className="settings-header">
        <div className="settings-title-section">
          <h1 className="settings-title">SETTINGS</h1>
          <p className="settings-subtitle">Manage your application preferences</p>
        </div>
        <div className="header-actions">
          {profileError && (
            <span className="error-message" style={{ marginRight: 12 }}>
              {profileError}
            </span>
          )}
          <button 
            className={`save-btn ${saveStatus}`}
            onClick={handleSave}
            disabled={saveStatus === 'saving' || savingProfile || loadingProfile}
          >
            {saveStatus === 'saving' ? (
              <><FaSpinner className="spinner" /> Saving...</>
            ) : saveStatus === 'success' ? (
              <><FaCheckCircle /> Saved!</>
            ) : (
              <><FaSave /> Save Changes</>
            )}
          </button>
          <button className="reset-btn" onClick={handleReset}>
            <FaUndo /> Reset
          </button>
        </div>
      </div>

      {/* Settings Tabs */}
      <div className="settings-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-name">{tab.name}</span>
          </button>
        ))}
      </div>

      {/* Settings Content */}
      <div className="settings-content">
        {renderActiveTab()}
      </div>

      {/* OTP Verification Modal for Password Update */}
      {showPasswordOtpModal && (
        <div className="otp-modal-overlay">
          <div className="otp-modal">
            <div className="otp-modal-header">
              <h3><FaKey /> Verify Password Change</h3>
              <button onClick={handlePasswordOtpModalClose}>
                <FaTimes />
              </button>
            </div>
            
            <div className="otp-modal-body">
              <p>Enter the 6-digit OTP sent to your registered email/mobile</p>
              
              <div className="otp-inputs">
                {passwordOtpCode.map((digit, index) => (
                  <input
                    key={index}
                    id={`password-otp-${index}`}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handlePasswordOtpChange(index, e.target.value)}
                    disabled={passwordUpdateStatus === 'verifying' || passwordUpdateStatus === 'verified'}
                  />
                ))}
              </div>

              {passwordUpdateStatus === 'verifying' && (
                <p className="otp-verifying">
                  <FaSpinner className="spinner" /> Verifying...
                </p>
              )}

              {passwordUpdateStatus === 'verified' && (
                <p className="otp-verified">
                  <FaCheckCircle /> Verified! Updating password...
                </p>
              )}
            </div>

            <div className="otp-modal-footer">
              <button className="otp-cancel-btn" onClick={handlePasswordOtpModalClose}>
                Cancel
              </button>
              <button 
                className="otp-verify-btn"
                onClick={handlePasswordOtpSubmit}
                disabled={passwordOtpCode.some(d => !d) || passwordUpdateStatus === 'verifying' || passwordUpdateStatus === 'verified'}
              >
                {passwordUpdateStatus === 'verifying' ? 'Verifying...' : 'Verify & Update'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Save Status */}
      {saveStatus === 'success' && (
        <div className="global-save-success">
          <FaCheckCircle /> Settings saved successfully!
        </div>
      )}
    </div>
  );
};

export default Settings;