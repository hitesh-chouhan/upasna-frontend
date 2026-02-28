import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/cart.css";
import axiosInstance from "../api/axiosinstance";

const Checkout = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("user_cart_items");
    if (saved) {
      try {
        setCartItems(JSON.parse(saved));
      } catch {
        setCartItems([]);
      }
    }
  }, []);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
    0
  );
  const shipping = subtotal > 1000 ? 0 : 99;
  const tax = subtotal * 0.05;
  const total = subtotal + shipping + tax;

  const handlePlaceOrder = async () => {
    if (!cartItems.length) {
      alert("Your cart is empty");
      return;
    }

    setPlacing(true);
    try {
      const items = cartItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity || 1,
      }));

      const res = await axiosInstance.post("/order", { items });
      console.log("Order placed:", res.data);
      alert("Order placed successfully!");

      localStorage.removeItem("user_cart_items");
      window.dispatchEvent(new Event("badgeUpdate"));
      navigate("/profile");
    } catch (err) {
      console.error("Error placing order:", err);
      alert(err.response?.data?.message || "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  const handleBackToCart = () => {
    navigate("/cart");
  };

  return (
    <section className="cart-section">
      <div className="cart-container">
        <button className="cart-close-btn" onClick={handleBackToCart}>
          ×
        </button>

        <h1 className="cart-title">Checkout</h1>

        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <div className="empty-cart-icon">🛒</div>
            <p>Your cart is empty</p>
            <button onClick={() => navigate("/product")} className="cart-continue-btn">
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items-column">
              <div className="cart-items">
                {cartItems.map((item, index) => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-number">
                      <span className="item-circle">{index + 1}</span>
                    </div>
                    <div className="cart-item-details">
                      <h3 className="cart-item-name">{item.name}</h3>
                      <p className="cart-item-pack">Qty: {item.quantity}</p>
                      <div className="cart-item-price">
                        ₹{((item.price || 0) * (item.quantity || 0)).toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="cart-summary">
              <h2 className="cart-summary-title">Order Summary</h2>
              <div className="cart-summary-row">
                <span>Subtotal ({cartItems.length} items)</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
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

              <button
                className="cart-checkout-btn"
                onClick={handlePlaceOrder}
                disabled={placing}
              >
                {placing ? "Placing..." : "Place Order"}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Checkout;

