// TabsProcess.js mein ye change karo - sirf video rakho, image hatao

import React from "react";
import { Link } from "react-router-dom";
import "../../assets/css/tabs.css";

// Background image
import bgImage from "../../assets/image/background.png";

// Videos
import oilVideo from "../../assets/image/oil.mp4";
import gheeVideo from "../../assets/image/ghee.mp4";

const TabsProcess = () => {
  return (
    <section
      className="tabs-section"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="tabs-overlay">
        <div className="tabs-container">

          {/* CARD 1 - OIL - SIRF VIDEO */}
          <div className="tabs-card">
            <video 
              src={oilVideo} 
              autoPlay 
              loop 
              muted 
              playsInline
              style={{
                width: '100%',
                height: '500px',
                objectFit: 'cover',
                display: 'block'
              }}
            />
            <Link to="/product" className="tabs-btn">
              Shop Cold Pressed Oil →
            </Link>
          </div>

          {/* CARD 2 - GHEE - SIRF VIDEO */}
          <div className="tabs-card">
            <video 
              src={gheeVideo} 
              autoPlay 
              loop 
              muted 
              playsInline
              style={{
                width: '100%',
                height: '500px',
                objectFit: 'cover',
                display: 'block'
              }}
            />
            <Link to="/product" className="tabs-btn">
              Shop A2 Ghee →
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
};

export default TabsProcess;