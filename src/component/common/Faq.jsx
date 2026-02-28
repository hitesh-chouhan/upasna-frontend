import React, { useState } from "react";
import "../../assets/css/faq.css";

const FAQSection = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const faqs = [
    {
      question: "What is A2 Ghee and how is it different from regular ghee?",
      answer:
        "Ghee is made from the milk of desi cows like Rathi cows, which contain the A2 protein. It is easier to digest and has a rich nutritional profile, offering benefits like better digestion, improved immunity, and heart health.",
    },
    {
      question: "What is Desi Cow Bilona Ghee?",
      answer:
        "Desi Cow Bilona Ghee is traditionally prepared using the ancient Bilona method, which involves curdling the milk, churning the curd to extract butter, and slow-cooking it to obtain pure golden ghee.",
    },
    {
      question: "Why is Buffalo Bilona Ghee considered a good choice?",
      answer:
        "Buffalo Bilona Ghee is rich in healthy fats, has a higher smoke point, and contains essential nutrients that support brain function and joint health.",
    },
    {
      question: "Are there any preservatives in your pickles?",
      answer:
        "No, our pickles are 100% natural without preservatives or artificial additives.",
    },
    {
      question: "What are the benefits of using Kachi Ghani Black Mustard Oil?",
      answer:
        "Kachi Ghani Mustard Oil is cold-pressed to retain antioxidants, vitamins, and essential fatty acids that support heart and skin health.",
    },
    {
      question: "How can I ensure the authenticity of Upasana products?",
      answer:
        "All products come with a unique authenticity seal and QR code for verification.",
    },
  ];

  return (
    <section className="faq-section">
      <h2 className="faq-title">FREQUENTLY ASKED QUESTIONS</h2>

      <div className="faq-container">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className={`faq-item ${activeIndex === index ? "active" : ""}`}
          >
            <div
              className="faq-question"
              onClick={() => toggleFAQ(index)}
            >
              <h3>{faq.question}</h3>
              <div className="faq-toggle">
                {activeIndex === index ? "−" : "+"}
              </div>
            </div>

            {activeIndex === index && (
              <p className="faq-answer">{faq.answer}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default FAQSection;
