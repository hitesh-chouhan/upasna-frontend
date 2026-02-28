import React from "react";
import Navbar from "../common/Navbar.jsx";
import HeroSection from "../common/Hero.jsx";
import ShopNowSection from "../common/Product.jsx";
import TraditionalProcess from "../common/Traditionalprocess.jsx";
import TopPicks from "../common/Toppic.jsx";
import InsightStory from "../common/Insightstory.jsx";
import TraditionalMethod from "../common/Traditionalmethod.jsx";
import CareSection from "../common/Caresection.jsx";
import  FAQSection from "../common/Faq.jsx";
import  ClientReviews from "../common/review.jsx";
import  MarketBar from "../common/Brand.jsx";
import  GyanachandFooter from "../common/Footer.jsx";
const Home = () => {
  return (
    <>
      {/* Header / Navbar */}
      <Navbar />
      <HeroSection />
      <ShopNowSection />
      <TraditionalProcess />
      <TopPicks />
      <InsightStory />
      <TraditionalMethod />
      <CareSection />
      <FAQSection />
      <ClientReviews />
      <MarketBar />
      <GyanachandFooter />
    </>
  );
};

export default Home;
