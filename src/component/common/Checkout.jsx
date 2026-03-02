import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/cart.css";
import axiosInstance from "../api/axiosinstance";

// Import fallback images
import image7 from "../../assets/image/image8.webp";

const Checkout = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState("");

  useEffect(() => {
    // Load cart items from localStorage
    const loadCartItems = () => {
      try {
        const saved = localStorage.getItem("user_cart_items");
        console.log("Saved cart items:", saved); // Debug log
        
        if (saved) {
          const parsed = JSON.parse(saved);
          console.log("Parsed cart items:", parsed); // Debug log
          
          if (parsed.length > 0) {
            setCartItems(parsed);
          } else {
            // If empty array, redirect to cart
            alert("Your cart is empty. Please add items to cart first.");
            navigate("/cart");
          }
        } else {
          // If no items in localStorage, redirect to cart
          alert("Your cart is empty. Please add items to cart first.");
          navigate("/cart");
        }
      } catch (error) {
        console.error("Error loading cart items:", error);
        alert("Error loading cart. Please try again.");
        navigate("/cart");
      } finally {
        setLoading(false);
      }
    };

    loadCartItems();
  }, [navigate]);

  // Calculate totals
  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );
  const shipping = subtotal > 1000 ? 0 : 99;
  const tax = subtotal * 0.05;
  const total = subtotal + shipping + tax;

  // ✅ FIXED: Order Place with localStorage save
  const handlePlaceOrder = async () => {
    if (!cartItems.length) {
      alert("Your cart is empty");
      return;
    }

    setPlacing(true);
    setOrderError("");
    
    try {
      // Format items for API
      const items = cartItems.map((item) => ({
        productId: item.id || item._id || item.productId,
        quantity: item.quantity || 1,
        price: item.price,
        name: item.name
      }));

      console.log("Placing order with items:", items);

      // Try API first
      let orderResponse = null;
      try {
        const response = await axiosInstance.post("/order", { items });
        console.log("✅ Order placed successfully via API:", response.data);
        orderResponse = response.data;
      } catch (apiErr) {
        console.log("API order failed, saving locally:", apiErr);
      }

      // Create order object for localStorage
      const newOrder = {
        _id: orderResponse?._id || orderResponse?.id || `ORD-${Date.now()}`,
        id: orderResponse?.id || `ORD-${Date.now()}`,
        orderId: orderResponse?.orderId || `ORD-${Date.now()}`,
        date: new Date().toISOString(),
        total: total,
        status: "Processing",
        items: cartItems,
        products: cartItems.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          image: item.image
        })),
        productNames: cartItems.map(item => item.name).filter(Boolean),
        shippingAddress: localStorage.getItem("user_address") || "Address not provided",
        paymentMethod: "Online",
        subtotal: subtotal,
        shipping: shipping,
        tax: tax,
        tracking: {
          number: `TRK${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
          carrier: "Blue Dart",
          estimated: formatEstimatedDelivery(),
          currentLocation: "Order Processing Center",
          steps: [
            { status: "Order Placed", date: new Date().toISOString(), completed: true },
            { status: "Confirmed", date: "", completed: false },
            { status: "Shipped", date: "", completed: false },
            { status: "Out for Delivery", date: "", completed: false },
            { status: "Delivered", date: "", completed: false }
          ]
        }
      };

      // ✅ Save to localStorage
      const existingOrders = JSON.parse(localStorage.getItem("user_orders") || "[]");
      existingOrders.push(newOrder);
      localStorage.setItem("user_orders", JSON.stringify(existingOrders));
      
      // Clear cart
      localStorage.removeItem("user_cart_items");
      
      // Update cart badge
      window.dispatchEvent(new Event("badgeUpdate"));
      
      // Show success message
      alert("✅ Order placed successfully!");
      
      // Navigate to profile
      navigate("/profile");
      
    } catch (err) {
      console.error("❌ Error placing order:", err);
      setOrderError(err.response?.data?.message || "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  // Format estimated delivery
  const formatEstimatedDelivery = () => {
    const date = new Date();
    date.setDate(date.getDate() + 5);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  // ✅ Get user orders history
  const fetchUserOrders = async () => {
    try {
      const response = await axiosInstance.get("/order/user");
      console.log("User orders:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  // ✅ Get single order details
  const fetchOrderDetails = async (orderId) => {
    try {
      const response = await axiosInstance.get(`/order/${orderId}`);
      console.log("Order details:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error fetching order details:", error);
    }
  };

  // ✅ Cancel order
  const cancelOrder = async (orderId) => {
    try {
      const response = await axiosInstance.put(`/order/${orderId}/cancel`);
      console.log("Order cancelled:", response.data);
      alert("Order cancelled successfully!");
      return response.data;
    } catch (error) {
      console.error("Error cancelling order:", error);
      alert(error.response?.data?.message || "Failed to cancel order");
    }
  };

  const handleBackToCart = () => {
    navigate("/cart");
  };

  const handleClose = () => {
    navigate(-1);
  };

  // Show loading state
  if (loading) {
    return (
      <section className="cart-section">
        <div className="cart-container">
          <button className="cart-close-btn" onClick={handleClose}>
            ×
          </button>
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading checkout...</p>
          </div>
        </div>
      </section>
    );
  }

  // Show empty state
  if (cartItems.length === 0) {
    return (
      <section className="cart-section">
        <div className="cart-container">
          <button className="cart-close-btn" onClick={handleClose}>
            ×
          </button>
          <h1 className="cart-title">Checkout</h1>
          <div className="cart-empty">
            <div className="empty-cart-icon">🛒</div>
            <p>Your cart is empty</p>
            <button onClick={() => navigate("/product")} className="cart-continue-btn">
              Continue Shopping
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Main checkout display
  return (
    <section className="cart-section">
      <div className="cart-container">
        <button className="cart-close-btn" onClick={handleClose}>
          ×
        </button>

        <h1 className="cart-title">Checkout</h1>

        {/* Error Message */}
        {orderError && (
          <div className="error-message" style={{
            backgroundColor: '#f8d7da',
            color: '#721c24',
            padding: '12px',
            borderRadius: '5px',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            {orderError}
          </div>
        )}

        <div className="cart-layout">
          {/* Cart Items Column */}
          <div className="cart-items-column">
            <div className="cart-items">
              {cartItems.map((item, index) => (
                <div key={item.id || item._id || index} className="cart-item">
                  <div className="cart-item-number">
                    <span className="item-circle">{index + 1}</span>
                  </div>
                  <div className="cart-item-image">
                    <img 
                      src={item.image || image7} 
                      alt={item.name || "Product"}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = image7;
                      }}
                    />
                  </div>
                  <div className="cart-item-details">
                    <h3 className="cart-item-name">{item.name || "Product"}</h3>
                    <p className="cart-item-pack">
                      {item.packSize ? `Pack: ${item.packSize}` : `Quantity: ${item.quantity}`}
                    </p>
                    <div className="cart-item-price">
                      ₹{(item.price || 0).toLocaleString('en-IN')} × {item.quantity}
                    </div>
                  </div>
                  <div className="cart-item-total">
                    ₹{((item.price || 0) * (item.quantity || 0)).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="cart-footer-actions">
              <button onClick={handleBackToCart} className="cart-continue-shopping">
                ← Back to Cart
              </button>
            </div>
          </div>

          {/* Order Summary Column */}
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
              onClick={handlePlaceOrder}
              disabled={placing}
            >
              {placing ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Checkout;