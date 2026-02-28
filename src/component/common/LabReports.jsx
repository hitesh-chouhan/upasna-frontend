import React from "react";
import "../../assets/css/labs.css";
import { FiFileText } from "react-icons/fi";
import Navbar from "../common/Navbar.jsx";
import GyanachandFooter from "../common/Footer.jsx";

const LabReports = () => {
  // Each report now has its own PDF link
  const reports = [
    { name: "Report 1", pdf: "https://cdn.shopify.com/s/files/1/0685/2673/5583/files/26340_1.pdf?v=1770913221" },
    { name: "Report 2", pdf: "https://cdn.shopify.com/s/files/1/0685/2673/5583/files/26340_2.pdf?v=1770913222" },
    { name: "Report 3", pdf: "https://cdn.shopify.com/s/files/1/0685/2673/5583/files/26340_3.pdf?v=1770913223" },
    { name: "Report 4", pdf: "https://cdn.shopify.com/s/files/1/0685/2673/5583/files/26340_4.pdf?v=1770913224" },
    { name: "Report 5", pdf: "https://cdn.shopify.com/s/files/1/0685/2673/5583/files/26340_5.pdf?v=1770913225" },
    { name: "Report 6", pdf: "https://cdn.shopify.com/s/files/1/0685/2673/5583/files/26340_6.pdf?v=1770913226" },
  ];

  const openPDF = (pdf) => {
    window.open(pdf, "_blank");
  };

  return (
    <>
      <Navbar />
      <section className="lab-section">
        <div className="lab-container">
          <h2 className="lab-heading">Lab Reports</h2>

          <div className="lab-grid">
            {reports.map((report, index) => (
              <div
                key={index}
                className="lab-card"
                onClick={() => openPDF(report.pdf)}
              >
                <div className="lab-icon">
                  <FiFileText />
                </div>
                <p>{report.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <GyanachandFooter />
    </>
  );
};

export default LabReports;
