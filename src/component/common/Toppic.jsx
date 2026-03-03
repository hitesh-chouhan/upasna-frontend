import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosinstance";
import "../../assets/css/toppick.css";

// Your existing images
import image8 from "../../assets/image/image8.webp";
import image9 from "../../assets/image/image9.jpg";
import cloudImg from "../../assets/image/image23.png";

const TopPicks = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("trending");
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [newlyLaunchedProducts, setNewlyLaunchedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Available images array for API products
  const availableImages = [image8, image8, image9];

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get('/product/');
        console.log('API Response:', response.data);
        
        if (response.data.success && response.data.products) {
          const apiProducts = response.data.products;
          
          // Create TRENDING products from API with actual images
          const trendingFromApi = apiProducts.slice(0, 3).map((product, index) => ({
            id: `trending_api_${product.id}`,
            badge: index === 0 ? "Bestseller" : index === 1 ? "Popular" : "Top Rated",
            image: product.thumbnail_url || product.image || image8,
            name: product.name,
            price: `₹${product.price}`,
            originalPrice: `₹${Math.round(product.price * 1.3)}`,
            quantity: 1,
            stock: product.stock || 10,
            isFromApi: true,
            originalApiId: product.id,
            category: product.category
          }));
          
          // Create NEWLY LAUNCHED products from API with actual images
          const newlyFromApi = apiProducts.slice(0, 3).map((product, index) => ({
            id: `newly_api_${product.id}`,
            badge: "New Launch",
            image: product.thumbnail_url || product.image || image9,
            name: `${product.name} - New`,
            price: `₹${product.price}`,
            originalPrice: `₹${Math.round(product.price * 1.25)}`,
            quantity: 1,
            stock: product.stock || 10,
            isFromApi: true,
            originalApiId: product.id,
            category: product.category
          }));
          
          setTrendingProducts(trendingFromApi);
          setNewlyLaunchedProducts(newlyFromApi);
        } else {
          // Fallback if API returns no products
          setTrendingProducts([
            {
              id: 101,
              badge: "Bestseller",
              image: image8,
              name: "A1 Desi Ghee - 500 ml",
              price: "₹999",
              originalPrice: "₹1,299",
              quantity: 1
            },
            {
              id: 102,
              badge: "Bestseller",
              image: image8,
              name: "A1 Desi Ghee - 1 Litre",
              price: "₹1,849",
              originalPrice: "₹2,299",
              quantity: 1
            },
            {
              id: 103,
              badge: "Bestseller",
              image: image9,
              name: "Cold Pressed Mustard Oil",
              price: "₹399",
              originalPrice: "₹599",
              quantity: 1
            },
          ]);
          
          setNewlyLaunchedProducts([
            {
              id: 201,
              badge: "New Launch",
              image: image8,
              name: "A2 Desi Cow Bilona Ghee",
              price: "₹1,499",
              originalPrice: "₹1,799",
              quantity: 1
            },
            {
              id: 202,
              badge: "New Launch",
              image: image8,
              name: "Upasana Buffalo Ghee",
              price: "₹2,225",
              originalPrice: "₹2,699",
              quantity: 1
            },
            {
              id: 203,
              badge: "New Launch",
              image: image9,
              name: "UPASANA Olive Oil",
              price: "₹1,225",
              originalPrice: "₹1,499",
              quantity: 1
            },
          ]);
        }
      } catch (err) {
        console.error('API Error:', err);
        // Fallback to original products
        setTrendingProducts([
          {
            id: 101,
            badge: "Bestseller",
            image: image8,
            name: "A1 Desi Ghee - 500 ml",
            price: "₹999",
            originalPrice: "₹1,299",
            quantity: 1
          },
          {
            id: 102,
            badge: "Bestseller",
            image: image8,
            name: "A1 Desi Ghee - 1 Litre",
            price: "₹1,849",
            originalPrice: "₹2,299",
            quantity: 1
          },
          {
            id: 103,
            badge: "Bestseller",
            image: image9,
            name: "Cold Pressed Mustard Oil",
            price: "₹399",
            originalPrice: "₹599",
            quantity: 1
          },
        ]);
        
        setNewlyLaunchedProducts([
          {
            id: 201,
            badge: "New Launch",
            image: image8,
            name: "A2 Desi Cow Bilona Ghee",
            price: "₹1,499",
            originalPrice: "₹1,799",
            quantity: 1
          },
          {
            id: 202,
            badge: "New Launch",
            image: image8,
            name: "Upasana Buffalo Ghee",
            price: "₹2,225",
            originalPrice: "₹2,699",
            quantity: 1
          },
          {
            id: 203,
            badge: "New Launch",
            image: image9,
            name: "UPASANA Olive Oil",
            price: "₹1,225",
            originalPrice: "₹1,499",
            quantity: 1
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const products = activeTab === "trending" ? trendingProducts : newlyLaunchedProducts;

  const handleBuyNow = async (product) => {
    const token = localStorage.getItem("token") || localStorage.getItem("adminToken");
    
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const productId = product.originalApiId || product.id;
      const numericId = typeof productId === "string" ? parseInt(String(productId).replace(/\D/g, ""), 10) : Number(productId);
      
      if (!numericId || isNaN(numericId)) {
        alert("Could not process this product.");
        return;
      }

      // Add to cart via API
      const res = await axiosInstance.post("/cart/add", { productId: numericId, quantity: 1 });
      
      if (res.status === 200 || res.status === 201) {
        console.log("Added to cart:", product.name);
        
        // Create checkout item
        const checkoutItem = {
          id: numericId,
          name: product.name,
          price: typeof product.price === 'string' ? parseInt(product.price.replace(/[₹,]/g, '')) : product.price,
          quantity: 1,
          image: product.image,
          packSize: "500g",
          stock: product.stock || 10
        };

        // Save to localStorage
        localStorage.setItem("user_cart_items", JSON.stringify([checkoutItem]));
        window.dispatchEvent(new Event("badgeUpdate"));
        
        // Navigate to checkout
        navigate('/checkout');
      }
    } catch (err) {
      console.error("Buy now failed:", err);
      alert(err.response?.data?.message || "Failed to process. Please try again.");
    }
  };

  const formatPrice = (price) => {
    return price.toString().replace(/\.00$/, "");
  };

  const handleImageError = (e) => {
    console.log('Image failed to load:', e.target.src);
    e.target.src = image8;
  };

  if (loading) {
    return (
      <section className="eat-wrapper">
        <img src={cloudImg} alt="cloud" className="eat-cloud-top" />
        <img src={cloudImg} alt="cloud" className="eat-cloud-bottom" />
        <h2 className="eat-heading">TOP PICKS FOR YOU</h2>
        <p className="eat-subtext">Loading amazing products...</p>
        <div className="loading-spinner">Please wait...</div>
      </section>
    );
  }

  return (
    <section className="eat-wrapper">
      <img src={cloudImg} alt="cloud" className="eat-cloud-top" />
      <img src={cloudImg} alt="cloud" className="eat-cloud-bottom" />

      <h2 className="eat-heading">TOP PICKS FOR YOU</h2>
      <p className="eat-subtext">
        Customer favourites & fresh launches from UPasana Ai farm
      </p>

      <div className="eat-tabs-wrapper">
        <button
          className={`eat-tab ${activeTab === "trending" ? "active" : ""}`}
          onClick={() => setActiveTab("trending")}
        >
          TRENDING ({trendingProducts.length})
        </button>
        <button
          className={`eat-tab ${activeTab === "newly" ? "active" : ""}`}
          onClick={() => setActiveTab("newly")}
        >
          NEWLY LAUNCHED ({newlyLaunchedProducts.length})
        </button>
      </div>

      <div className="eat-outline">
        <div className="eat-products">
          {products.map((item) => (
            <div className="eat-card" key={item.id}>
              <span className="eat-badge">{item.badge}</span>
              <img 
                src={item.image} 
                alt={item.name}
                onError={handleImageError}
                style={{ 
                  width: '100%', 
                  height: '200px', 
                  objectFit: 'cover',
                  borderRadius: '8px',
                  display: 'block'
                }}
              />
              <h3>{item.name}</h3>
              <p className="eat-price">{formatPrice(item.price)}</p>
              {item.isFromApi && (
                <div style={{
                  background: '#4CAF50',
                  color: 'white',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '10px',
                  display: 'inline-block',
                  marginTop: '5px'
                }}>
                  🔥 API PRODUCT
                </div>
              )}
              {item.stock && (
                <p style={{
                  fontSize: '11px',
                  color: item.stock < 5 ? '#ff4444' : '#666',
                  margin: '5px 0'
                }}>
                  {item.stock < 5 ? `Only ${item.stock} left!` : `In stock: ${item.stock}`}
                </p>
              )}
              <button 
                className="eat-btn"
                onClick={() => handleBuyNow(item)}
              >
                BUY NOW
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TopPicks;