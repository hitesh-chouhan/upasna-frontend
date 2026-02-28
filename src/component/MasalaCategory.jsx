import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaFilter, FaSort, FaHeart, FaRegHeart, FaStar, FaStarHalf } from "react-icons/fa";
import Navbar from "../component/common/Navbar";
import Footer from "../component/common/Footer";
import "../assets/css/category1.css";
import axiosInstance from "./api/axiosinstance";

// Product Images
import masala1 from "../assets/image/image9.jpg";
import masala2 from "../assets/image/image16.jpg";
import masala3 from "../assets/image/image3.png";
import masala4 from "../assets/image/image8.webp";

const MasalaCategory = () => {
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState("popular");
  const [showFilters, setShowFilters] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [filters, setFilters] = useState({
    priceRange: "all",
    brand: "all",
    spiceType: "all"
  });

  const products = [
    {
      id: 201,
      name: "Organic Turmeric Powder",
      image: masala1,
      price: "₹299",
      originalPrice: "₹399",
      rating: 5,
      reviews: 245,
      badge: "Bestseller",
      brand: "Upasana",
      spiceType: "Turmeric",
      discount: "25% OFF"
    },
    {
      id: 202,
      name: "Pure Red Chilli Powder",
      image: masala2,
      price: "₹249",
      originalPrice: "₹349",
      rating: 4,
      reviews: 178,
      badge: "New",
      brand: "Upasana",
      spiceType: "Chilli",
      discount: "29% OFF"
    },
    {
      id: 203,
      name: "Coriander Powder",
      image: masala3,
      price: "₹199",
      originalPrice: "₹299",
      rating: 5,
      reviews: 167,
      badge: "Bestseller",
      brand: "Upasana",
      spiceType: "Coriander",
      discount: "33% OFF"
    },
    {
      id: 204,
      name: "Garam Masala",
      image: masala4,
      price: "₹349",
      originalPrice: "₹449",
      rating: 4,
      reviews: 98,
      badge: "New",
      brand: "Upasana",
      spiceType: "Garam Masala",
      discount: "22% OFF"
    },
    {
      id: 205,
      name: "Cumin Seeds Powder",
      image: masala1,
      price: "₹279",
      originalPrice: "₹379",
      rating: 5,
      reviews: 134,
      badge: "Bestseller",
      brand: "Upasana",
      spiceType: "Cumin",
      discount: "26% OFF"
    },
    {
      id: 206,
      name: "Black Pepper Powder",
      image: masala2,
      price: "₹399",
      originalPrice: "₹499",
      rating: 4,
      reviews: 89,
      badge: "New",
      brand: "Upasana",
      spiceType: "Pepper",
      discount: "20% OFF"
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
          <h1>Pure Organic Masalas</h1>
          <p>Stone-ground • Chemical-free • Authentic Indian spices</p>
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
                      value="under200"
                      onChange={() => setFilters({...filters, priceRange: "under200"})}
                    /> Under ₹200
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="200-300"
                      onChange={() => setFilters({...filters, priceRange: "200-300"})}
                    /> ₹200 - ₹300
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="300-400"
                      onChange={() => setFilters({...filters, priceRange: "300-400"})}
                    /> ₹300 - ₹400
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="price" 
                      value="above400"
                      onChange={() => setFilters({...filters, priceRange: "above400"})}
                    /> Above ₹400
                  </label>
                </div>
              </div>

              <div className="filter-section">
                <h4>Spice Type</h4>
                <div className="filter-options">
                  <label>
                    <input 
                      type="radio" 
                      name="type" 
                      value="all"
                      checked={filters.spiceType === "all"}
                      onChange={() => setFilters({...filters, spiceType: "all"})}
                    /> All
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="type" 
                      value="turmeric"
                      onChange={() => setFilters({...filters, spiceType: "turmeric"})}
                    /> Turmeric
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="type" 
                      value="chilli"
                      onChange={() => setFilters({...filters, spiceType: "chilli"})}
                    /> Red Chilli
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="type" 
                      value="coriander"
                      onChange={() => setFilters({...filters, spiceType: "coriander"})}
                    /> Coriander
                  </label>
                  <label>
                    <input 
                      type="radio" 
                      name="type" 
                      value="garam"
                      onChange={() => setFilters({...filters, spiceType: "garam"})}
                    /> Garam Masala
                  </label>
                </div>
              </div>

              <button 
                className="clear-filters"
                onClick={() => setFilters({priceRange: "all", brand: "all", spiceType: "all"})}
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
                    <span className="type">{product.spiceType}</span>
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

export default MasalaCategory;