import React from "react";
import desktopImage from "../../assets/image/image38.png";
import mobileImage from "../../assets/image/image4.png"; // mobile wali image
import "../../assets/css/abouthome.css";

const ImageOnly = () => {
  return (
    <div className="image-container">
      <picture>
        {/* Mobile view ke liye - 768px se chhoti screen */}
        <source 
          media="(max-width: 768px)" 
          srcSet={mobileImage} 
        />
        {/* Desktop view ke liye */}
        <source 
          media="(min-width: 769px)" 
          srcSet={desktopImage} 
        />
        {/* Fallback image */}
        <img 
          src={desktopImage} 
          alt="display" 
          className="responsive-image"
        />
      </picture>
    </div>
  );
};

export default ImageOnly;