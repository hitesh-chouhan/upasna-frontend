// ClientReviews.jsx - Complete with Multiple API Integration
import React, { useState, useEffect } from "react";
import "../../assets/css/review.css";
import gheeImage from "../../assets/image/image8.webp";
import bgImage from "../../assets/image/image23.png";
import { FaAmazon } from "react-icons/fa";
import { SiFlipkart } from "react-icons/si";
import axios from "../api/axiosinstance";

const ClientReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeEndpoint, setActiveEndpoint] = useState('all');

  // Demo reviews for fallback
  const demoReviews = [
    {
      id: 1,
      name: "Aditya and team",
      userName: "Aditya and team",
      review: "Wanted to come here and thank you guys for doing such an amazing work. My mom is 66, diabetic and is on blood thinners. As a result of all these her gut health was really compromised.",
      rating: 5,
      product: "A2 Desi Ghee",
      productId: 2,
      originalPrice: "₹1,299",
      discountedPrice: "₹999",
      date: "2024-02-15"
    },
    {
      id: 2,
      name: "Priya Sharma",
      userName: "Priya Sharma",
      review: "Excellent quality products! The cold pressed oils are authentic and smell amazing. Highly recommend UPASANA products.",
      rating: 5,
      product: "Cold Pressed Oil",
      productId: 3,
      originalPrice: "₹599",
      discountedPrice: "₹399",
      date: "2024-02-10"
    },
    {
      id: 3,
      name: "Rahul Mehta",
      userName: "Rahul Mehta",
      review: "The Bilona Ghee is just like homemade. Worth every penny. My whole family loves it.",
      rating: 4,
      product: "Bilona Ghee",
      productId: 2,
      originalPrice: "₹1,799",
      discountedPrice: "₹1,499",
      date: "2024-02-05"
    }
  ];

  // Function to fetch all reviews
  const fetchAllReviews = async (token = null) => {
    try {
      const config = token ? {
        headers: { 'Authorization': `Bearer ${token}` }
      } : {};
      
      const response = await axios.get('/review/', config);
      return response.data;
    } catch (error) {
      console.error('Error fetching all reviews:', error);
      throw error;
    }
  };

  // Function to fetch single review by ID
  const fetchReviewById = async (reviewId, token = null) => {
    try {
      const config = token ? {
        headers: { 'Authorization': `Bearer ${token}` }
      } : {};
      
      const response = await axios.get(`/review/${reviewId}`, config);
      return response.data;
    } catch (error) {
      console.error(`Error fetching review ${reviewId}:`, error);
      throw error;
    }
  };

  // Function to fetch reviews for a specific product
  const fetchProductReviews = async (productId, token = null) => {
    try {
      const config = token ? {
        headers: { 'Authorization': `Bearer ${token}` }
      } : {};
      
      const response = await axios.get(`/review/product/${productId}`, config);
      return response.data;
    } catch (error) {
      console.error(`Error fetching reviews for product ${productId}:`, error);
      throw error;
    }
  };

  // Try multiple endpoints to get reviews
  const fetchReviewsFromMultipleEndpoints = async () => {
    // Get token from storage if available
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    
    // Try different endpoints in sequence
    const endpoints = [
      { name: 'all reviews', fetcher: () => fetchAllReviews(token) },
      { name: 'product 2 reviews', fetcher: () => fetchProductReviews(2, token) },
      { name: 'review 1', fetcher: () => fetchReviewById(1, token) }
    ];

    for (const endpoint of endpoints) {
      try {
        console.log(`Trying to fetch ${endpoint.name}...`);
        const data = await endpoint.fetcher();
        
        // Process the response based on its structure
        if (data) {
          let reviewsData = [];
          
          // Handle different response structures
          if (Array.isArray(data)) {
            reviewsData = data;
          } else if (data.reviews && Array.isArray(data.reviews)) {
            reviewsData = data.reviews;
          } else if (data.data && Array.isArray(data.data)) {
            reviewsData = data.data;
          } else if (data._id || data.id) {
            reviewsData = [data]; // Single review object
          }
          
          if (reviewsData.length > 0) {
            console.log(`Successfully fetched ${reviewsData.length} reviews from ${endpoint.name}`);
            return reviewsData;
          }
        }
      } catch (err) {
        console.log(`Endpoint ${endpoint.name} failed:`, err.message);
        // Continue to next endpoint
      }
    }
    
    // If all endpoints fail, return null
    return null;
  };

  // Main fetch function
  useEffect(() => {
    const loadReviews = async () => {
      setLoading(true);
      try {
        // Try to fetch from API
        const apiReviews = await fetchReviewsFromMultipleEndpoints();
        
        if (apiReviews && apiReviews.length > 0) {
          setReviews(apiReviews);
          setError(null);
        } else {
          // If API fails, use demo reviews
          setReviews(demoReviews);
          setError('Using demo reviews - API authentication required');
        }
      } catch (err) {
        console.error('Error in loadReviews:', err);
        setReviews(demoReviews);
        setError('Using demo reviews - API error');
      } finally {
        setLoading(false);
      }
    };

    loadReviews();
  }, []);

  // Function to refresh with specific endpoint
  const refreshWithEndpoint = async (endpointType) => {
    setLoading(true);
    setActiveEndpoint(endpointType);
    
    try {
      const token = localStorage.getItem('authToken');
      let data = null;
      
      switch(endpointType) {
        case 'all':
          data = await fetchAllReviews(token);
          break;
        case 'product2':
          data = await fetchProductReviews(2, token);
          break;
        case 'review1':
          data = await fetchReviewById(1, token);
          break;
        default:
          data = await fetchAllReviews(token);
      }
      
      if (data) {
        let reviewsData = [];
        if (Array.isArray(data)) reviewsData = data;
        else if (data.reviews) reviewsData = data.reviews;
        else if (data.data) reviewsData = data.data;
        else if (data._id) reviewsData = [data];
        
        if (reviewsData.length > 0) {
          setReviews(reviewsData);
          setError(null);
        } else {
          setReviews(demoReviews);
          setError('');
        }
      } else {
        setReviews(demoReviews);
        setError('Failed to fetch reviews');
      }
    } catch (err) {
      console.error('Refresh error:', err);
      setReviews(demoReviews);
      setError('Error loading reviews');
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <section className="reviews-section">
        <h2 className="reviews-title">REVIEW BY OUR CLIENTS</h2>
        <div className="reviews-wrapper">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading reviews from multiple sources...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="reviews-section">
      <h2 className="reviews-title">REVIEW BY OUR CLIENTS</h2>

      {/* API Endpoint Selector (Optional - for testing) */}
      <div className="endpoint-selector">
        <button 
          className={`endpoint-btn ${activeEndpoint === 'all' ? 'active' : ''}`}
          onClick={() => refreshWithEndpoint('all')}
        >
          All Reviews
        </button>
        <button 
          className={`endpoint-btn ${activeEndpoint === 'product2' ? 'active' : ''}`}
          onClick={() => refreshWithEndpoint('product2')}
        >
          Product Reviews
        </button>
        <button 
          className={`endpoint-btn ${activeEndpoint === 'review1' ? 'active' : ''}`}
          onClick={() => refreshWithEndpoint('review1')}
        >
          Single Review
        </button>
      </div>

      {/* Cloud Background */}
      <img src={bgImage} alt="cloud" className="cloud-bg cloud-top" />
      <img src={bgImage} alt="cloud" className="cloud-bg cloud-bottom" />

      {/* Error Message */}
      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button className="close-error" onClick={() => setError(null)}>×</button>
        </div>
      )}

      <div className="reviews-wrapper">
        {reviews.length > 0 ? (
          reviews.map((review, index) => (
            <div className="review-card" key={review._id || review.id || index}>
              <div className="review-left">
                <div className="review-header">
                  <h3>{review.name || review.userName || "Anonymous"}</h3>
                  {review.date && (
                    <span className="review-date">
                      {new Date(review.date).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  )}
                </div>
                
                <div className="stars">
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} className={i < (review.rating || 5) ? "star-filled" : "star-empty"}>
                      ★
                    </span>
                  ))}
                </div>
                
                <p className="review-text">{review.review || review.comment || review.message || ""}</p>

                {/* Available On Section */}
                <div className="available-section">
                  <div className="available-heading">Available On</div>
                  <div className="available-line"></div>

                  <div className="available-brands">
                    <span className="brand">
                      <FaAmazon className="brand-icon" />
                      AMAZON
                    </span>

                    <span className="divider">|</span>

                    <span className="brand">
                      <SiFlipkart className="brand-icon" />
                      FLIPKART
                    </span>
                  </div>
                </div>
              </div>

              {(review.product || review.originalPrice || review.discountedPrice) && (
                <div className="review-right">
                  {review.product && (
                    <div className="product-info">
                      <h4>{review.product}</h4>
                      {review.productId && (
                        <span className="product-id">Product ID: {review.productId}</span>
                      )}
                    </div>
                  )}
                  {(review.originalPrice || review.discountedPrice) && (
                    <div className="price">
                      {review.originalPrice && <span className="old">{review.originalPrice}</span>}
                      {review.discountedPrice && <span className="new">{review.discountedPrice}</span>}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="no-reviews">
            <div className="empty-icon"></div>
            <h3>No Reviews Yet</h3>
            <p>Be the first to review our products</p>
          </div>
        )}
      </div>

     
     
    </section>
  );
};

export default ClientReviews;