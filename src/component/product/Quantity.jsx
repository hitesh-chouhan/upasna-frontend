import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/quantity.css";
import productImage from "../../assets/image/image8.webp";

const ProductSelector = () => {
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [selectedPackSize, setSelectedPackSize] = useState("500g"); // State for selected pack size
  const [message, setMessage] = useState("");

  // Product with multiple pack sizes
  const product = {
    id: "prod_001",
    name: "A2 Desi Cow Ghee",
    basePrice: 450, // Price for 500g
    image: productImage,
    packSizes: {
      "250g": 250,
      "500g": 450,
      "1kg": 850
    }
  };

  // Get current price based on selected pack size
  const getCurrentPrice = () => {
    return product.packSizes[selectedPackSize] || product.basePrice;
  };

  const addToCart = () => {
    try {
      const existingCart = localStorage.getItem("cart");
      console.log("Existing cart:", existingCart);
      
      let cart = [];
      if (existingCart) {
        cart = JSON.parse(existingCart);
      }
      
      const newItem = {
        id: product.id + Date.now(),
        productId: product.id,
        name: product.name,
        price: getCurrentPrice(),
        quantity: quantity,
        image: product.image,
        packSize: selectedPackSize
      };
      
      cart.push(newItem);
      localStorage.setItem("cart", JSON.stringify(cart));
      
      const savedCart = localStorage.getItem("cart");
      console.log("Saved cart:", JSON.parse(savedCart));
      
      setMessage(`✅ ${quantity} ${selectedPackSize} added to cart!`);
      window.dispatchEvent(new Event("storage"));
      
      setTimeout(() => setMessage(""), 3000);
      
    } catch (error) {
      console.error("Error:", error);
      setMessage("❌ Error adding to cart");
    }
  };

  const buyNow = () => {
    localStorage.setItem("cart", JSON.stringify([]));
    
    const newItem = {
      id: product.id + Date.now(),
      productId: product.id,
      name: product.name,
      price: getCurrentPrice(),
      quantity: quantity,
      image: product.image,
      packSize: selectedPackSize
    };
    
    localStorage.setItem("cart", JSON.stringify([newItem]));
    navigate('/checkout');
  };

  // Handle pack size click
  const handlePackSizeClick = (size) => {
    setSelectedPackSize(size);
    // Optional: Show message when pack size changes
    console.log(`Pack size changed to: ${size}, Price: ₹${product.packSizes[size]}`);
  };

  const currentPrice = getCurrentPrice();

  return (
    <section className="product-selector-section">
      <div className="product-selector-container">
        {/* Left Side - Image */}
        <div className="product-selector-image-wrapper">
          <img 
            src={productImage} 
            alt={product.name} 
            className="product-selector-image" 
          />
        </div>

        {/* Right Side - Details */}
        <div className="product-selector-details">
          <h2 className="product-selector-title">{product.name}</h2>
          <p className="product-selector-subtitle">100% Pure & Natural</p>

          {/* Rating */}
          <div className="product-selector-rating">
            {[...Array(5)].map((_, i) => (
              <span key={i} className={`product-selector-star ${i < 4 ? "filled" : ""}`}>★</span>
            ))}
            <span className="product-selector-rating-count">(128 reviews)</span>
          </div>

          {/* Price - Updates based on pack size */}
          <div className="product-selector-price-wrapper">
            <span className="product-selector-current-price">₹{currentPrice}</span>
            <span className="product-selector-original-price">₹{(currentPrice * 1.2).toFixed(2)}</span>
            <span className="product-selector-discount">Save 20%</span>
          </div>

          {/* Pack Size - Clickable */}
          <div className="product-selector-pack">
            <label className="product-selector-label">Pack Size:</label>
            <div className="product-selector-pack-options">
              {Object.keys(product.packSizes).map(size => (
                <button
                  key={size}
                  className={`product-selector-pack-option ${selectedPackSize === size ? "active" : ""}`}
                  onClick={() => handlePackSizeClick(size)}
                >
                  {size} <span style={{ fontSize: '12px', opacity: 0.8 }}>₹{product.packSizes[size]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="product-selector-quantity">
            <label className="product-selector-label">Quantity:</label>
            <div className="product-selector-quantity-controls">
              <button 
                onClick={() => setQuantity(q => Math.max(1, q-1))}
                className="product-selector-quantity-btn"
              >−</button>
              <span className="product-selector-quantity-value">{quantity}</span>
              <button 
                onClick={() => setQuantity(q => q+1)}
                className="product-selector-quantity-btn"
              >+</button>
            </div>
          </div>

          {/* Message */}
          {message && (
            <div className={`product-selector-message ${message.includes('✅') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          {/* Buttons */}
          <div className="product-selector-buttons">
            <button 
              onClick={addToCart}
              className="product-selector-add-btn"
            >
              ADD TO CART
            </button>
            
            <button 
              onClick={buyNow}
              className="product-selector-buy-btn"
            >
              BUY NOW
            </button>
          </div>

          {/* Meta Info */}
          <div className="product-selector-meta">
            <p>Free shipping on orders above ₹500</p>
            <p>Cash on delivery available</p>
            <p>100% pure & natural product</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductSelector;