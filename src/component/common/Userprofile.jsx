import React, { useState } from "react";
import "../../assets/css/userprofile.css";
import { 
  FiEdit2, 
  FiMail, 
  FiPackage, 
  FiMapPin, 
  FiHome,
  FiPlus,
  FiX,
  FiSave,
  FiUser,
  FiPhone,
  FiMap,
  FiChevronRight,
  FiShoppingBag,
  FiCalendar,
  FiShoppingCart,
  FiTruck
} from "react-icons/fi";

const UserProfile = () => {
  // State for modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isNewAddressModalOpen, setIsNewAddressModalOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);

  // User data state
  const [userData, setUserData] = useState({
    name: "John",
    email: "alisha@email.com",
    phone: "+91 98765 43210",
    memberSince: "January 2025",
    avatar: "https://i.pravatar.cc/150?img=12"
  });

  // Addresses state
  const [addresses, setAddresses] = useState([
    {
      id: 1,
      type: "Home",
      address: "123 Main Street, Sector 15",
      city: "Noida",
      state: "Uttar Pradesh",
      pincode: "201301",
      country: "India",
      isDefault: true
    },
    {
      id: 2,
      type: "Office",
      address: "456 Business Hub, Sector 62",
      city: "Noida",
      state: "Uttar Pradesh",
      pincode: "201309",
      country: "India",
      isDefault: false
    }
  ]);

  // Form states
  const [editForm, setEditForm] = useState({
    name: userData.name,
    email: userData.email,
    phone: userData.phone
  });

  const [addressForm, setAddressForm] = useState({
    type: "Home",
    address: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    isDefault: false
  });

  // Handle edit profile
  const handleEditProfile = (e) => {
    e.preventDefault();
    setUserData({
      ...userData,
      name: editForm.name,
      email: editForm.email,
      phone: editForm.phone
    });
    setIsEditModalOpen(false);
  };

  // Handle add address
  const handleAddAddress = (e) => {
    e.preventDefault();
    const newAddress = {
      id: addresses.length + 1,
      ...addressForm
    };
    setAddresses([...addresses, newAddress]);
    setIsNewAddressModalOpen(false);
    resetAddressForm();
  };

  // Handle edit address
  const handleEditAddress = (e) => {
    e.preventDefault();
    const updatedAddresses = addresses.map(addr => 
      addr.id === selectedAddress.id ? { ...selectedAddress, ...addressForm } : addr
    );
    setAddresses(updatedAddresses);
    setIsAddressModalOpen(false);
    setSelectedAddress(null);
    resetAddressForm();
  };

  // Handle set default address
  const handleSetDefaultAddress = (addressId) => {
    const updatedAddresses = addresses.map(addr => ({
      ...addr,
      isDefault: addr.id === addressId
    }));
    setAddresses(updatedAddresses);
  };

  // Handle delete address
  const handleDeleteAddress = (addressId) => {
    if (window.confirm("Are you sure you want to delete this address?")) {
      setAddresses(addresses.filter(addr => addr.id !== addressId));
    }
  };

  // Reset address form
  const resetAddressForm = () => {
    setAddressForm({
      type: "Home",
      address: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
      isDefault: false
    });
  };

  // Open edit address modal
  const openEditAddressModal = (address) => {
    setSelectedAddress(address);
    setAddressForm({
      type: address.type,
      address: address.address,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      country: address.country,
      isDefault: address.isDefault
    });
    setIsAddressModalOpen(true);
  };

  return (
    <div className="user-profile-section">
      <div className="user-profile-container">

        {/* Profile Header */}
        <div className="user-profile-header">
          <div className="user-profile-info">
            <div className="user-profile-avatar-wrapper">
              <div className="user-profile-avatar">
                <img src={userData.avatar} alt={userData.name} />
              </div>
              <button className="user-profile-avatar-edit">
                <FiEdit2 />
              </button>
            </div>
            <div className="user-profile-details">
              <h2>{userData.name}</h2>
              <p className="user-profile-email">
                <FiMail className="user-profile-icon" />
                {userData.email}
              </p>
              <div className="user-profile-meta">
                
                <span className="user-profile-joined">
                  <FiCalendar /> Member since {userData.memberSince}
                </span>
              </div>
            </div>
          </div>

          <button 
            className="user-profile-edit-btn"
            onClick={() => setIsEditModalOpen(true)}
          >
            <FiEdit2 /> Edit Profile
          </button>
        </div>

        {/* Stats Section - Removed Wishlist */}
        <div className="user-profile-stats">
          <div className="user-profile-stat-card">
            <FiShoppingBag className="user-profile-stat-icon" />
            <div>
              <h3>12</h3>
              <p>Total Orders</p>
            </div>
          </div>
          <div className="user-profile-stat-card">
            <FiShoppingCart className="user-profile-stat-icon" />
            <div>
              <h3>60</h3>
              <p>Add to Cart</p>
            </div>
          </div>
          <div className="user-profile-stat-card">
            <FiMapPin className="user-profile-stat-icon" />
            <div>
              <h3>{addresses.length}</h3>
              <p>Saved Addresses</p>
            </div>
          </div>
        </div>

        {/* Orders Section */}
        <div className="user-profile-card">
          <div className="user-profile-card-header">
            <h3>
              <FiPackage className="user-profile-card-icon" />
              Recent Orders
            </h3>
            <button className="user-profile-view-all">
              View All <FiChevronRight />
            </button>
          </div>

          <div className="user-profile-orders-list">
            <div className="user-profile-order">
              <div className="user-profile-order-info">
                <div className="user-profile-order-icon">
                  <FiPackage />
                </div>
                <div className="user-profile-order-details">
                  <h4>A2 Cow Ghee</h4>
                  <p className="user-profile-order-id">Order #ORD-2026-001</p>
                </div>
                <div className="user-profile-order-meta">
                  <span className="user-profile-order-status delivered">
                    Delivered
                  </span>
                  <span className="user-profile-order-date">
                    <FiCalendar /> 12 Feb 2026
                  </span>
                </div>
              </div>
              <div className="user-profile-order-actions">
                <span className="user-profile-order-amount">₹ 3,999</span>
                <button className="user-profile-order-view">
                  View <FiChevronRight />
                </button>
              </div>
            </div>

            <div className="user-profile-order">
              <div className="user-profile-order-info">
                <div className="user-profile-order-icon">
                  <FiTruck />
                </div>
                <div className="user-profile-order-details">
                  <h4>Olive Oil</h4>
                  <p className="user-profile-order-id">Order #ORD-2026-002</p>
                </div>
                <div className="user-profile-order-meta">
                  <span className="user-profile-order-status delivered">
                    Delivered
                  </span>
                  <span className="user-profile-order-date">
                    <FiCalendar /> 02 Feb 2026
                  </span>
                </div>
              </div>
              <div className="user-profile-order-actions">
                <span className="user-profile-order-amount">₹ 12,999</span>
                <button className="user-profile-order-view">
                  View <FiChevronRight />
                </button>
              </div>
            </div>

            <div className="user-profile-order">
              <div className="user-profile-order-info">
                <div className="user-profile-order-icon">
                  <FiShoppingBag />
                </div>
                <div className="user-profile-order-details">
                  <h4>Ghee</h4>
                  <p className="user-profile-order-id">Order #ORD-2026-003</p>
                </div>
                <div className="user-profile-order-meta">
                  <span className="user-profile-order-status processing">
                    Processing
                  </span>
                  <span className="user-profile-order-date">
                    <FiCalendar /> 28 Jan 2026
                  </span>
                </div>
              </div>
              <div className="user-profile-order-actions">
                <span className="user-profile-order-amount">₹ 4,599</span>
                <button className="user-profile-order-view">
                  View <FiChevronRight />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Addresses Section */}
        <div className="user-profile-card">
          <div className="user-profile-card-header">
            <h3>
              <FiHome className="user-profile-card-icon" />
              Saved Addresses
            </h3>
            <button 
              className="user-profile-add-btn"
              onClick={() => setIsNewAddressModalOpen(true)}
            >
              <FiPlus /> Add New
            </button>
          </div>

          <div className="user-profile-addresses-grid">
            {addresses.map((address) => (
              <div 
                key={address.id} 
                className={`user-profile-address-card ${address.isDefault ? 'default' : ''}`}
              >
                {address.isDefault && (
                  <span className="user-profile-address-default-badge">Default</span>
                )}
                <div className="user-profile-address-header">
                  <span className="user-profile-address-type">
                    {address.type === "Home" ? <FiHome /> : <FiMapPin />}
                    {address.type}
                  </span>
                </div>
                <div className="user-profile-address-content">
                  <p>{address.address}</p>
                  <p>{address.city}, {address.state}</p>
                  <p>{address.country} - {address.pincode}</p>
                </div>
                <div className="user-profile-address-footer">
                  <button 
                    className="user-profile-address-edit"
                    onClick={() => openEditAddressModal(address)}
                  >
                    <FiEdit2 /> Edit
                  </button>
                  {!address.isDefault && (
                    <>
                      <button 
                        className="user-profile-address-set-default"
                        onClick={() => handleSetDefaultAddress(address.id)}
                      >
                        Set as Default
                      </button>
                      <button 
                        className="user-profile-address-delete"
                        onClick={() => handleDeleteAddress(address.id)}
                      >
                        <FiX />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="user-profile-modal-overlay" onClick={() => setIsEditModalOpen(false)}>
          <div className="user-profile-modal" onClick={e => e.stopPropagation()}>
            <div className="user-profile-modal-header">
              <h3>Edit Profile</h3>
              <button 
                className="user-profile-modal-close"
                onClick={() => setIsEditModalOpen(false)}
              >
                <FiX />
              </button>
            </div>
            <form onSubmit={handleEditProfile}>
              <div className="user-profile-modal-body">
                <div className="user-profile-form-group">
                  <label>
                    <FiUser /> Full Name
                  </label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div className="user-profile-form-group">
                  <label>
                    <FiMail /> Email Address
                  </label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    placeholder="Enter your email"
                    required
                  />
                </div>
                <div className="user-profile-form-group">
                  <label>
                    <FiPhone /> Phone Number
                  </label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                    placeholder="Enter your phone number"
                    required
                  />
                </div>
              </div>
              <div className="user-profile-modal-footer">
                <button 
                  type="button" 
                  className="user-profile-modal-cancel"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="user-profile-modal-save">
                  <FiSave /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Address Modal */}
      {isAddressModalOpen && (
        <div className="user-profile-modal-overlay" onClick={() => setIsAddressModalOpen(false)}>
          <div className="user-profile-modal" onClick={e => e.stopPropagation()}>
            <div className="user-profile-modal-header">
              <h3>Edit Address</h3>
              <button 
                className="user-profile-modal-close"
                onClick={() => setIsAddressModalOpen(false)}
              >
                <FiX />
              </button>
            </div>
            <form onSubmit={handleEditAddress}>
              <div className="user-profile-modal-body">
                <div className="user-profile-form-group">
                  <label>Address Type</label>
                  <div className="user-profile-address-type-selector">
                    {['Home', 'Office', 'Other'].map(type => (
                      <button
                        key={type}
                        type="button"
                        className={`user-profile-type-btn ${addressForm.type === type ? 'active' : ''}`}
                        onClick={() => setAddressForm({...addressForm, type})}
                      >
                        {type === 'Home' && <FiHome />}
                        {type === 'Office' && <FiMapPin />}
                        {type === 'Other' && <FiMap />}
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="user-profile-form-group">
                  <label>Street Address</label>
                  <textarea
                    value={addressForm.address}
                    onChange={(e) => setAddressForm({...addressForm, address: e.target.value})}
                    placeholder="Enter your street address"
                    rows="2"
                    required
                  />
                </div>
                <div className="user-profile-form-row">
                  <div className="user-profile-form-group">
                    <label>City</label>
                    <input
                      type="text"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({...addressForm, city: e.target.value})}
                      placeholder="City"
                      required
                    />
                  </div>
                  <div className="user-profile-form-group">
                    <label>State</label>
                    <input
                      type="text"
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({...addressForm, state: e.target.value})}
                      placeholder="State"
                      required
                    />
                  </div>
                </div>
                <div className="user-profile-form-row">
                  <div className="user-profile-form-group">
                    <label>Pincode</label>
                    <input
                      type="text"
                      value={addressForm.pincode}
                      onChange={(e) => setAddressForm({...addressForm, pincode: e.target.value})}
                      placeholder="Pincode"
                      required
                    />
                  </div>
                  <div className="user-profile-form-group">
                    <label>Country</label>
                    <input
                      type="text"
                      value={addressForm.country}
                      onChange={(e) => setAddressForm({...addressForm, country: e.target.value})}
                      placeholder="Country"
                      required
                    />
                  </div>
                </div>
                <div className="user-profile-form-group checkbox">
                  <label>
                    <input
                      type="checkbox"
                      checked={addressForm.isDefault}
                      onChange={(e) => setAddressForm({...addressForm, isDefault: e.target.checked})}
                    />
                    Set as default address
                  </label>
                </div>
              </div>
              <div className="user-profile-modal-footer">
                <button 
                  type="button" 
                  className="user-profile-modal-cancel"
                  onClick={() => setIsAddressModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="user-profile-modal-save">
                  <FiSave /> Update Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Address Modal */}
      {isNewAddressModalOpen && (
        <div className="user-profile-modal-overlay" onClick={() => setIsNewAddressModalOpen(false)}>
          <div className="user-profile-modal" onClick={e => e.stopPropagation()}>
            <div className="user-profile-modal-header">
              <h3>Add New Address</h3>
              <button 
                className="user-profile-modal-close"
                onClick={() => setIsNewAddressModalOpen(false)}
              >
                <FiX />
              </button>
            </div>
            <form onSubmit={handleAddAddress}>
              <div className="user-profile-modal-body">
                <div className="user-profile-form-group">
                  <label>Address Type</label>
                  <div className="user-profile-address-type-selector">
                    {['Home', 'Office', 'Other'].map(type => (
                      <button
                        key={type}
                        type="button"
                        className={`user-profile-type-btn ${addressForm.type === type ? 'active' : ''}`}
                        onClick={() => setAddressForm({...addressForm, type})}
                      >
                        {type === 'Home' && <FiHome />}
                        {type === 'Office' && <FiMapPin />}
                        {type === 'Other' && <FiMap />}
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="user-profile-form-group">
                  <label>Street Address</label>
                  <textarea
                    value={addressForm.address}
                    onChange={(e) => setAddressForm({...addressForm, address: e.target.value})}
                    placeholder="Enter your street address"
                    rows="2"
                    required
                  />
                </div>
                <div className="user-profile-form-row">
                  <div className="user-profile-form-group">
                    <label>City</label>
                    <input
                      type="text"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({...addressForm, city: e.target.value})}
                      placeholder="City"
                      required
                    />
                  </div>
                  <div className="user-profile-form-group">
                    <label>State</label>
                    <input
                      type="text"
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({...addressForm, state: e.target.value})}
                      placeholder="State"
                      required
                    />
                  </div>
                </div>
                <div className="user-profile-form-row">
                  <div className="user-profile-form-group">
                    <label>Pincode</label>
                    <input
                      type="text"
                      value={addressForm.pincode}
                      onChange={(e) => setAddressForm({...addressForm, pincode: e.target.value})}
                      placeholder="Pincode"
                      required
                    />
                  </div>
                  <div className="user-profile-form-group">
                    <label>Country</label>
                    <input
                      type="text"
                      value={addressForm.country}
                      onChange={(e) => setAddressForm({...addressForm, country: e.target.value})}
                      placeholder="Country"
                      required
                    />
                  </div>
                </div>
                <div className="user-profile-form-group checkbox">
                  <label>
                    <input
                      type="checkbox"
                      checked={addressForm.isDefault}
                      onChange={(e) => setAddressForm({...addressForm, isDefault: e.target.checked})}
                    />
                    Set as default address
                  </label>
                </div>
              </div>
              <div className="user-profile-modal-footer">
                <button 
                  type="button" 
                  className="user-profile-modal-cancel"
                  onClick={() => setIsNewAddressModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="user-profile-modal-save">
                  <FiSave /> Add Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;