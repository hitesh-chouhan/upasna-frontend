import React from "react";
import Navbar from "../common/Navbar.jsx";
import CategoryNav from "../product/Category.jsx";
import ShopNowSection from "../common/Product.jsx";
import  TrendingProducts from "../product/Ourproducts.jsx";
import  ClientReviews from "../common/review.jsx";
import  MarketBar from "../common/Brand.jsx";
import GyanachandFooter from "../common/Footer.jsx";

const Product = () => {
  return (
    <>
      <Navbar />
      <CategoryNav />
      <ShopNowSection />
      <TrendingProducts />
      <ClientReviews />
      <MarketBar />
      <GyanachandFooter />
    </>
  );
};

export default Product;
