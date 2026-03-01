import React, { useState } from "react";
import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
} from "react-icons/fa";

import heroBg from "../../assets/image/image37.png"; // your hero image

import "../../assets/css/contact.css";

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(formData);
    // Add your form submission logic here
  };

  return (
    <div className="contact-page-wrapper">
      {/* ===== HERO – ONLY IMAGE ===== */}
      <div className="contact-hero">
        <img src={heroBg} alt="hero" className="hero-image" />
      </div>

      {/* ===== CONTACT FORM & INFO CARD ===== */}
      <div className="contact-wrapper">
        <div className="contact-container">
          {/* LEFT – CONTACT FORM */}
          <div className="contact-form-section">
            <h2>Contact Us</h2>
            <p className="form-desc">
              We’re here to help you! Whether you have questions about our products,
              need assistance, or just want to share your thoughts, we’d love to hear from you.
            </p>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
              />
              <input
                type="email"
                name="email"
                placeholder="Email *"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <textarea
                name="message"
                rows="5"
                placeholder="Comment *"
                value={formData.message}
                onChange={handleChange}
                required
              ></textarea>
              <button type="submit">Send Message</button>
            </form>
          </div>

          {/* RIGHT – CONTACT INFO CARD */}
          <div className="contact-info-card">
            <h3>We’re Just a Message Away</h3>
            <p>
              We’re here to help! Whether you have a question about our services,
              want to collaborate, or simply want to say hello, we’d love to hear from you.
              Use the form below to send us a message, and we’ll get back to you as soon as possible.
            </p>
            <button className="message-btn">MESSAGE US</button>

            <div className="contact-details">
              <div className="info-item">
                <FaPhoneAlt className="icon" />
                <span>Call: +91 7427003708</span>
              </div>
              <div className="info-item">
                <FaPhoneAlt className="icon" />
                <span>For Tracking: +91 7427803708</span>
              </div>
              <div className="info-item">
                <FaPhoneAlt className="icon" />
                <span>For Complaint: +91 7427023708</span>
              </div>
              <div className="info-item location-item">
              
                <span>
                  A AMRAT LAL SHARMA KRISHI FARM, PLOT NO. 4, GALLI NO.2,
                  PARTAP COMPLES, DABUA PALI ROAD, BAJRI INDUSTRIAL AREA,
                  Pali(13), Faridabad, Faridabad, Haryana - 121001
                </span>
              </div>
              <div className="info-item">
                <FaEnvelope className="icon" />
                <span>infoUpasnafarm.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== GIFTING SECTION (3 BIG ICONS WITH DETAILS) ===== */}
      <div className="gifting-section">
        <div className="gifting-container">
          <h2>CONTACT US FOR GIFTING INQUIRIES</h2>
          <div className="gifting-icons">
            {/* PHONE */}
            <div className="gift-item">
              <div className="gift-icon-circle">
                <FaPhoneAlt />
              </div>
              <h4>PHONE NO.</h4>
              <div className="icon-details">
                <p>Call: +91 7427003708</p>
                <p>For Tracking: +91 7427803708</p>
                <p>For Complaint: +91 7427023708</p>
              </div>
            </div>

            {/* LOCATION */}
            <div className="gift-item">
              <div className="gift-icon-circle">
                <FaMapMarkerAlt />
              </div>
              <h4>LOCATION</h4>
              <div className="location-address">
                <p>A AMRAT LAL SHARMA KRISHI FARM,</p>
                <p>PLOT NO. 4, GALLI NO.2,</p>
                <p>PARTAP COMPLES, DABUA PALI ROAD,</p>
                <p>BAJRI INDUSTRIAL AREA, Pali(13),</p>
                <p>Faridabad, Faridabad, Haryana - 121001</p>
              </div>
            </div>

            {/* MAIL */}
            <div className="gift-item">
              <div className="gift-icon-circle">
                <FaEnvelope />
              </div>
              <h4>MAIL</h4>
              <div className="icon-details">
                <p>info@kasutam.com</p>
                <p>gifting@kasutam.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;