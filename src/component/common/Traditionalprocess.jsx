import React, { useEffect, useRef } from "react";
import "../../assets/css/traditional.css";

import processImage from "../../assets/image/process.jpg"; // सिर्फ एक image import

const TraditionalProcess = () => {


  const cardRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animated");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    cardRefs.current.forEach((card) => {
      if (card) observer.observe(card);
    });

    return () => {
      cardRefs.current.forEach((card) => {
        if (card) observer.unobserve(card);
      });
    };
  }, []);

  const setCardRef = (el, index) => {
    cardRefs.current[index] = el;
  };

  return (
    <section className="process-section">
      <div className="process-title">
        TRADITIONAL PROCESS OF MAKING GHEE
      </div>

      {/* Full width image section */}
      <div className="process-full-image">
        <img src={processImage} alt="Traditional Ghee Making Process" />
      </div>
    </section>
  );
};

export default TraditionalProcess;