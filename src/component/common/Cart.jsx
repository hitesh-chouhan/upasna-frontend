import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load cart on mount - FIXED: use correct localStorage key
  useEffect(() => {
    loadCart();
    
    // Listen for cart updates
    window.addEventListener('storage', loadCart);
    return () => window.removeEventListener('storage', loadCart);
  }, []);

  const loadCart = () => {
    try {
      // ✅ FIXED: Use "user_cart_items" instead of "cart"
      const saved = localStorage.getItem("user_cart_items");
      console.log("📦 Loading cart from localStorage:", saved);
      
      if (saved) {
        const items = JSON.parse(saved);
        console.log("✅ Parsed cart items:", items);
        setCartItems(items);
      } else {
        console.log("⚠️ No cart items found");
        setCartItems([]);
      }
    } catch (error) {
      console.error("❌ Error loading cart:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    const updated = cartItems.map(item => 
      item.id === itemId ? { ...item, quantity: newQuantity } : item
    );
    
    setCartItems(updated);
    // ✅ FIXED: Use same key
    localStorage.setItem("user_cart_items", JSON.stringify(updated));
  };

  const removeItem = (itemId) => {
    const updated = cartItems.filter(item => item.id !== itemId);
    setCartItems(updated);
    // ✅ FIXED: Use same key
    localStorage.setItem("user_cart_items", JSON.stringify(updated));
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert("Cart is empty");
      return;
    }
    navigate('/checkout');
  };

  // Calculate total
  const subtotal = cartItems.reduce((sum, item) => 
    sum + (Number(item.price) * Number(item.quantity)), 0
  );

  if (loading) {
    return (
      <div style={{ 
        padding: '40px', 
        textAlign: 'center',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div className="loading-spinner">Loading cart...</div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '20px', 
      maxWidth: '800px', 
      margin: '0 auto',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ marginBottom: '20px' }}>Shopping Cart</h1>
      
      {cartItems.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          background: '#f9f9f9',
          borderRadius: '8px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>🛒</div>
          <p style={{ fontSize: '18px', color: '#666', marginBottom: '20px' }}>
            Your cart is empty
          </p>
          <button 
            onClick={() => navigate('/product')}
            style={{
              background: '#007bff',
              color: 'white',
              border: 'none',
              padding: '12px 30px',
              borderRadius: '5px',
              fontSize: '16px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.background = '#0056b3'}
            onMouseLeave={(e) => e.target.style.background = '#007bff'}
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <>
          {/* Cart Items */}
          {cartItems.map((item, index) => (
            <div key={item.id} style={{
              border: '1px solid #ddd',
              padding: '15px',
              marginBottom: '10px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '15px',
              background: 'white',
              boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
            }}>
              <div style={{ 
                width: '30px', 
                height: '30px', 
                background: '#f0f0f0',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold'
              }}>
                {index + 1}
              </div>
              <div>
                <img 
                  src={item.image} 
                  alt={item.name}
                  style={{ 
                    width: '60px', 
                    height: '60px', 
                    objectFit: 'cover',
                    borderRadius: '5px'
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/60';
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '16px' }}>{item.name}</h3>
                <p style={{ margin: '0 0 3px 0', color: '#666', fontSize: '14px' }}>
                  Pack: {item.packSize || '500g'}
                </p>
                <p style={{ margin: 0, color: '#28a745', fontWeight: 'bold' }}>
                  ₹{Number(item.price).toLocaleString('en-IN')}
                </p>
              </div>
              <div style={{ 
                display: 'flex', 
                gap: '10px', 
                alignItems: 'center',
                background: '#f5f5f5',
                padding: '5px',
                borderRadius: '5px'
              }}>
                <button 
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  style={{
                    width: '30px',
                    height: '30px',
                    background: 'white',
                    border: '1px solid #ddd',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '16px',
                    fontWeight: 'bold'
                  }}
                >−</button>
                <span style={{ minWidth: '30px', textAlign: 'center' }}>{item.quantity}</span>
                <button 
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  style={{
                    width: '30px',
                    height: '30px',
                    background: 'white',
                    border: '1px solid #ddd',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '16px',
                    fontWeight: 'bold'
                  }}
                >+</button>
              </div>
              <div style={{ 
                fontWeight: 'bold', 
                minWidth: '80px',
                textAlign: 'right'
              }}>
                ₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}
              </div>
              <button 
                onClick={() => removeItem(item.id)}
                style={{
                  width: '30px',
                  height: '30px',
                  background: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Remove item"
              >
                ×
              </button>
            </div>
          ))}
          
          {/* Order Summary */}
          <div style={{
            marginTop: '20px',
            padding: '20px',
            background: '#f8f9fa',
            borderRadius: '8px',
            border: '1px solid #ddd'
          }}>
            <h3 style={{ marginBottom: '15px' }}>Order Summary</h3>
            
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              marginBottom: '10px'
            }}>
              <span>Subtotal ({cartItems.length} items)</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              marginBottom: '10px',
              color: '#666'
            }}>
              <span>Shipping</span>
              <span>Free</span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              marginBottom: '15px',
              paddingTop: '10px',
              borderTop: '1px solid #ddd',
              fontWeight: 'bold',
              fontSize: '18px'
            }}>
              <span>Total</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            
            <button 
              onClick={handleCheckout}
              style={{
                width: '100%',
                padding: '15px',
                background: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.target.style.background = '#218838'}
              onMouseLeave={(e) => e.target.style.background = '#28a745'}
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default CartPage;