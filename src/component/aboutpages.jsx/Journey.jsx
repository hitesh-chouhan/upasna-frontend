import React from "react";
import "../../assets/css/journey.css";

import cowImage from "../../assets/image/image29.jpeg";
import founderImage from "../../assets/image/journey image.png";

const OurJourney = () => {
  return (
    <section className="journey-section">
      <div className="journey-container">

        {/* LEFT CONTENT */}
        <div className="journey-content">
          <h2>About Upasana</h2>

          <p>
            Upasana began in - with a simple yet powerful vision — to bring
            purity back to everyday living. Founded by Priyanka Nagar, the brand
            was built on a deep respect for India’s Vedic traditions and a passion
            for natural, wholesome food.
          </p>

          <p>
            With a commitment to authenticity and ethical practices, she set out
            to create products that prioritize quality over profit. Today,
            Upasana stands as a symbol of trust, transparency, and traditionally
            crafted A2 dairy and cold-pressed oils.
          </p>
        </div>

        {/* RIGHT IMAGES */}
        <div className="journey-images">

          {/* Green Background Box */}
          <div className="green-box">
            <div className="circle-image">
              <img src={founderImage} alt="Founder" />
            </div>
          </div>

          {/* Rectangle Cow Image */}
          <div className="cow-image">
            <img src={cowImage} alt="Cow" />
          </div>

        </div>

      </div>
    </section>
  );
};

export default OurJourney;
