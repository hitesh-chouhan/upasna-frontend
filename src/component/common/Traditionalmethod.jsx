import React from "react";
import "../../assets/css/method.css";
import bgImage from "../../assets/image/cow1.png";

import { FaMortarPestle, FaLeaf, FaFire } from "react-icons/fa";

const TraditionalMethod = () => {
  const methods = [
    {
      title: "Traditional Bilona Method",
      desc: "Hand-churned using the ancient bilona process to preserve natural nutrition and authentic taste.",
      icon: <FaMortarPestle />,
    },
    {
      title: "Pure A2 Desi Cow Milk",
      desc: "Crafted exclusively from A2 milk of indigenous desi cows for better digestion and purity.",
      icon: <FaLeaf />,
    },
    {
      title: "Slow Cooked to Perfection",
      desc: "Gently simmered on a low flame to achieve rich aroma, grainy texture and deep flavor.",
      icon: <FaFire />,
    },
  ];

  return (
    <section className="traditional-section">
      {/* Background image at the bottom */}
      <img src={bgImage} alt="Traditional Method" className="traditional-bg-image" />

      <h2 className="why-choose-heading">WHY CHOOSE US</h2>

      <div className="traditional-container">
        {methods.map((item, index) => (
          <div className="traditional-item" key={index}>
            <div className="traditional-icon-circle">{item.icon}</div>

            {index !== methods.length - 1 && (
              <div className="traditional-dotted-line"></div>
            )}

            <h3 className="traditional-title">{item.title}</h3>
            <p className="traditional-desc">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TraditionalMethod;
