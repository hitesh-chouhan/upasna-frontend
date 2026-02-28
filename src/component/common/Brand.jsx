import React from "react";
import "../../assets/css/brand.css";
import { FaAmazon } from "react-icons/fa";
import { SiFlipkart } from "react-icons/si";

const MarketBar = () => {
  return (
    <div className="market-wrapper">
      <div className="market-container">
        
        <span className="market-text">Available On</span>

        <span className="market-divider">|</span>

        {/* Amazon */}
        <div className="market-brand amazon">
          <FaAmazon className="market-icon" />
          <span>amazon</span>
        </div>

        <span className="market-divider">|</span>

        {/* Flipkart */}
        <div className="market-brand flipkart">
          <SiFlipkart className="market-icon" />
          <span>Flipkart</span>
        </div>

      </div>
    </div>
  );
};

export default MarketBar;
