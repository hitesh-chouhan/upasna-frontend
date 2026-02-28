import React from "react";
import Navbar from "../common/Navbar.jsx";
import ImageOnly from "../aboutpages.jsx/Abouthome.jsx"
import Aboutpage from "../aboutpages.jsx/about.jsx"
import OurJourney from "../aboutpages.jsx/Journey.jsx"
import TabsProcess from "../aboutpages.jsx/Tabsprocess.jsx";
import  BenefitsSection from "../aboutpages.jsx/Benefits.jsx";
import  MarketBar from "../common/Brand.jsx";
import  GyanachandFooter from "../common/Footer.jsx";
const About = () => {
  return (
    <>
     <Navbar />
     <ImageOnly />
     <Aboutpage/>
      <OurJourney />
      <TabsProcess />
      < BenefitsSection />
      <MarketBar />
     <GyanachandFooter />
     
       </>
  );
};

export default About;