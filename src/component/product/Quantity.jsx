import React, { useState, useEffect } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa"; // Add heart icons
import "../../assets/css/quantity.css";

import productImage from "../../assets/image/image8.webp";

const ProductSelector = () => {
  const [selectedVariant, setSelectedVariant] = useState("cow");
  const [packSize, setPackSize] = useState("100g");
  const [quantity, setQuantity] = useState(1);
  const [isInWishlist, setIsInWishlist] = useState(false);

  const variants = [
    {
      id: "cow",
      label: "A2 Desi Cow Ghee",
      pricePerGram: 0.5,
      pricePerKg: 4500,
      image: productImage,
    },
    {
      id: "buffalo",
      label: "Buffalo Bilona Ghee",
      pricePerGram: 0.45,
      pricePerKg: 4000,
      image: productImage,
    },
    {
      id: "olive",
      label: "Olive Oil",
      pricePerGram: 0.6,
      pricePerKg: 5500,
      image: productImage,
    },
  ];

  const currentVariant = variants.find(v => v.id === selectedVariant);

  // Check if current product is in wishlist
  useEffect(() => {
    checkWishlistStatus();
  }, [selectedVariant, packSize]);

  const getPackSizeInGrams = (size) => {
    if (size === "1kg") return 1000;
    return parseInt(size);
  };

  const packGrams = getPackSizeInGrams(packSize);
  const totalPrice = currentVariant.pricePerGram * packGrams * quantity;

  // Generate unique product ID based on variant and pack size
  const getProductId = () => {
    return `${selectedVariant}-${packSize}`;
  };

  // Check if product is in wishlist
  const checkWishlistStatus = () => {
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    const productId = getProductId();
    const exists = wishlist.some(item => item.id === productId);
    setIsInWishlist(exists);
  };

  // Get current product details for wishlist
  const getCurrentProductDetails = () => {
    return {
      id: getProductId(),
      variantId: selectedVariant,
      variantName: currentVariant.label,
      packSize: packSize,
      quantity: quantity,
      price: totalPrice,
      pricePerGram: currentVariant.pricePerGram,
      image: currentVariant.image,
      name: currentVariant.label,
      addedAt: new Date().toISOString(),
    };
  };

  // Toggle wishlist
  const toggleWishlist = () => {
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    const productId = getProductId();
    const productDetails = getCurrentProductDetails();

    if (isInWishlist) {
      // Remove from wishlist
      const updatedWishlist = wishlist.filter(item => item.id !== productId);
      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
      setIsInWishlist(false);
    } else {
      // Add to wishlist
      const updatedWishlist = [...wishlist, productDetails];
      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
      setIsInWishlist(true);
    }
  };

  const handleVariantChange = (variantId) => {
    setSelectedVariant(variantId);
  };

  const handlePackSizeChange = (size) => {
    setPackSize(size);
  };

  const incrementQuantity = () => setQuantity(prev => prev + 1);
  const decrementQuantity = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

  // Add to Cart handler
  const handleAddToCart = () => {
    const productDetails = {
      variant: currentVariant.label,
      packSize,
      quantity,
      totalPrice: totalPrice.toFixed(2),
    };
    console.log("Added to cart:", productDetails);
    alert(`✅ Added to cart:\n${currentVariant.label}\nPack: ${packSize}\nQuantity: ${quantity}\nTotal: ₹${totalPrice.toFixed(2)}`);
  };

  // Buy Now handler
  const handleBuyNow = () => {
    const productDetails = {
      variant: currentVariant.label,
      packSize,
      quantity,
      totalPrice: totalPrice.toFixed(2),
    };
    console.log("Buy now:", productDetails);
    alert("🛒 Proceeding to checkout...");
  };

  return (
    <section className="product-selector-section">
      <div className="product-selector-container">
        {/* Left: Image */}
        <div className="product-selector-image-wrapper">
          <img src={productImage} alt="Product" className="product-selector-image" />
          
          {/* Wishlist Button on Image */}
          <button 
            className={`wishlist-image-btn ${isInWishlist ? 'active' : ''}`}
            onClick={toggleWishlist}
            title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
          >
            {isInWishlist ? <FaHeart /> : <FaRegHeart />}
          </button>
        </div>

        {/* Right: Details */}
        <div className="product-selector-details">
          <h2 className="product-selector-title">Premium Ghee & Oils</h2>
          <p className="product-selector-subtitle">100% Pure & Natural</p>

          {/* Rating */}
          <div className="product-selector-rating">
            {[...Array(5)].map((_, i) => (
              <span key={i} className={`product-selector-star ${i < 4 ? "filled" : ""}`}>★</span>
            ))}
            <span className="product-selector-rating-count">(128 reviews)</span>
          </div>

          {/* Price */}
          <div className="product-selector-price-wrapper">
            <span className="product-selector-current-price">₹{totalPrice.toFixed(2)}</span>
            <span className="product-selector-original-price">₹{(totalPrice * 1.2).toFixed(2)}</span>
            <span className="product-selector-discount">Save 20%</span>
          </div>

          {/* Variant Selector */}
          <div className="product-selector-variant">
            <label className="product-selector-label">Select Type:</label>
            <div className="product-selector-options">
              {variants.map(variant => (
                <button
                  key={variant.id}
                  className={`product-selector-option ${selectedVariant === variant.id ? "active" : ""}`}
                  onClick={() => handleVariantChange(variant.id)}
                >
                  {variant.label}
                </button>
              ))}
            </div>
          </div>

          {/* Pack Size Selector */}
          <div className="product-selector-pack">
            <label className="product-selector-label">Pack Size:</label>
            <div className="product-selector-pack-options">
              {["100g", "250g", "500g", "1kg"].map(size => (
                <button
                  key={size}
                  className={`product-selector-pack-option ${packSize === size ? "active" : ""}`}
                  onClick={() => handlePackSizeChange(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="product-selector-quantity">
            <label className="product-selector-label">Quantity (packs):</label>
            <div className="product-selector-quantity-controls">
              <button onClick={decrementQuantity} className="product-selector-quantity-btn">−</button>
              <span className="product-selector-quantity-value">{quantity}</span>
              <button onClick={incrementQuantity} className="product-selector-quantity-btn">+</button>
            </div>
          </div>

          {/* Buttons Row */}
          <div className="product-selector-buttons">
            <button className="product-selector-add-btn" onClick={handleAddToCart}>
              ADD TO CART
            </button>
            <button className="product-selector-buy-btn" onClick={handleBuyNow}>
              BUY NOW
            </button>
          </div>

          {/* Additional Info */}
          <div className="product-selector-meta">
            <p>Free shipping on orders above ₹500</p>
            <p>Cash on delivery available</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductSelector;