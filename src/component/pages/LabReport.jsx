import React from "react";
import Navbar from "../common/Navbar.jsx";
import LabReports from "./component/common/LabReports.jsx";
import  GyanachandFooter from "../common/Footer.jsx";
const LabReport = () => {
  return (
    <>
      {/* Header / Navbar */}
      <Navbar />
      <LabReports />
      <GyanachandFooter />
     
       </>
  );
};
export default LabReport;