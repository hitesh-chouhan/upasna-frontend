import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaFilter, FaSort, FaHeart, FaRegHeart, FaStar, FaStarHalf } from "react-icons/fa";
import "../assets/css/category1.css";
import Navbar from "../component/common/Navbar";
import Footer from "../component/common/Footer";
import axiosInstance from "./api/axiosinstance";

// Product Images
import oil1 from "../assets/image/image16.jpg";
import oil2 from "../assets/image/image3.png";
import oil3 from "../assets/image/image9.jpg";
import oil4 from "../assets/image/image8.webp";

const OilCategory = () => {
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState("popular");
  const [showFilters, setShowFilters] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [filters, setFilters] = useState({
    priceRange: "all",
    brand: "all",
    type: "all"
  });

  const products = [
    {
      id: 101,
      name: "UPASANA Cold Pressed Coconut Oil",
      image: oil1,
      price: "₹899",
      originalPrice: "₹999",
      rating: 5,
      reviews: 156,
      badge: "Bestseller",
      brand: "Upasana",
      type: "Coconut Oil",
      discount: "10% OFF"
    },
    {
      id: 102,
      name: "UPASANA Cold Pressed Mustard Oil",
      image: oil2,
      price: "₹399",
      originalPrice: "₹599",
      rating: 4,
      reviews: 98,
      badge: "New",
      brand: "Upasana",
      type: "Mustard Oil",
      discount: "33% OFF"
    },
    {
      id: 103,
      name: "UPASANA Olive Oil - Extra Virgin",
      image: oil3,
      price: "₹1,225",
      originalPrice: "₹1,399",
      rating: 5,
      reviews: 203,
      badge: "Bestseller",
      brand: "Upasana",
      type: "Olive Oil",
      discount: "12% OFF"
    },
    {
      id: 104,
      name: "UPASANA Sesame Oil",
      image: oil4,
      price: "₹699",
      originalPrice: "₹799",
      rating: 4,
      reviews: 67,
      badge: "New",
      brand: "Upasana",
      type: "Sesame Oil",
      discount: "13% OFF"
    },
    {
      id: 105,
      name: "UPASANA Groundnut Oil",
      image: oil1,
      price: "₹849",
      originalPrice: "₹999",
      rating: 5,
      reviews: 145,
      badge: "Bestseller",
      brand: "Upasana",
      type: "Groundnut Oil",
      discount: "15% OFF"
    },
    {
      id: 106,
      name: "UPASANA Almond Oil",
      image: oil2,
      price: "₹1,499",
      originalPrice: "₹1,799",
      rating: 4,
      reviews: 56,
      badge: "New",
      brand: "Upasana",
      type: "Almond Oil",
      discount: "17% OFF"
    }
  ];

  const handleAddToCart = async (product) => {
    const token = localStorage.getItem("token") || localStorage.getItem("authToken") ||
      sessionStorage.getItem("token") || sessionStorage.getItem("adminToken");
    if (!token) {
      navigate("/login");
      return;
    }
    const rawId = product._id ?? product.id;
    const productId = typeof rawId === "number" ? rawId : parseInt(String(rawId), 10);
    if (!productId || isNaN(productId)) {
      alert("Could not add this product to cart.");
      return;
    }
    try {
      const res = await axiosInstance.post("/cart/add", { productId, quantity: 1 });
      if (res.status === 200 || res.status === 201) {
        console.log("Added to cart:", product.name);
        alert("Added to cart!");
        window.dispatchEvent(new Event("badgeUpdate"));
      }
    } catch (err) {
      console.error("Add to cart failed:", err);
      alert(err.response?.data?.message || "Failed to add to cart");
    }
  };

  const handleBuyNow = (product) => {
    const existingCart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingProductIndex = existingCart.findIndex(item => item.id === product.id);
    
    if (existingProductIndex !== -1) {
      existingCart[existingProductIndex].quantity += 1;
    } else {
      existingCart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.image,
        quantity: 1
      });
    }
    
    localStorage.setItem('cart', JSON.stringify(existingCart));
    alert(`${product.name} added to cart!`);
    navigate('/cart');
  };

  const toggleWishlist = (productId) => {
    if (wishlist.includes(productId)) {
      setWishlist(wishlist.filter(id => id !== productId));
    } else {
      setWishlist([...wishlist, productId]);
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(<FaStar key={i} className="star-filled" />);
      } else if (i - 0.5 === rating) {
        stars.push(<FaStarHalf key={i} className="star-half" />);
      } else {
        stars.push(<FaStar key={i} className="star-empty" />);
      }
    }
    return stars;
  };

  return (
    <>
      <Navbar />
      <div className="category-page">
        {/* Header */}
        <div className="category-header">
          <h1>Cold Pressed Oils</h1>
          <p>Wood-pressed • Chemical-free • Retains natural nutrients</p>
        </div>

        {/* Filter Bar */}
        <div className="category-filter-bar">
          <div className="filter-left">
            <button 
              className="filter-toggle"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaFilter /> Filters
            </button>
            <select 
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popular">Sort by: Popular</option>
              <option value="newest">Sort by: Newest</option>
              <option value="price-low">Sort by: Price: Low to High</option>
              <option value="price-high">Sort by: Price: High to Low</option>
              <option value="rating">Sort by: Top Rated</option>
            </select>
          </div>
          <div className="filter-right">
            <span className="product-count">{products.length} Products</span>
          </div>
        </div>

        <div className="category-container">
          {/* Filters Sidebar */}
          {showFilters && (
            <div className="filters-sidebar">
              <h3>Filters</h3>
              
              <div className="filter-section">
                <h4>Price Range</h4>
                <div className="filter-options">
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="all"
                      checked={filters.priceRange === "all"}
                      onChange={() => setFilters({...filters, priceRange: "all"})}
                    /> All
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="under500"
                      onChange={() => setFilters({...filters, priceRange: "under500"})}
                    /> Under ₹500
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="500-1000"
                      onChange={() => setFilters({...filters, priceRange: "500-1000"})}
                    /> ₹500 - ₹1,000
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="1000-1500"
                      onChange={() => setFilters({...filters, priceRange: "1000-1500"})}
                    /> ₹1,000 - ₹1,500
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="above1500"
                      onChange={() => setFilters({...filters, priceRange: "above1500"})}
                    /> Above ₹1,500
                  </label>
                </div>
              </div>

              <div className="filter-section">
                <h4>Oil Type</h4>
                <div className="filter-options">
                  <label>
                    <input 
                      type="radio" 
                      name="type" 
                      value="all"
                      checked={filters.type === "all"}
                      onChange={() => setFilters({...filters, type: "all"})}
                    /> All
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="type" 
                      value="coconut"
                      onChange={() => setFilters({...filters, type: "coconut"})}
                    /> Coconut Oil
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="type" 
                      value="mustard"
                      onChange={() => setFilters({...filters, type: "mustard"})}
                    /> Mustard Oil
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="type" 
                      value="olive"
                      onChange={() => setFilters({...filters, type: "olive"})}
                    /> Olive Oil
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="type" 
                      value="sesame"
                      onChange={() => setFilters({...filters, type: "sesame"})}
                    /> Sesame Oil
                  </label>
                </div>
              </div>

              <button 
                className="clear-filters"
                onClick={() => setFilters({priceRange: "all", brand: "all", type: "all"})}
              >
                Clear All Filters
              </button>
            </div>
          )}

          {/* Products Grid */}
          <div className={`products-grid ${showFilters ? 'with-filters' : ''}`}>
            {products.map(product => (
              <div key={product.id} className="category-product-card">
                <div className="product-image-wrapper">
                  <span className={`product-badge ${product.badge === "Bestseller" ? "bestseller" : "new"}`}>
                    {product.badge}
                  </span>
                  <button 
                    className="wishlist-btn"
                    onClick={() => toggleWishlist(product.id)}
                  >
                    {wishlist.includes(product.id) ? <FaHeart /> : <FaRegHeart />}
                  </button>
                  <img src={product.image} alt={product.name} />
             
                </div>
                
                <div className="product-info">
                  <h3>{product.name}</h3>
                  
                  <div className="rating">
                    <span className="stars">{renderStars(product.rating)}</span>
                    <span className="reviews">({product.reviews})</span>
                  </div>

                  <div className="price-section">
                    <span className="current-price">{product.price}</span>
                    <span className="original-price">{product.originalPrice}</span>
                  </div>

                  <div className="product-meta">
                    <span className="type">{product.type}</span>
                  </div>

                  <div className="product-btn-group">
                    <button 
                      className="buy-now-btn"
                      onClick={() => handleBuyNow(product)}
                    >
                      BUY NOW
                    </button>
                    <button
                      type="button"
                      className="add-to-cart-btn-category"
                      onClick={() => handleAddToCart(product)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default OilCategory;