import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosinstance";
import "../../assets/css/product.css";

// Product Images
import image7 from "../../assets/image/image8.webp";
import image8 from "../../assets/image/image8.webp";
import image9 from "../../assets/image/image16.jpg";
import image10 from "../../assets/image/image3.png";

// Hover Images
import image7Hover from "../../assets/image/image16.jpg";
import image8Hover from "../../assets/image/image3.png";
import image9Hover from "../../assets/image/image3.png";
import image10Hover from "../../assets/image/image3.png";

const StarRating = ({ rating }) => {
  const stars = Array(5).fill(0).map((_, i) => (
    <span key={i} className={`star ${i < rating ? "filled" : ""}`}>★</span>
  ));
  const reviewCount = 50 + ((rating * 31) % 151);
  return <div className="rating">{stars} <span className="rating-count">({reviewCount})</span></div>;
};

const ShopNowSection = () => {
  const navigate = useNavigate();
  const sliderRef = useRef(null);
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const [isAutoScrolling, setIsAutoScrolling] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Available images for API products
  const availableImages = [image7, image8, image9, image10];
  const availableHoverImages = [image7Hover, image8Hover, image9Hover, image10Hover];

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get('/product/');
        console.log('API Response:', response.data);
        
        if (response.data.success && response.data.products) {
          const apiData = response.data.products;
          
          // Create 6 product cards ALL from API data (by repeating the 2 API products)
          const allApiProducts = [];
          
          // We need 6 products total, so repeat the API products
          for (let i = 0; i < 6; i++) {
            // Cycle through API products (0,1,0,1,0,1 pattern)
            const apiIndex = i % apiData.length;
            const product = apiData[apiIndex];
            
            // Cycle through images (0,1,2,3,0,1 pattern)
            const imageIndex = i % availableImages.length;
            
            allApiProducts.push({
              id: `api_${product.id}_${i}`, // Unique ID for each card
              _id: product.id,
              image: availableImages[imageIndex],
              hoverImage: availableHoverImages[imageIndex],
              name: product.name + (i >= 2 ? ` - ${i+1}` : ''), // Add suffix to differentiate
              price: `₹${product.price}.00`,
              originalPrice: `₹${Math.round(product.price * 1.3)}.00`,
              badge: i % 2 === 0 ? "Bestseller" : "New", // Alternate badges
              rating: 4 + (i % 2), // Alternate between 4 and 5
              quantity: 1,
              stock: product.stock - i, // Vary stock slightly
              isFromApi: true,
              originalApiId: product.id
            });
          }
          
          setProducts(allApiProducts);
        } else {
          // Fallback to original products if API fails
          const fallbackProducts = [
            { 
              id: 1, 
              image: image7, 
              hoverImage: image7Hover,
              name: "A2 Desi Cow Bilona Ghee", 
              price: "₹4,975.00", 
              originalPrice: "₹5,499.00", 
              badge: "Bestseller", 
              rating: 5,
              quantity: 1
            },
            { 
              id: 2, 
              image: image8, 
              hoverImage: image8Hover,
              name: "Upasana Buffalo Bilona Ghee", 
              price: "₹2,225.00", 
              originalPrice: "₹2,499.00", 
              badge: "New", 
              rating: 4,
              quantity: 1
            },
            { 
              id: 3, 
              image: image9, 
              hoverImage: image9Hover,
              name: "UPASANA Olive Oil", 
              price: "₹1,225.00", 
              originalPrice: "₹1,399.00", 
              badge: "Bestseller", 
              rating: 5,
              quantity: 1
            },
            { 
              id: 4, 
              image: image10, 
              hoverImage: image10Hover,
              name: "UPASANA Cold Pressed Oil", 
              price: "₹1,225.00", 
              originalPrice: "₹1,399.00", 
              badge: "New", 
              rating: 4,
              quantity: 1
            },
            { 
              id: 5, 
              image: image7, 
              hoverImage: image7Hover,
              name: "A2 Desi Cow Bilona Ghee - 1L", 
              price: "₹4,975.00", 
              originalPrice: "₹5,499.00", 
              badge: "Bestseller", 
              rating: 5,
              quantity: 1
            },
            { 
              id: 6, 
              image: image8, 
              hoverImage: image8Hover,
              name: "Upasana Buffalo Bilona Ghee - 500ml", 
              price: "₹2,225.00", 
              originalPrice: "₹2,499.00", 
              badge: "New", 
              rating: 4,
              quantity: 1
            },
          ];
          setProducts(fallbackProducts);
        }
      } catch (err) {
        console.error('API Error:', err);
        // Use original products as fallback
        const fallbackProducts = [
          { 
            id: 1, 
            image: image7, 
            hoverImage: image7Hover,
            name: "A2 Desi Cow Bilona Ghee", 
            price: "₹4,975.00", 
            originalPrice: "₹5,499.00", 
            badge: "Bestseller", 
            rating: 5,
            quantity: 1
          },
          { 
            id: 2, 
            image: image8, 
            hoverImage: image8Hover,
            name: "Upasana Buffalo Bilona Ghee", 
            price: "₹2,225.00", 
            originalPrice: "₹2,499.00", 
            badge: "New", 
            rating: 4,
            quantity: 1
          },
          { 
            id: 3, 
            image: image9, 
            hoverImage: image9Hover,
            name: "UPASANA Olive Oil", 
            price: "₹1,225.00", 
            originalPrice: "₹1,399.00", 
            badge: "Bestseller", 
            rating: 5,
            quantity: 1
          },
          { 
            id: 4, 
            image: image10, 
            hoverImage: image10Hover,
            name: "UPASANA Cold Pressed Oil", 
            price: "₹1,225.00", 
            originalPrice: "₹1,399.00", 
            badge: "New", 
            rating: 4,
            quantity: 1
          },
          { 
            id: 5, 
            image: image7, 
            hoverImage: image7Hover,
            name: "A2 Desi Cow Bilona Ghee - 1L", 
            price: "₹4,975.00", 
            originalPrice: "₹5,499.00", 
            badge: "Bestseller", 
            rating: 5,
            quantity: 1
          },
          { 
            id: 6, 
            image: image8, 
            hoverImage: image8Hover,
            name: "Upasana Buffalo Bilona Ghee - 500ml", 
            price: "₹2,225.00", 
            originalPrice: "₹2,499.00", 
            badge: "New", 
            rating: 4,
            quantity: 1
          },
        ];
        setProducts(fallbackProducts);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Check if mobile view
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check scroll position for arrows
  const checkScrollPosition = () => {
    const slider = sliderRef.current;
    if (!slider) return;

    const isLeftVisible = slider.scrollLeft > 10;
    const isRightVisible = slider.scrollLeft < slider.scrollWidth - slider.clientWidth - 10;
    
    setShowLeftArrow(isLeftVisible);
    setShowRightArrow(isRightVisible);
  };

  // Scroll functions
  const scroll = (direction) => {
    const slider = sliderRef.current;
    if (!slider) return;

    setIsAutoScrolling(false);
    
    const scrollAmount = direction === 'left' ? -300 : 300;
    slider.scrollBy({
      left: scrollAmount,
      behavior: 'smooth'
    });

    setTimeout(() => {
      setIsAutoScrolling(true);
    }, 3000);
  };

  // MODIFIED: Handle Buy Now - Go directly to checkout
  const handleBuyNow = async (product) => {
    const token = localStorage.getItem("token") || localStorage.getItem("authToken") ||
      sessionStorage.getItem("token") || sessionStorage.getItem("adminToken");
    
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      // Get the product ID
      const productId = product._id ?? product.originalApiId ?? product.id;
      const numericId = typeof productId === "string" ? parseInt(String(productId).replace(/\D/g, ""), 10) : Number(productId);
      
      if (!numericId || isNaN(numericId)) {
        alert("Could not process this product.");
        return;
      }

      // First, add to cart via API
      const res = await axiosInstance.post("/cart/add", { productId: numericId, quantity: 1 });
      
      if (res.status === 200 || res.status === 201) {
        console.log("Added to cart:", product.name);
        
        // Fetch the updated cart to get the complete product details
        const cartResponse = await axiosInstance.get("/cart");
        
        // Create a checkout item with the product data
        const checkoutItem = {
          id: numericId,
          name: product.name,
          price: parseFloat(product.price.replace(/[₹,]/g, '')),
          quantity: 1,
          image: product.image,
          packSize: "500g", // Default pack size, adjust as needed
          stock: product.stock || 10
        };

        // Save to localStorage for checkout
        localStorage.setItem("user_cart_items", JSON.stringify([checkoutItem]));
        
        // Update cart badge
        window.dispatchEvent(new Event("badgeUpdate"));
        
        // Navigate directly to checkout
        navigate('/checkout');
      }
    } catch (err) {
      console.error("Buy now failed:", err);
      alert(err.response?.data?.message || "Failed to process. Please try again.");
    }
  };

