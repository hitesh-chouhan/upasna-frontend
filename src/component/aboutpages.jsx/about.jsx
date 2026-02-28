import React, { useEffect, useRef } from "react";
import "../../assets/css/about.css";

import visionIcon from "../../assets/image/image27.png";
import missionIcon from "../../assets/image/image28.png";

const Aboutpage = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate");

            const children = entry.target.querySelectorAll(".animate-child");
            children.forEach((child, index) => {
              child.style.animationDelay = `${index * 0.15}s`;
              child.classList.add("fade-in");
            });
          }
        });
      },
      { threshold: 0.2 }
    );

    const elements = sectionRef.current?.querySelectorAll(".animate-section");
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <section className="about-navy" ref={sectionRef}>
      {/* Decorative Elements */}
      <div className="navy-decoration top-left"></div>
      <div className="navy-decoration top-right"></div>
      <div className="navy-decoration bottom-left"></div>
      <div className="navy-decoration bottom-right"></div>

      <div className="about-container">

        {/* Header with Navy & Gold */}
        <div className="about-header animate-section">
          <div className="header-decoration">
            <span className="gold-bar"></span>
            <span className="gold-star">★</span>
            <span className="gold-bar"></span>
          </div>
          <span className="header-subtitle animate-child">Welcome to Purity</span>
          <h1 className="header-title animate-child">
            Upasana <span className="title-highlight">A2 Farm</span>
          </h1>
        </div>

        {/* Main Content */}
        <div className="main-content animate-section">
          <div className="content-card">
            <div className="card-gold-border"></div>

            <p className="story-paragraph animate-child">
              <span className="navy-highlight">Upasana A2 Farm</span> was founded with the purpose of delivering
              <span className="bold-gold"> pure A2 Gir cow ghee</span> and
              <span className="bold-gold"> cold-pressed oils</span> directly from farm to family.
            </p>

            <p className="story-paragraph animate-child">
              Seeing the decline in quality due to industrial processing, preservatives,
              and hybrid cattle practices, we decided to revive
              <span className="bold-gold"> traditional Indian methods</span>.
              Our farm is home to <span className="bold-gold">indigenous Gir cows</span>, raised with care, respect,
              and natural feeding practices.
            </p>

            <div className="gold-quote-box animate-child">
              <span className="quote-icon">"</span>
              <p className="quote-text">
                <span className="quote-bold">Every jar</span> of ghee and
                <span className="quote-bold"> every bottle</span> of oil reflects our commitment to
                <span className="quote-bold"> authenticity, health, and transparency</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Stats with Navy Theme */}
        <div className="stats-section animate-section">
          <div className="stat-item-navy animate-child">
            <div className="stat-circle-navy">
              <span className="stat-number-navy">50+</span>
            </div>
            <span className="stat-label-navy">Gir Cows</span>
            <div className="stat-line-gold"></div>
          </div>

          <div className="stat-item-navy animate-child">
            <div className="stat-circle-navy">
              <span className="stat-number-navy">15+</span>
            </div>
            <span className="stat-label-navy">Years of Trust</span>
            <div className="stat-line-gold"></div>
          </div>

          <div className="stat-item-navy animate-child">
            <div className="stat-circle-navy">
              <span className="stat-number-navy">5000+</span>
            </div>
            <span className="stat-label-navy">Happy Families</span>
            <div className="stat-line-gold"></div>
          </div>
        </div>

        {/* Vision Mission Cards - Navy Theme */}
        <div className="vm-showcase animate-section">
          <div className="section-header">
            <h2 className="section-title">Our <span className="gold-text">Vision</span> & <span className="gold-text">Mission</span></h2>
            <div className="gold-dots">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </div>
          </div>

          <div className="vm-grid">
            {/* Vision Card */}
            <div className="vm-card-navy animate-child">
              <div className="card-hover-effect"></div>
              <div className="card-content">
                <div className="icon-circle-navy">
                  <img src={visionIcon} alt="Vision" className="card-icon-navy" />
                  <div className="circle-glow"></div>
                </div>
                <h3 className="card-title-navy">OUR VISION</h3>
                <ul className="card-list-navy">
                  <li>
                    <span className="bullet-gold">✦</span>
                    <span>Har ghar tak asli bilona ghee</span>
                  </li>
                  <li>
                    <span className="bullet-gold">✦</span>
                    <span>Sustainable & ethical farming</span>
                  </li>
                  <li>
                    <span className="bullet-gold">✦</span>
                    <span>Indian traditional food ko revive karna</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Mission Card */}
            <div className="vm-card-navy animate-child">
              <div className="card-hover-effect"></div>
              <div className="card-content">
                <div className="icon-circle-navy">
                  <img src={missionIcon} alt="Mission" className="card-icon-navy" />
                  <div className="circle-glow"></div>
                </div>
                <h3 className="card-title-navy">OUR MISSION</h3>
                <ul className="card-list-navy">
                  <li>
                    <span className="bullet-gold">✦</span>
                    <span>Shuddh A2 products dena</span>
                  </li>
                  <li>
                    <span className="bullet-gold">✦</span>
                    <span>Chemical-free & traditional methods</span>
                  </li>
                  <li>
                    <span className="bullet-gold">✦</span>
                    <span>Health-focused food dena</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Values Strip - Navy & Gold */}
        <div className="values-section animate-section">
          <div className="values-wrapper">
            <div className="value-item-navy animate-child">
              <span className="value-icon-gold">🥛</span>
              <span>Pure A2 Ghee</span>
            </div>
            <div className="value-item-navy animate-child">
              <span className="value-icon-gold">🌿</span>
              <span>100% Organic</span>
            </div>
            <div className="value-item-navy animate-child">
              <span className="value-icon-gold">👐</span>
              <span>Handmade</span>
            </div>
            <div className="value-item-navy animate-child">
              <span className="value-icon-gold">📦</span>
              <span>Farm Fresh</span>
            </div>
            <div className="value-item-navy animate-child">
              <span className="value-icon-gold">❤</span>
              <span>Pure & Natural</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Aboutpage;