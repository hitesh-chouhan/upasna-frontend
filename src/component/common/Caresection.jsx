import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import '../../assets/css/care.css';  // Based on your error message

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

const CareSection = () => {
  const containerRef = useRef(null);
  const sectionsRef = useRef([]);

  // Images array – 6 high-quality nature/landscape photos
const images = [
  '/src/assets/image/1.png',
  '/src/assets/image/2.png',
  '/src/assets/image/3.png',
  '/src/assets/image/4.png',
  '/src/assets/image/5.png',
  '/src/assets/image/6.png',
];

  // Titles and subtitles
  const content = [
    { title: 'Naturally Raised Cows', subtitle: 'Our cows are raised in open spaces with natural movement and stress-free surroundings.'  },
    { title: 'Clean & Ethical Farming', subtitle: 'We follow responsible dairy practices with complete respect for animal welfare.'},
    { title: 'Sustainable Packaging', subtitle: 'Milk and ghee are packed in eco-friendly, reusable glass containers.' },
    { title: 'Chemical-Free Nutrition', subtitle: 'Cows are fed with naturally grown, pesticide-free fodder.'},
    { title: 'Unprocessed Fresh Milk', subtitle: 'Milk is delivered in its purest form, untouched and unadulterated.'},
    { title: 'Indian Breed Focus', subtitle: 'We nurture indigenous Indian cow breeds known for superior milk quality.'},
  ];

  useEffect(() => {
    // Make sure GSAP and ScrollTrigger are available
    if (!gsap || !ScrollTrigger) {
      console.error('GSAP or ScrollTrigger not loaded');
      return;
    }

    // Cleanup previous ScrollTriggers
    ScrollTrigger.getAll().forEach(trigger => trigger.kill());

    const sections = sectionsRef.current;
    if (!sections.length || !containerRef.current) return;

    // Pin each section
    sections.forEach((section, index) => {
      if (!section) return;

      // Create pinning for each section
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        pin: true,
        pinSpacing: false,
        endTrigger: containerRef.current,
        end: 'bottom bottom',
        invalidateOnRefresh: true,
      });

      // Scale animation for each card except the last one
      if (index < sections.length - 1) {
        const heroCard = section.querySelector('.hero-card');
        if (heroCard) {
          // Gradually increase scale factor
          const scaleValue = 0.85 + index * 0.03;
          gsap.to(heroCard, {
            scale: scaleValue,
            borderRadius: '50px',
            scrollTrigger: {
              trigger: sections[index + 1],
              start: 'top bottom',
              end: 'top top',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });
        }
      }
    });

    // Refresh ScrollTrigger after setup
    setTimeout(() => {
      ScrollTrigger.refresh();
    }, 100);

    // Resize handler
    const handleResize = () => {
      ScrollTrigger.refresh();
    };
    
    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
      window.removeEventListener('resize', handleResize);
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return (
    <div className="care-section-container" ref={containerRef}>
      {images.map((image, index) => (
        <div
          key={index}
          className="hero-section"
          data-index={index}
          ref={(el) => (sectionsRef.current[index] = el)}
        >
          <div 
            className="hero-card" 
            style={{ backgroundImage: `url('${image}')` }}
          >
            <div className="hero-overlay"></div>
            <div className="hero-content">
              <h1 className="hero-title">{content[index].title}</h1>
              <div className="hero-bottom">
                <p className="hero-subtitle">{content[index].subtitle}</p>
                <a href="#" className="hero-button">
                  {content[index].button}
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CareSection;