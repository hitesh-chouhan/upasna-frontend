import React, { useState, useEffect } from 'react';
import { 
  FaHeart, 
  FaTrash, 
  FaShoppingBag, 
  FaFilter,
  FaTimes,
  FaStar,
  FaStarHalfAlt,
  FaRegStar,
  FaShareAlt,
  FaSpinner
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import '../assets/css/wishlist.css';
import axiosInstance from '../component/api/axiosinstance';

const Wishlist = () => {
  const navigate = useNavigate();
  
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectMode, setSelectMode] = useState(false);
  const [sortBy, setSortBy] = useState('default');
  const [apiAction, setApiAction] = useState(false);

  // Fetch wishlist items from API
  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get('/wishlist');
      let wishlistData = null;
      if (
        response.data &&
        response.data.success &&
        Array.isArray(response.data.data)
      ) {
        wishlistData = response.data.data;
      }
      if (wishlistData && wishlistData.length > 0) {
        const mappedItems = wishlistData.map((item) => ({
          id: item.id,
          name: item.name,
          brand: 'Upasna',
          price: item.price,
          originalPrice: item.price,
          discount: 0,
          rating: 4.5,
          reviews: 0,
          inStock: true,
          image: item.thumbnail_url,
          category: 'General'
        }));
        setWishlistItems(mappedItems);
      } else {
        setWishlistItems([]);
      }
    } catch (err) {
      console.error('Error fetching wishlist:', err);
      setWishlistItems([]);
      setError(err.response?.data?.message || 'Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  // ADD TO WISHLIST API
  const addToWishlist = async (product) => {
    setApiAction(true);
    try {
      const productData = {
        productId: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        originalPrice: product.originalPrice || product.price,
        discount: product.discount || 0,
        image: product.image,
        category: product.category
      };

      const response = await axiosInstance.post('/wishlist', productData);
      
      if (response.status === 200 || response.status === 201) {
        console.log('Item added to wishlist:', response.data);
        await fetchWishlist();
        window.dispatchEvent(new CustomEvent("badgeUpdate"));
        alert('Product added to wishlist successfully!');
        return true;
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      alert('Failed to add to wishlist. Please try again.');
      return false;
    } finally {
      setApiAction(false);
    }
  };

  // REMOVE FROM WISHLIST API
  const removeFromWishlist = async (productId) => {
    setApiAction(true);
    try {
      const response = await axiosInstance.delete(`/wishlist/${productId}`);
      
      if (response.status === 200 || response.status === 204) {
        console.log('Item removed from wishlist');
        setWishlistItems(prev => prev.filter(item => item.id !== productId));
        setSelectedItems(prev => prev.filter(id => id !== productId));
        window.dispatchEvent(new CustomEvent("badgeUpdate"));
        alert('Item removed from wishlist!');
        return true;
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      setWishlistItems(prev => prev.filter(item => item.id !== productId));
      setSelectedItems(prev => prev.filter(id => id !== productId));
      window.dispatchEvent(new CustomEvent("badgeUpdate"));
      alert('Item removed (Demo Mode)');
      return false;
    } finally {
      setApiAction(false);
    }
  };

  // REMOVE MULTIPLE FROM WISHLIST API
  const removeMultipleFromWishlist = async (productIds) => {
    setApiAction(true);
    try {
      // Try bulk delete endpoint first
      try {
        const response = await axiosInstance.post('/wishlist/remove-multiple', { productIds });
        if (response.status === 200) {
          setWishlistItems(prev => prev.filter(item => !productIds.includes(item.id)));
          setSelectedItems([]);
          setSelectMode(false);
          window.dispatchEvent(new CustomEvent("badgeUpdate"));
          alert(`${productIds.length} items removed from wishlist!`);
          return;
        }
      } catch (bulkError) {
        console.log('Bulk delete failed, trying individual deletes');
      }

      // Fallback to individual deletes
      let successCount = 0;
      for (const id of productIds) {
        try {
          await axiosInstance.delete(`/wishlist/${id}`);
          successCount++;
        } catch (err) {
          console.log(`Failed to delete ${id}:`, err.message);
        }
      }

      setWishlistItems(prev => prev.filter(item => !productIds.includes(item.id)));
      setSelectedItems([]);
      setSelectMode(false);
      window.dispatchEvent(new CustomEvent("badgeUpdate"));
      if (successCount === productIds.length) {
        alert(`${successCount} items removed from wishlist!`);
      } else {
        alert(`${successCount} items removed, ${productIds.length - successCount} failed (Demo Mode)`);
      }
    } catch (error) {
      console.error('Error removing items:', error);
      setWishlistItems(prev => prev.filter(item => !productIds.includes(item.id)));
      setSelectedItems([]);
      setSelectMode(false);
      window.dispatchEvent(new CustomEvent("badgeUpdate"));
      alert(`${productIds.length} items removed (Demo Mode)`);
    } finally {
      setApiAction(false);
    }
  };

  // MOVE TO CART API
  const moveToCart = async (productId) => {
    setApiAction(true);
    try {
      const item = wishlistItems.find(i => i.id === productId);
      
      // Add to cart
      const cartResponse = await axiosInstance.post('/cart/add', {
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        image: item.image
      });

      if (cartResponse.status === 200 || cartResponse.status === 201) {
        // Remove from wishlist
        await removeFromWishlist(productId);
        alert('Item moved to cart successfully!');
      }
    } catch (error) {
      console.error('Error moving to cart:', error);
      alert('Failed to move to cart. Please try again.');
    } finally {
      setApiAction(false);
    }
  };

  // MOVE SELECTED TO CART
  const moveSelectedToCart = async () => {
    if (selectedItems.length === 0) return;
    
    setApiAction(true);
    try {
      let successCount = 0;
      
      for (const id of selectedItems) {
        try {
          await moveToCart(id);
          successCount++;
        } catch (err) {
          console.log(`Failed to move ${id} to cart`);
        }
      }

      setSelectedItems([]);
      setSelectMode(false);
      alert(`${successCount} items moved to cart successfully!`);
    } catch (error) {
      console.error('Error moving items to cart:', error);
    } finally {
      setApiAction(false);
    }
  };

  // Filter items
  const getFilteredItems = () => {
    let filtered = [...wishlistItems];
    
    if (filter === 'inStock') {
      filtered = filtered.filter(item => item.inStock);
    } else if (filter === 'outOfStock') {
      filtered = filtered.filter(item => !item.inStock);
    }
    
    switch(sortBy) {
      case 'priceLow':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'priceHigh':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'discount':
        filtered.sort((a, b) => b.discount - a.discount);
        break;
      default:
        break;
    }
    
    return filtered;
  };

  const removeItem = (id) => {
    removeFromWishlist(id);
  };

  const removeSelected = () => {
    if (selectedItems.length > 0) {
      removeMultipleFromWishlist(selectedItems);
    }
  };

  const toggleSelect = (id) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter(itemId => itemId !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  const selectAll = () => {
    if (selectedItems.length === filteredItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredItems.map(item => item.id));
    }
  };

  const handleClose = () => {
    navigate(-1);
  };

  const renderRating = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={`full-${i}`} className="star-filled" />);
    }

    if (hasHalfStar) {
      stars.push(<FaStarHalfAlt key="half" className="star-half" />);
    }

    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<FaRegStar key={`empty-${i}`} className="star-empty" />);
    }

    return stars;
  };

  const filteredItems = getFilteredItems();
  const totalSavings = wishlistItems.reduce((acc, item) => {
    return acc + (item.originalPrice - item.price);
  }, 0);

  if (loading) {
    return (
      <div className="wishlist-loading">
        <FaSpinner className="spinner" />
        <p>Loading your wishlist...</p>
      </div>
    );
  }

  return (
    <div className="wishlist-page">
      {/* Close Button */}
      <button className="wishlist-close-btn" onClick={handleClose} disabled={apiAction}>
        <FaTimes />
      </button>

      {/* API Action Indicator */}
      {apiAction && (
        <div className="wishlist-api-action">
          <FaSpinner className="spinner-small" /> Processing...
        </div>
      )}

      {/* Header */}
      <div className="wishlist-header">
        <div className="wishlist-header-left">
          <FaHeart className="wishlist-header-icon" />
          <h1>My Wishlist</h1>
          <span className="wishlist-count">{wishlistItems.length} items</span>
          {error && <span className="wishlist-note">{error}</span>}
        </div>

        <div className="wishlist-header-right">
          {!selectMode ? (
            <>
              <div className="wishlist-sort">
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="wishlist-sort-select"
                  disabled={apiAction}
                >
                  <option value="default">Sort by: Default</option>
                  <option value="priceLow">Price: Low to High</option>
                  <option value="priceHigh">Price: High to Low</option>
                  <option value="discount">Discount: High to Low</option>
                </select>
              </div>

              <button 
                className="wishlist-filter-btn"
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                disabled={apiAction}
              >
                <FaFilter /> Filter
              </button>

              {wishlistItems.length > 0 && (
                <button 
                  className="wishlist-select-btn"
                  onClick={() => setSelectMode(true)}
                  disabled={apiAction}
                >
                  Select
                </button>
              )}
            </>
          ) : (
            <>
              <button 
                className="wishlist-select-all-btn"
                onClick={selectAll}
                disabled={apiAction}
              >
                {selectedItems.length === filteredItems.length ? 'Deselect All' : 'Select All'}
              </button>
              
              <button 
                className="wishlist-move-cart-btn"
                onClick={moveSelectedToCart}
                disabled={selectedItems.length === 0 || apiAction}
              >
                <FaShoppingBag /> Add to Cart ({selectedItems.length})
              </button>
              
              <button 
                className="wishlist-remove-selected-btn"
                onClick={removeSelected}
                disabled={selectedItems.length === 0 || apiAction}
              >
                <FaTrash /> Remove ({selectedItems.length})
              </button>
              
              <button 
                className="wishlist-cancel-btn"
                onClick={() => {
                  setSelectMode(false);
                  setSelectedItems([]);
                }}
                disabled={apiAction}
              >
                Cancel
              </button>
            </>
          )}
        </div>

        {/* Filter Dropdown */}
        {showFilterMenu && (
          <div className="wishlist-filter-dropdown">
            <div 
              className={`filter-option ${filter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setFilter('all');
                setShowFilterMenu(false);
              }}
            >
              All Items
            </div>
            <div 
              className={`filter-option ${filter === 'inStock' ? 'active' : ''}`}
              onClick={() => {
                setFilter('inStock');
                setShowFilterMenu(false);
              }}
            >
              In Stock
            </div>
            <div 
              className={`filter-option ${filter === 'outOfStock' ? 'active' : ''}`}
              onClick={() => {
                setFilter('outOfStock');
                setShowFilterMenu(false);
              }}
            >
              Out of Stock
            </div>
          </div>
        )}
      </div>

      {/* Savings Summary */}
      {wishlistItems.length > 0 && (
        <div className="wishlist-savings">
          <div className="savings-content">
            <span className="savings-label">Total Savings on Wishlist:</span>
            <span className="savings-amount">₹{totalSavings.toLocaleString()}</span>
          </div>
        </div>
      )}

      {/* Wishlist Grid */}
      <div className="wishlist-grid">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <div 
              key={item.id} 
              className={`wishlist-card ${selectMode && selectedItems.includes(item.id) ? 'selected' : ''} ${apiAction ? 'disabled' : ''}`}
            >
              {selectMode && (
                <div className="wishlist-card-checkbox">
                  <input 
                    type="checkbox"
                    checked={selectedItems.includes(item.id)}
                    onChange={() => toggleSelect(item.id)}
                    disabled={apiAction}
                  />
                </div>
              )}

              <div className="wishlist-card-image">
                <img src={item.image} alt={item.name} />
                {item.discount > 0 && (
                  <span className="discount-badge">{item.discount}% OFF</span>
                )}
                {!item.inStock && (
                  <span className="out-of-stock-badge">Out of Stock</span>
                )}
              </div>

              <div className="wishlist-card-content">
                <div className="wishlist-card-header">
                  <span className="product-brand">{item.brand}</span>
                  <button 
                    className="remove-btn"
                    onClick={() => removeItem(item.id)}
                    disabled={apiAction}
                    title="Remove from wishlist"
                  >
                    <FaTrash />
                  </button>
                </div>

                <h3 className="product-name">{item.name}</h3>

                <div className="product-rating">
                  <div className="stars">
                    {renderRating(item.rating)}
                  </div>
                  <span className="reviews">({item.reviews})</span>
                </div>

                <div className="product-price">
                  <span className="current-price">₹{item.price.toLocaleString()}</span>
                  {item.originalPrice > item.price && (
                    <>
                      <span className="original-price">₹{item.originalPrice.toLocaleString()}</span>
                      <span className="discount">{item.discount}% off</span>
                    </>
                  )}
                </div>

                <div className="wishlist-card-actions">
                  <button 
                    className="move-to-cart-btn"
                    onClick={() => moveToCart(item.id)}
                    disabled={!item.inStock || apiAction}
                  >
                    {apiAction ? <FaSpinner className="spinner-small" /> : <FaShoppingBag />}
                    {item.inStock ? 'Move to Cart' : 'Out of Stock'}
                  </button>
                  <button className="share-btn" title="Share" disabled={apiAction}>
                    <FaShareAlt />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="wishlist-empty">
            <FaHeart className="empty-icon" />
            <h3>Your wishlist is empty</h3>
            <p>Save your favorite items here and shop them later!</p>
            <button 
              className="continue-shopping-btn"
              onClick={() => navigate('/products')}
              disabled={apiAction}
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Make addToWishlist available globally
window.addToWishlist = (product) => {
  // This will be called from product pages
  console.log('Adding to wishlist:', product);
  // You'll need to implement this based on your wishlist component instance
};

export default Wishlist;

