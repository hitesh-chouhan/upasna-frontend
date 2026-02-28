import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaFilter, FaSort, FaHeart, FaRegHeart, FaStar, FaStarHalf } from "react-icons/fa";
import "../assets/css/category1.css";
import Navbar from "../component/common/Navbar";
import Footer from "../component/common/Footer";
import axiosInstance from "./api/axiosinstance";

// Aapki original images (bilkul waise hi rahengi)
import ghee1 from "../assets/image/image8.webp";
import ghee2 from "../assets/image/3.png";
import ghee3 from "../assets/image/111.png";
import ghee4 from "../assets/image/4.png";

const GheeCategory = () => {
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState("popular");
  const [showFilters, setShowFilters] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    priceRange: "all",
    brand: "all",
    weight: "all"
  });

  // Aapki original images as fallback
  const fallbackImages = [ghee1, ghee2, ghee3, ghee4];

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        
        const response = await fetch('https://upasna.onrender.com/api/product/');
        
        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }
        
        const data = await response.json();
        console.log("API Response:", data);
        
        // Handle API response structure
        let productsArray = [];
        if (Array.isArray(data)) {
          productsArray = data;
        } else if (data.data && Array.isArray(data.data)) {
          productsArray = data.data;
        } else if (data.products && Array.isArray(data.products)) {
          productsArray = data.products;
        }
        
        if (productsArray.length > 0) {
          // Transform API data - images ko waise hi rahne do
          const transformedProducts = productsArray.map((product, index) => {
            // API se image URL ko waise hi use karo
            let productImage = product.image || product.images?.[0] || fallbackImages[index % fallbackImages.length];
            
            // Agar relative path hai to full URL banao
            if (typeof productImage === 'string' && productImage.startsWith('/')) {
              productImage = `https://upasna.onrender.com${productImage}`;
            }
            
            return {
              id: product._id || product.id || `prod-${index + 1}`,
              name: product.name || product.productName || "Pure Desi Ghee",
              image: productImage, // API ki image ya fallback
              price: product.price ? `₹${Number(product.price).toLocaleString('en-IN')}` : "₹4,975",
              originalPrice: product.originalPrice ? `₹${Number(product.originalPrice).toLocaleString('en-IN')}` : "₹5,499",
              rating: product.rating || 4,
              reviews: product.reviews || Math.floor(Math.random() * 200) + 50,
              badge: product.isBestSeller ? "Bestseller" : 
                     product.isNew ? "New" : 
                     index % 2 === 0 ? "Bestseller" : "New",
              brand: product.brand || "Upasana",
              weight: product.weight || "500ml",
              discount: product.discount || "10% OFF",
              stock: product.stock || 10
            };
          });
          
          setProducts(transformedProducts);
          setFilteredProducts(transformedProducts);
        } else {
          // Agar API se koi product nahi aaya to kuch mat karo
          console.log("No products from API");
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Failed to load products");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Apply filters and sorting
  useEffect(() => {
    let result = [...products];

    // Apply filters
    if (filters.priceRange !== "all") {
      result = result.filter(product => {
        const price = parseInt(product.price.replace(/[^0-9]/g, ''));
        switch (filters.priceRange) {
          case "under2000": return price < 2000;
          case "2000-4000": return price >= 2000 && price <= 4000;
          case "4000-6000": return price >= 4000 && price <= 6000;
          case "above6000": return price > 6000;
          default: return true;
        }
      });
    }

    if (filters.brand !== "all") {
      result = result.filter(product => 
        product.brand.toLowerCase() === filters.brand.toLowerCase()
      );
    }

    if (filters.weight !== "all") {
      result = result.filter(product => product.weight === filters.weight);
    }

    // Apply sorting
    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => {
          const priceA = parseInt(a.price.replace(/[^0-9]/g, ''));
          const priceB = parseInt(b.price.replace(/[^0-9]/g, ''));
          return priceA - priceB;
        });
        break;
      case "price-high":
        result.sort((a, b) => {
          const priceA = parseInt(a.price.replace(/[^0-9]/g, ''));
          const priceB = parseInt(b.price.replace(/[^0-9]/g, ''));
          return priceB - priceA;
        });
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        result.sort((a, b) => b.reviews - a.reviews);
    }

    setFilteredProducts(result);
  }, [products, filters, sortBy]);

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

  // Image error handler
  const handleImageError = (e) => {
    // Agar image load nahi hoti to fallback image use karo
    e.target.src = fallbackImages[Math.floor(Math.random() * fallbackImages.length)];
  };

  // Loading component
  if (loading) {
    return (
      <>
        <Navbar />
        <div className="category-page">
          <div className="category-header">
            <h1>Pure Desi Ghee</h1>
            <p>Handcrafted using traditional Bilona method • 100% Pure • No Preservatives</p>
          </div>
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Please wait, loading products...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="category-page">
        {/* Header */}
        <div className="category-header">
          <h1>Pure Desi Ghee</h1>
          <p>Handcrafted using traditional Bilona method • 100% Pure • No Preservatives</p>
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
            <span className="product-count">{filteredProducts.length} Products</span>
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
                  <label><input type="radio" name="price" value="all" checked={filters.priceRange === "all"} onChange={() => setFilters({...filters, priceRange: "all"})} /> All</label>
                  <label><input type="radio" name="price" value="under2000" checked={filters.priceRange === "under2000"} onChange={() => setFilters({...filters, priceRange: "under2000"})} /> Under ₹2,000</label>
                  <label><input type="radio" name="price" value="2000-4000" checked={filters.priceRange === "2000-4000"} onChange={() => setFilters({...filters, priceRange: "2000-4000"})} /> ₹2,000 - ₹4,000</label>
                  <label><input type="radio" name="price" value="4000-6000" checked={filters.priceRange === "4000-6000"} onChange={() => setFilters({...filters, priceRange: "4000-6000"})} /> ₹4,000 - ₹6,000</label>
                  <label><input type="radio" name="price" value="above6000" checked={filters.priceRange === "above6000"} onChange={() => setFilters({...filters, priceRange: "above6000"})} /> Above ₹6,000</label>
                </div>
              </div>

              <div className="filter-section">
                <h4>Weight</h4>
                <div className="filter-options">
                  <label><input type="radio" name="weight" value="all" checked={filters.weight === "all"} onChange={() => setFilters({...filters, weight: "all"})} /> All</label>
                  <label><input type="radio" name="weight" value="500ml" checked={filters.weight === "500ml"} onChange={() => setFilters({...filters, weight: "500ml"})} /> 500 ml</label>
                  <label><input type="radio" name="weight" value="1L" checked={filters.weight === "1L"} onChange={() => setFilters({...filters, weight: "1L"})} /> 1 Litre</label>
                </div>
              </div>

              <div className="filter-section">
                <h4>Brand</h4>
                <div className="filter-options">
                  <label><input type="radio" name="brand" value="all" checked={filters.brand === "all"} onChange={() => setFilters({...filters, brand: "all"})} /> All</label>
                  <label><input type="radio" name="brand" value="upasana" checked={filters.brand === "upasana"} onChange={() => setFilters({...filters, brand: "upasana"})} /> Upasana</label>
                </div>
              </div>

              <button className="clear-filters" onClick={() => setFilters({priceRange: "all", brand: "all", weight: "all"})}>
                Clear All Filters
              </button>
            </div>
          )}

          {/* Products Grid - exactly same as before */}
          <div className={`products-grid ${showFilters ? 'with-filters' : ''}`}>
            {filteredProducts.map(product => (
              <div key={product.id} className="category-product-card">
                <div className="product-image-wrapper">
                  <span className={`product-badge ${product.badge === "Bestseller" ? "bestseller" : "new"}`}>
                    {product.badge}
                  </span>
                  <button className="wishlist-btn" onClick={() => toggleWishlist(product.id)}>
                    {wishlist.includes(product.id) ? <FaHeart /> : <FaRegHeart />}
                  </button>
                  <img 
                    src={product.image} 
                    alt={product.name}
                    onError={handleImageError}
                  />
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
                    <span className="weight">{product.weight}</span>
                    <span className="brand">{product.brand}</span>
                  </div>

                  <div className="product-btn-group">
                    <button className="buy-now-btn" onClick={() => handleBuyNow(product)}>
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

export default GheeCategory;