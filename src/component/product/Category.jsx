import React from "react";
import "../../assets/css/category.css";
import { 
  FiStar,
  FiDroplet,
  FiTag,
  FiSun,
  FiPackage,
  FiAward,
  FiGift,
  FiCircle
} from "react-icons/fi";

const CategoryNav = () => {
  const categories = [
    { 
      name: "New", 
      icon: <FiStar />,
      colors: ["#E6CB42", "#212529"] // Yellow and Dark
    },
    { 
      name: "Ghee", 
      icon: <FiDroplet />,
      colors: ["#E6CB42", "#FFFBDC"] // Yellow and Light Yellow
    },
    { 
      name: "Oil", 
      icon: <FiDroplet />,
      colors: ["#212529", "#E6CB42"] // Dark and Yellow
    },
    { 
      name: "Deals", 
      icon: <FiTag />,
      colors: ["#FFFBDC", "#E6CB42"] // Light Yellow and Yellow
    },
    { 
      name: "Superfoods", 
      icon: <FiSun />,
      colors: ["#E6CB42", "#212529"] // Yellow and Dark
    },
    { 
      name: "Combo", 
      icon: <FiPackage />,
      colors: ["#212529", "#FFFBDC"] // Dark and Light Yellow
    },
    { 
      name: "UNDER ₹499", 
      icon: <FiTag />,
      colors: ["#E6CB42", "#FFFBDC"] // Yellow and Light Yellow
    },
    { 
      name: "UNDER ₹999", 
      icon: <FiTag />,
      colors: ["#FFFBDC", "#212529"] // Light Yellow and Dark
    },
    { 
      name: "All", 
      icon: <FiAward />,
      colors: ["#E6CB42", "#212529"] // Yellow and Dark
    }
  ];

  return (
    <div className="category-nav-section">
      <div className="category-nav-container">
        
        {/* Only Categories Navigation - Non-clickable circles with colors */}
        <nav className="categories-nav">
          <ul className="categories-list">
            {categories.map((category, index) => (
              <li key={index} className="category-item">
                <div className="category-circle">
                  {/* Half-half circle with two colors */}
                  <div className="color-circle">
                    <div 
                      className="color-half color-half-1" 
                      style={{ backgroundColor: category.colors[0] }}
                    ></div>
                    <div 
                      className="color-half color-half-2" 
                      style={{ backgroundColor: category.colors[1] }}
                    ></div>
                  </div>
                  <span className="category-icon">
                    {category.icon}
                  </span>
                </div>
                <span className="category-name">{category.name}</span>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default CategoryNav;