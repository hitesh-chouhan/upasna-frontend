import React, { useState, useEffect } from "react";
import "../../assets/css/abouthome.css";

// Desktop Images
import desktop1 from "../../assets/image/111.png";
import desktop2 from "../../assets/image/222.png";
import desktop3 from "../../assets/image/333.png";

// Mobile Images
import mobile1 from "../../assets/image/111.png";
import mobile2 from "../../assets/image/222.png";
import mobile3 from "../../assets/image/333.png";

const ImageOnly = () => {
  const [current, setCurrent] = useState(0);

  const desktopSlides = [desktop1, desktop2, desktop3];
  const mobileSlides = [mobile1, mobile2, mobile3];

  useEffect(() => {
    const interval = setInterval(() => {
      handleNext();
    }, 4000);

    return () => clearInterval(interval);
  }, [current]);

  const handleNext = () => {
    setCurrent((prev) => (prev + 1) % desktopSlides.length);
  };

  const handlePrev = () => {
    setCurrent((prev) => (prev - 1 + desktopSlides.length) % desktopSlides.length);
  };

  const goToSlide = (index) => {
    setCurrent(index);
  };

  return (
    <div className="image-slider-container">
      <div className="image-container">
        <picture>
          {/* Mobile */}
          <source
            media="(max-width: 768px)"
            srcSet={mobileSlides[current]}
          />
          {/* Desktop */}
          <source
            media="(min-width: 769px)"
            srcSet={desktopSlides[current]}
          />
          <img
            src={desktopSlides[current]}
            alt="slider"
            className="responsive-image"
          />
        </picture>

        {/* Navigation Arrows */}
        <button className="slider-arrow prev" onClick={handlePrev} aria-label="Previous slide">
          ‹
        </button>
        
        <button className="slider-arrow next" onClick={handleNext} aria-label="Next slide">
          ›
        </button>

        {/* Dots Navigation */}
        <div className="slider-dots">
          {desktopSlides.map((_, index) => (
            <span
              key={index}
              className={`dot ${current === index ? "active" : ""}`}
              onClick={() => goToSlide(index)}
            ></span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ImageOnly;