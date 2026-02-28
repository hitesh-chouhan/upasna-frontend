import Navbar from "../common/Navbar.jsx";
import ShopNowSection from "../common/Product.jsx";
import ProductSelector from "../product/Quantity.jsx";
import  ClientReviews from "../common/review.jsx";
import GyanachandFooter from "../common/Footer.jsx";
const Photospage = () => {
    return(
    <>
    <Navbar />
    <ProductSelector />
      <ShopNowSection />
     <ClientReviews />
      <GyanachandFooter />
    </>
  );
};

export default Photospage ;
