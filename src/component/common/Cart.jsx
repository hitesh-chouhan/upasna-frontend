import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaTimes } from "react-icons/fa";
import "../../assets/css/cart.css";
import axiosInstance from "../api/axiosinstance";

// Fallback images (used if API thumbnail is missing)
import image7 from "../../assets/image/image8.webp";
import image8 from "../../assets/image/image8.webp";
import image9 from "../../assets/image/image16.jpg";
import image10 from "../../assets/image/image3.png";

const getProductImageFallback = (productId) => {
  const imageMap = {
    1: image7,
    2: image8,
    3: image9,
    4: image10,
    default: image7,
  };
  return imageMap[productId] || imageMap.default;
};

const getDefaultPackSize = (productId) => {
  const sizeMap = {
    1: "500g",
    2: "250g",
    3: "1kg",
    4: "500ml",
    default: "500g",
  };
  return sizeMap[productId] || sizeMap.default;
};

const extractCartItems = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  const inner = payload.data ?? payload;
  const items = inner?.items;
  return Array.isArray(items) ? items : [];
};

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await axiosInstance.get("/cart");
      const items = extractCartItems(response.data);

      const mapped = items.map((row) => ({
        id: row.productId ?? row.product_id ?? row.id,
        name: row.name || "Product",
        image: row.thumbnail || row.thumbnail_url || getProductImageFallback(row.productId ?? row.product_id ?? row.id),
        price: Number(row.price ?? 0),
        quantity: Number(row.quantity ?? 1),
        stock: Number(row.stock ?? 10),
        packSize: getDefaultPackSize(row.productId ?? row.product_id ?? row.id),
      }));

      setCartItems(mapped);
      
      // Save to localStorage whenever cart is fetched
      if (mapped.length > 0) {
        localStorage.setItem("user_cart_items", JSON.stringify(mapped));
      } else {
        localStorage.removeItem("user_cart_items");
      }
    } catch (err) {
      console.error("Error fetching cart:", err);
      setCartItems([]);
      localStorage.removeItem("user_cart_items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    const item = cartItems.find((i) => i.id === productId);
    if (item && newQuantity > item.stock) {
      alert(`Only ${item.stock} items available in stock`);
      return;
    }

    setUpdating(true);
    // Optimistic UI
    const updatedItems = cartItems.map((i) => 
      i.id === productId ? { ...i, quantity: newQuantity } : i
    );
    setCartItems(updatedItems);
    
    // Update localStorage immediately for better UX
    localStorage.setItem("user_cart_items", JSON.stringify(updatedItems));
    
    try {
      await axiosInstance.put("/cart", { productId, quantity: newQuantity });
      await fetchCart(); // Refresh from server
      window.dispatchEvent(new Event("badgeUpdate"));
    } catch (err) {
      console.error("Error updating quantity:", err);
      await fetchCart(); // Revert to server state
      alert("Failed to update quantity. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  const removeItem = async (productId) => {
    setUpdating(true);
    try {
      await axiosInstance.delete(`/cart/${productId}`);
      const updatedItems = cartItems.filter((i) => i.id !== productId);
      setCartItems(updatedItems);
      
      // Update localStorage
      if (updatedItems.length > 0) {
        localStorage.setItem("user_cart_items", JSON.stringify(updatedItems));
      } else {
        localStorage.removeItem("user_cart_items");
      }
      
      window.dispatchEvent(new Event("badgeUpdate"));
    } catch (err) {
      console.error("Error removing item:", err);
      alert("Failed to remove item. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  const clearCart = async () => {
    if (cartItems.length === 0) return;
    if (!window.confirm("Clear your entire cart?")) return;

    setUpdating(true);
    try {
      await Promise.allSettled(cartItems.map((i) => axiosInstance.delete(`/cart/${i.id}`)));
      setCartItems([]);
      localStorage.removeItem("user_cart_items");
      window.dispatchEvent(new Event("badgeUpdate"));
    } catch (err) {
      console.error("Error clearing cart:", err);
    } finally {
      setUpdating(false);
    }
  };

  // Handle close
  const handleClose = () => {
    navigate(-1);
  };

  // Handle checkout - Save to localStorage and navigate
  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }
    
    // Double-check that items are saved to localStorage
    localStorage.setItem("user_cart_items", JSON.stringify(cartItems));
    
    // Navigate to checkout
    navigate('/checkout');
  };

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 0)), 0);
  const shipping = subtotal > 1000 ? 0 : 99;
  const tax = subtotal * 0.05;
  const total = subtotal + shipping + tax;

  // Loading state
  if (loading) {
    return (
      <section className="cart-section">
        <div className="cart-container">
          <button className="cart-close-btn" onClick={handleClose}>
            <FaTimes />
          </button>
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading your cart...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-section">
      <div className="cart-container">
        <button className="cart-close-btn" onClick={handleClose}>
          <FaTimes />
        </button>

        <h1 className="cart-title">Shopping Cart</h1>

        {/* Status Bar */}
        <div className="cart-status-bar" style={{
          background: '#e8f5e8',
          padding: '10px 15px',
          borderRadius: '5px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '14px'
        }}>
          <span>
            <strong>🛒 {cartItems.length}</strong> {cartItems.length === 1 ? 'item' : 'items'} in cart
          </span>
        </div>

        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <div className="empty-cart-icon">🛒</div>
            <p>Your cart is empty</p>
            <button onClick={() => navigate('/product')} className="cart-continue-btn">
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="cart-layout">
            {/* Cart Items */}
            <div className="cart-items-column">
              <div className="cart-items">
                {cartItems.map((item, index) => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-number">
                      <span className="item-circle">{index + 1}</span>
                    </div>
                    <div className="cart-item-image">
                      <img 
                        src={item.image} 
                        alt={item.name}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = image7;
                        }}
                      />
                    </div>
                    <div className="cart-item-details">
                      <h3 className="cart-item-name">{item.name}</h3>
                      <p className="cart-item-pack">Pack: {item.packSize}</p>
                      <div className="cart-item-price">₹{item.price?.toLocaleString('en-IN') || 0}</div>
                      {item.stock && item.stock < 5 && (
                        <p className="stock-warning">Only {item.stock} left!</p>
                      )}
                    </div>
                    <div className="cart-item-quantity">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="cart-qty-btn"
                        disabled={updating}
                      >
                        −
                      </button>
                      <span className="cart-qty-value">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="cart-qty-btn"
                        disabled={updating || item.quantity >= item.stock}
                      >
                        +
                      </button>
                    </div>
                    <div className="cart-item-total">
                      ₹{((item.price || 0) * item.quantity).toLocaleString('en-IN')}
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="cart-item-remove"
                      disabled={updating}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              
              <div className="cart-footer-actions">
                <button onClick={() => navigate('/product')} className="cart-continue-shopping">
                  ← Continue Shopping
                </button>
                {cartItems.length > 0 && (
                  <button onClick={clearCart} className="clear-cart-btn">
                    Clear Cart
                  </button>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="cart-summary">
              <h2 className="cart-summary-title">Order Summary</h2>
              
              <div className="cart-summary-row">
                <span>Subtotal ({cartItems.length} items)</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              
              <div className="cart-summary-row">
                <span>Shipping</span>
                <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
              </div>
              
              <div className="cart-summary-row">
                <span>Tax (5%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              
              <div className="cart-summary-row cart-summary-total">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>

              {subtotal < 1000 && (
                <p className="shipping-note">
                  Add ₹{(1000 - subtotal).toFixed(2)} more for free shipping
                </p>
              )}

              <button 
                className="cart-checkout-btn" 
                onClick={handleCheckout}
                disabled={updating}
              >
                {updating ? 'Updating...' : 'Proceed to Checkout'}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CartPage;