// Add to Cart: POST /cart/add, require auth, dispatch badgeUpdate, then go to cart
const handleAddToCart = async (item) => {
  const token = localStorage.getItem("token") || localStorage.getItem("authToken") ||
    sessionStorage.getItem("token") || sessionStorage.getItem("adminToken");
  if (!token) {
    navigate("/login");
    return;
  }
  const productId = item._id ?? item.originalApiId ?? item.id;
  const numericId = typeof productId === "string" ? parseInt(String(productId).replace(/\D/g, ""), 10) : Number(productId);
  if (!numericId || isNaN(numericId)) {
    alert("Could not add this product to cart.");
    return;
  }
  try {
    const res = await axiosInstance.post("/cart/add", { productId: numericId, quantity: 1 });
    if (res.status === 200 || res.status === 201) {
      console.log("Added to cart:", item.name);
      // Remove alert and navigate to cart page
      window.dispatchEvent(new Event("badgeUpdate"));
      navigate('/cart'); // Directly go to cart page
    }
  } catch (err) {
    console.error("Add to cart failed:", err);
    alert(err.response?.data?.message || "Failed to add to cart");
  }
};

  // Auto-scroll effect
  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider || !isAutoScrolling || loading || products.length === 0) return;

    let scrollAmount = slider.scrollLeft;
    const maxScroll = slider.scrollWidth - slider.clientWidth;

    let rafId;

    const step = () => {
      if (!slider || !isAutoScrolling) return;
      
      scrollAmount += 0.5;
      if (scrollAmount >= maxScroll) {
        scrollAmount = 0;
      }
      slider.scrollLeft = scrollAmount;
      checkScrollPosition();
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [isAutoScrolling, loading, products]);

  // Pause auto-scroll on hover
  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const handleMouseEnter = () => {
      setIsAutoScrolling(false);
    };

    const handleMouseLeave = () => {
      setIsAutoScrolling(true);
    };

    slider.addEventListener('mouseenter', handleMouseEnter);
    slider.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      slider.removeEventListener('mouseenter', handleMouseEnter);
      slider.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  // Update arrows on scroll
  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const handleScroll = () => {
      checkScrollPosition();
    };

    slider.addEventListener('scroll', handleScroll);
    
    setTimeout(checkScrollPosition, 100);

    return () => slider.removeEventListener('scroll', handleScroll);
  }, [products]);

  const formatPrice = (price) => price.replace(/\.00$/, "");

  // Hover handlers
  const handleMouseEnter = (id) => {
    if (!isMobile) {
      setHoveredProduct(id);
    }
  };

  const handleMouseLeave = () => {
    if (!isMobile) {
      setHoveredProduct(null);
    }
  };

  // Loading state
  if (loading) {
    return (
      <section className="shop-section">
        <div className="shop-header">
          <h2 className="shop-heading">
            <span className="heading-highlight">SHOP</span> NOW
          </h2>
          <p className="shop-subheading">Loading amazing products...</p>
        </div>
        <div className="slider-container">
          <div style={{textAlign: 'center', padding: '50px'}}>
            <div className="loading-spinner">Please wait...</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="shop-section">
      <div className="shop-header">
        <h2 className="shop-heading">
          <span className="heading-highlight">SHOP</span> NOW
        </h2>
        <p className="shop-subheading">
          Fresh from our farm to your home
        </p>
      </div>

      <div className="slider-container">
        {showLeftArrow && (
          <button 
            className={`scroll-arrow left-arrow ${isMobile ? 'mobile-arrow' : ''}`} 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              scroll('left');
            }}
            aria-label="Scroll left"
            type="button"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}

        {showRightArrow && (
          <button 
            className={`scroll-arrow right-arrow ${isMobile ? 'mobile-arrow' : ''}`} 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              scroll('right');
            }}
            aria-label="Scroll right"
            type="button"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}

        <div className="products-slider" ref={sliderRef}>
          {products.map((item) => (
            <div 
              key={item.id} 
              className={`product-card ${isMobile ? 'mobile-card' : ''}`}
              onMouseEnter={() => handleMouseEnter(item.id)}
              onMouseLeave={handleMouseLeave}
              onTouchStart={() => isMobile && setHoveredProduct(null)}
              onTouchEnd={() => isMobile && setHoveredProduct(null)}
            >
              <div className="image-wrapper">
                <span className={`product-badge ${item.badge === "Bestseller" ? "bestseller" : "new"}`}>
                  {item.badge}
                </span>
                <a href="/photospage" className="product-link">
                  <img 
                    src={!isMobile && hoveredProduct === item.id ? item.hoverImage : item.image} 
                    alt={item.name} 
                    className="product-image"
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = image7;
                    }}
                  />
                </a>
                {item.isFromApi && (
                  <span style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: '#4CAF50',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    zIndex: 2
                  }}>
                    API
                  </span>
                )}
              </div>
              <div className="product-content">
                <h4>{item.name}</h4>
                <StarRating rating={item.rating} />
                <div className="price-wrapper">
                  <span className="original-price">{formatPrice(item.originalPrice)}</span>
                  <span className="discounted-price">{formatPrice(item.price)}</span>
                </div>
                <div className="product-btn-group">
                  <button 
                    className="buy-btn"
                    onClick={() => handleBuyNow(item)}
                  >
                    BUY NOW
                  </button>
                  <button
                    type="button"
                    className="add-to-cart-btn"
                    onClick={(e) => { e.preventDefault(); handleAddToCart(item); }}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopNowSection;