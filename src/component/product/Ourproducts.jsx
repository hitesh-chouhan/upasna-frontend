import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/trendingproduct.css";

// Import ALL images (keep as fallback)
import image7 from "../../assets/image/image8.webp";
import image8 from "../../assets/image/image8.webp";
import image9 from "../../assets/image/image16.jpg";
import image10 from "../../assets/image/image3.png";

import axiosInstance from "../api/axiosinstance";

const StarRating = ({ rating }) => {
  const stars = Array(5).fill(0).map((_, i) => (
    <span key={i} className={`trending-product-star ${i < rating ? "filled" : ""}`}>★</span>
  ));
  const reviewCount = 50 + ((rating * 31) % 151);
  return (
    <div className="trending-product-rating">
      {stars}
      <span className="trending-product-rating-count">({reviewCount})</span>
    </div>
  );
};

const TrendingProducts = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const allImages = [image7, image8, image9, image10];

  // Fallback products with SAME IMAGES as before
  const fallbackProducts = [
    { 
      id: 1, 
      productId: 1, 
      image: image7, 
      name: "A2 Desi Cow Bilona Ghee", 
      price: 4975, 
      originalPrice: 5499, 
      badge: "Bestseller", 
      rating: 5, 
      stock: 10,
      packSize: "500g"
    },
    { 
      id: 2, 
      productId: 2, 
      image: image8, 
      name: "Upasana Buffalo Bilona Ghee", 
      price: 2225, 
      originalPrice: 2499, 
      badge: "New", 
      rating: 4, 
      stock: 8,
      packSize: "500g"
    },
    { 
      id: 3, 
      productId: 3, 
      image: image9, 
      name: "UPASANA Olive Oil", 
      price: 1225, 
      originalPrice: 1399, 
      badge: "Bestseller", 
      rating: 5, 
      stock: 15,
      packSize: "500ml"
    },
    { 
      id: 4, 
      productId: 4, 
      image: image10, 
      name: "UPASANA Cold Pressed Oil", 
      price: 1225, 
      originalPrice: 1399, 
      badge: "New", 
      rating: 4, 
      stock: 12,
      packSize: "500ml"
    },
  ];

  // Fetch products from API
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log("Fetching products from API...");
      const response = await axiosInstance.get('/product/');
      
      console.log("API Response:", response.data);

      // Check the actual API response structure
      // The API returns { success: true, count: 2, products: [...] }
      if (response.data && response.data.success && response.data.products) {
        // Map API response but PRESERVE the same images from fallback
        const apiProducts = response.data.products.map((product, index) => {
          // Use the SAME images from fallback based on index
          const fallbackImage = fallbackProducts[index % fallbackProducts.length]?.image || allImages[index % allImages.length];
          
          return {
            id: product.id || index + 1,
            productId: product.id || index + 1,
            // ✅ USE FALLBACK IMAGES instead of API thumbnailUrl
            image: fallbackImage,
            name: product.name || "Product Name",
            price: product.price || 0,
            // Calculate original price as 20% higher
            originalPrice: product.price ? Math.round(product.price * 1.2) : 0,
            // Assign badges based on index to match fallback pattern
            badge: index === 0 ? "Bestseller" : (index === 1 ? "New" : (index === 2 ? "Bestseller" : "New")),
            // Default rating
            rating: index === 0 ? 5 : (index === 1 ? 4 : (index === 2 ? 5 : 4)),
            stock: product.stock || 10,
            // Pack sizes from fallback
            packSize: index === 0 ? "500g" : (index === 1 ? "500g" : (index === 2 ? "500ml" : "500ml")),
            description: product.description || "",
            category: product.category || ""
          };
        });

        console.log("Mapped products with same images:", apiProducts);
        setProducts(apiProducts);
      } else {
        console.log("No data in response, using fallback products");
        setProducts(fallbackProducts);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setError(error.message || "Failed to fetch products");
      // Use fallback products on error
      setProducts(fallbackProducts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const formatPriceDisplay = (price) => {
    const numPrice = Number(price);
    return `₹${numPrice.toLocaleString('en-IN')}`;
  };

  const handleAddToCart = (item) => {
    try {
      console.log("🔵 Adding to cart:", item);
      
      const token = localStorage.getItem("token") || localStorage.getItem("adminToken");
      if (!token) {
        navigate("/login");
        return;
      }

      // Create cart item
      const cartItem = {
        id: item.productId,
        productId: item.productId,
        name: item.name,
        price: Number(item.price),
        quantity: 1,
        image: item.image,
        packSize: item.packSize || "500g",
        stock: item.stock || 10
      };

      console.log("1️⃣ Cart item:", cartItem);

      // Get existing cart
      const existingCart = JSON.parse(localStorage.getItem("user_cart_items") || "[]");
      console.log("2️⃣ Existing cart:", existingCart);

      // Check if item exists
      const existingIndex = existingCart.findIndex(p => p.productId === item.productId);
      console.log("3️⃣ Existing index:", existingIndex);

      let updatedCart;
      if (existingIndex >= 0) {
        existingCart[existingIndex].quantity += 1;
        updatedCart = existingCart;
        console.log("4️⃣ Updated quantity for:", existingCart[existingIndex]);
      } else {
        updatedCart = [...existingCart, cartItem];
        console.log("4️⃣ Added new item");
      }

      // Save to localStorage
      localStorage.setItem("user_cart_items", JSON.stringify(updatedCart));
      console.log("5️⃣ Saved to localStorage:", updatedCart);

      // Verify save
      const savedCart = localStorage.getItem("user_cart_items");
      console.log("6️⃣ Verified storage:", JSON.parse(savedCart));

      // Update badge
      window.dispatchEvent(new Event("badgeUpdate"));
      
      // Show message
      alert(`✅ ${item.name} added to cart!`);

      // Navigate to cart
      navigate('/cart');

    } catch (error) {
      console.error("❌ Error:", error);
      alert("Failed to add item to cart. Please try again.");
    }
  };

  const handleBuyNow = (item) => {
    const token = localStorage.getItem("token") || localStorage.getItem("adminToken");
    if (!token) {
      navigate("/login");
      return;
    }

    // Clear and add single item
    const cartItem = {
      id: item.productId,
      productId: item.productId,
      name: item.name,
      price: Number(item.price),
      quantity: 1,
      image: item.image,
      packSize: item.packSize || "500g"
    };
    
    localStorage.setItem("user_cart_items", JSON.stringify([cartItem]));
    window.dispatchEvent(new Event("badgeUpdate"));
    navigate('/checkout');
  };

  const handleRetry = () => {
    fetchProducts();
  };

  if (loading) {
    return (
      <section className="trending-product-section">
        <div className="trending-product-header">
          <h2 className="trending-product-title">
            <span className="trending-product-highlight">TRENDING</span> PRODUCTS
          </h2>
          <p className="trending-product-subtitle">Most popular picks this week</p>
        </div>
        <div className="loading-state" style={{ textAlign: 'center', padding: '40px' }}>
          <div className="spinner"></div>
          <p>Loading trending products...</p>
        </div>
      </section>
    );
  }

  if (error && products.length === 0) {
    return (
      <section className="trending-product-section">
        <div className="trending-product-header">
          <h2 className="trending-product-title">
            <span className="trending-product-highlight">TRENDING</span> PRODUCTS
          </h2>
          <p className="trending-product-subtitle">Most popular picks this week</p>
        </div>
        <div className="error-state" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: '#ff4444', marginBottom: '15px' }}>Error: {error}</p>
          <button 
            onClick={handleRetry}
            style={{
              padding: '10px 20px',
              backgroundColor: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="trending-product-section">
      <div className="trending-product-header">
        <h2 className="trending-product-title">
          <span className="trending-product-highlight">TRENDING</span> PRODUCTS
        </h2>
        <p className="trending-product-subtitle">Most popular picks this week</p>
      </div>

      <div className="trending-product-grid">
        {products.map((item) => (
          <div key={item.id} className="trending-product-card">
            <div className="trending-product-image-wrapper">
              <span className={`trending-product-badge ${item.badge === "Bestseller" ? "bestseller" : "new"}`}>
                {item.badge}
              </span>
              <img 
                src={item.image} 
                alt={item.name} 
                className="trending-product-image" 
                onError={(e) => {
                  // Fallback image if image fails to load
                  e.target.src = image7;
                }}
              />
            </div>
            <div className="trending-product-content">
              <h4 className="trending-product-name">{item.name}</h4>
              <StarRating rating={item.rating} />
              <div className="trending-product-price-wrapper">
                <span className="trending-product-original-price">{formatPriceDisplay(item.originalPrice)}</span>
                <span className="trending-product-discounted-price">{formatPriceDisplay(item.price)}</span>
              </div>
              <div className="product-btn-group">
                <button 
                  className="trending-product-buy-btn"
                  onClick={() => handleBuyNow(item)}
                >
                  BUY NOW
                </button>
                <button
                  type="button"
                  className="trending-product-add-cart-btn"
                  onClick={() => handleAddToCart(item)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );5};

export default TrendingProducts;