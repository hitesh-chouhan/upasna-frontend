// Help.jsx
import React, { useState } from 'react';
import { 
  FiHelpCircle,
  FiSearch,
  FiMail,
  FiMessageCircle,
  FiFileText,
  FiVideo,
  FiBookOpen,
  FiAlertCircle,
  FiCheckCircle,
  FiChevronRight,
  FiChevronDown,
  FiDownload,
  FiExternalLink,
  FiThumbsUp,
  FiThumbsDown,
  FiSend,
  FiUsers,
  FiShield,
  FiSettings,
  FiBarChart2,
  FiPackage,
  FiShoppingCart,
  FiCreditCard,
  FiUser,
  FiLock,
  FiGlobe,
  FiClock,
  FiStar,
  FiAward,
  FiTrendingUp,
  FiFilter,
  FiPrinter,
  FiUpload,
  FiDatabase,
  FiRefreshCw,
  FiEye,
  FiX,
  FiPhone
} from 'react-icons/fi';
import { 
  MdOutlineContactSupport,
  MdOutlineForum,
  MdOutlineLiveHelp,
  MdOutlineAnnouncement,
  MdOutlineFeedback,
  MdOutlineBugReport,
  MdOutlineUpdate,
  MdOutlineSecurity,
  MdOutlinePrivacyTip
} from 'react-icons/md';
import { FaWhatsapp, FaTelegram, FaYoutube, FaDiscord } from 'react-icons/fa';
import './Help.css';

const Help = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedFAQs, setExpandedFAQs] = useState([]);
  const [feedbackGiven, setFeedbackGiven] = useState({});
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    priority: 'medium'
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState('faq'); // Default to FAQ tab

  // FAQs
  const faqs = [
    {
      id: 1,
      question: 'How do I reset my password?',
      answer: 'Go to the login page and click on "Forgot Password". Enter your registered email address, and we\'ll send you a password reset link. Follow the instructions in the email to create a new password.',
      helpful: 234
    },
    {
      id: 2,
      question: 'What should I do if a payment fails?',
      answer: 'First, check if the payment method has sufficient funds. If the issue persists, try these steps: 1) Clear your browser cache, 2) Use a different payment method, 3) Contact your bank, 4) Reach out to our support team with the transaction details.',
      helpful: 189
    },
    {
      id: 3,
      question: 'How can I export my sales report?',
      answer: 'Navigate to Reports section, select the date range and report type you need, then click the "Export" button. You can choose between CSV, PDF, or Excel formats. The report will be generated and downloaded automatically.',
      helpful: 156
    },
    {
      id: 4,
      question: 'Can I have multiple administrators?',
      answer: 'Yes, you can add multiple administrators with different permission levels. Go to Settings → User Management, click "Add User", assign the Admin role, and set specific permissions based on their responsibilities.',
      helpful: 278
    },
    {
      id: 5,
      question: 'How do I update my store logo?',
      answer: 'Go to Settings → Appearance → Branding. Click on the current logo or the upload area, select your new logo image (recommended size: 200x50px), crop if needed, and save changes. The new logo will appear immediately.',
      helpful: 145
    },
    {
      id: 6,
      question: 'What happens when a product goes out of stock?',
      answer: 'When stock reaches zero, the product status automatically changes to "Out of Stock". Customers can still view the product but cannot purchase it. You\'ll receive a notification to restock. You can enable backorders in settings if needed.',
      helpful: 201
    },
    {
      id: 7,
      question: 'How to handle refunds?',
      answer: 'Go to Orders, find the specific order, click "Process Refund". Choose refund method (original payment or store credit), enter amount, add reason, and confirm. The customer will be notified via email.',
      helpful: 167
    },
    {
      id: 8,
      question: 'Is my data backed up automatically?',
      answer: 'Yes, we perform automatic daily backups of all your data. You can also create manual backups from Settings → Data Management. Backups are retained for 30 days. Contact support for restore requests.',
      helpful: 123
    },
    {
      id: 9,
      question: 'How to add team members?',
      answer: 'Navigate to Settings → Team. Click "Invite Team Member", enter their email and select role. They\'ll receive an invitation email. Once accepted, you can manage their permissions from the same section.',
      helpful: 198
    },
    {
      id: 10,
      question: 'Can I customize email templates?',
      answer: 'Yes, go to Settings → Email Templates. You can edit HTML/CSS of all transactional emails, add your logo, change colors, and modify content. Preview changes before saving. Custom templates are available in premium plans.',
      helpful: 134
    },
    {
      id: 11,
      question: 'How to track order fulfillment?',
      answer: 'After shipping an order, add tracking number in order details. The system automatically syncs with major courier partners. Customers receive tracking links via email and SMS. Track all shipments in Orders → Fulfillment.',
      helpful: 176
    },
    {
      id: 12,
      question: 'What security measures are in place?',
      answer: 'We implement SSL encryption, two-factor authentication, regular security audits, DDoS protection, and PCI compliance for payments. All data is encrypted at rest and in transit. We also offer IP whitelisting for enterprise plans.',
      helpful: 212
    }
  ];

  // Filter FAQs based on search only (no category filter)
  const filteredFaqs = faqs.filter(faq => {
    return faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
           faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Toggle FAQ expansion
  const toggleFaq = (faqId) => {
    setExpandedFAQs(prev => 
      prev.includes(faqId) 
        ? prev.filter(id => id !== faqId)
        : [...prev, faqId]
    );
  };

  // Handle feedback
  const handleFeedback = (faqId, type) => {
    setFeedbackGiven(prev => ({
      ...prev,
      [faqId]: type
    }));
    
    // Optional: Show thank you message or update count
    setTimeout(() => {
      setFeedbackGiven(prev => ({
        ...prev,
        [faqId]: null
      }));
    }, 2000);
  };

  // Handle contact form input
  const handleContactInput = (e) => {
    const { name, value } = e.target;
    setContactForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleContactSubmit = (e) => {
    e.preventDefault();
    // Simulate form submission
    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setContactForm({
        name: '',
        email: '',
        subject: '',
        message: '',
        priority: 'medium'
      });
    }, 3000);
  };

  return (
    <div className="help-center-dashboard">
      <div className="help-center-content">
        {/* Header */}
        <div className="help-center-header">
          <div className="help-center-title-section">
            <h1 className="help-center-title">HELP & SUPPORT</h1>
            <span className="help-center-subtitle">How can we help you today?</span>
          </div>
        </div>

        {/* Search Bar - Only shows in FAQ tab */}
        {activeTab === 'faq' && (
          <div className="help-center-search-section">
            <div className="help-center-search-wrapper">
              <FiSearch className="help-center-search-icon" />
              <input
                type="text"
                placeholder="Search FAQs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="help-center-search-input"
              />
            </div>
            <div className="help-center-search-stats">
              {searchTerm && (
                <span className="help-center-results-count">
                  Found {filteredFaqs.length} results
                </span>
              )}
            </div>
          </div>
        )}

        {/* Main Tabs - Only FAQ and Contact */}
        <div className="help-center-main-tabs">
          <button 
            className={`help-center-main-tab ${activeTab === 'faq' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('faq');
              setSearchTerm(''); // Clear search when switching tabs
            }}
          >
            <FiMessageCircle /> FAQs
          </button>
          <button 
            className={`help-center-main-tab ${activeTab === 'contact' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('contact');
              setSearchTerm(''); // Clear search when switching tabs
            }}
          >
            <MdOutlineContactSupport /> Contact
          </button>
        </div>

        {/* Tab Content */}
        <div className="help-center-tab-content">
          {/* FAQs Tab */}
          {activeTab === 'faq' && (
            <div className="help-center-faq-section">
              <h2 className="help-center-section-title">
                Frequently Asked Questions
                {searchTerm && ` (${filteredFaqs.length})`}
              </h2>
              <div className="help-center-faq-list">
                {filteredFaqs.map(faq => (
                  <div key={faq.id} className="help-center-faq-item">
                    <div 
                      className={`help-center-faq-question ${expandedFAQs.includes(faq.id) ? 'expanded' : ''}`}
                      onClick={() => toggleFaq(faq.id)}
                    >
                      <div className="help-center-question-content">
                        <span className="help-center-question-icon">Q:</span>
                        <h3>{faq.question}</h3>
                      </div>
                      {expandedFAQs.includes(faq.id) ? <FiChevronDown /> : <FiChevronRight />}
                    </div>
                    {expandedFAQs.includes(faq.id) && (
                      <div className="help-center-faq-answer">
                        <div className="help-center-answer-content">
                          <span className="help-center-answer-icon">A:</span>
                          <p>{faq.answer}</p>
                        </div>
                        <div className="help-center-faq-helpful">
                          <span>Was this helpful?</span>
                          <button 
                            className={`help-center-helpful-btn ${feedbackGiven[faq.id] === 'yes' ? 'active' : ''}`}
                            onClick={() => handleFeedback(faq.id, 'yes')}
                            disabled={feedbackGiven[faq.id] === 'yes'}
                          >
                            <FiThumbsUp /> {feedbackGiven[faq.id] === 'yes' ? 'Thanks!' : 'Yes'}
                          </button>
                          <button 
                            className={`help-center-helpful-btn ${feedbackGiven[faq.id] === 'no' ? 'active' : ''}`}
                            onClick={() => handleFeedback(faq.id, 'no')}
                            disabled={feedbackGiven[faq.id] === 'no'}
                          >
                            <FiThumbsDown /> {feedbackGiven[faq.id] === 'no' ? 'Thanks' : ''}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {filteredFaqs.length === 0 && (
                  <div className="help-center-no-results">
                    <FiAlertCircle />
                    <h3>No FAQs found</h3>
                    <p>Try searching with different keywords</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Contact Us Tab */}
          {activeTab === 'contact' && (
            <div className="help-center-contact-section">
              <div className="help-center-contact-grid">
                {/* Contact Form */}
                <div className="help-center-contact-form-card">
                  <h2 className="help-center-section-title">Send us a message</h2>
                  <p className="help-center-contact-subtitle">We'll get back to you within 24 hours</p>
                  
                  {formSubmitted ? (
                    <div className="help-center-success-message">
                      <FiCheckCircle />
                      <h3>Message Sent!</h3>
                      <p>Thank you for contacting us. We'll respond shortly.</p>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="help-center-contact-form">
                      <div className="help-center-form-row">
                        <div className="help-center-form-group">
                          <label>Your Name *</label>
                          <input
                            type="text"
                            name="name"
                            value={contactForm.name}
                            onChange={handleContactInput}
                            placeholder="John Doe"
                            required
                          />
                        </div>
                        <div className="help-center-form-group">
                          <label>Email Address *</label>
                          <input
                            type="email"
                            name="email"
                            value={contactForm.email}
                            onChange={handleContactInput}
                            placeholder="john@example.com"
                            required
                          />
                        </div>
                      </div>

                      <div className="help-center-form-group">
                        <label>Subject *</label>
                        <input
                          type="text"
                          name="subject"
                          value={contactForm.subject}
                          onChange={handleContactInput}
                          placeholder="Brief description of your issue"
                          required
                        />
                      </div>

                      <div className="help-center-form-group">
                        <label>Priority</label>
                        <select 
                          name="priority" 
                          value={contactForm.priority}
                          onChange={handleContactInput}
                        >
                          <option value="low">Low - General inquiry</option>
                          <option value="medium">Medium - Need assistance</option>
                          <option value="high">High - Urgent issue</option>
                          <option value="critical">Critical - System down</option>
                        </select>
                      </div>

                      <div className="help-center-form-group">
                        <label>Message *</label>
                        <textarea
                          name="message"
                          value={contactForm.message}
                          onChange={handleContactInput}
                          placeholder="Describe your issue in detail..."
                          rows="5"
                          required
                        ></textarea>
                      </div>

                      <button type="submit" className="help-center-submit-btn">
                        <FiSend /> Send Message
                      </button>
                    </form>
                  )}
                </div>

                {/* Contact Info & Support Channels */}
                <div className="help-center-contact-info-card">
                  <h2 className="help-center-section-title">Other ways to reach us</h2>
                  
                  <div className="help-center-support-channels">
                    
                    <div className="help-center-channel">
                      <div className="help-center-channel-icon email">
                        <FiMail />
                      </div>
                      <div className="help-center-channel-details">
                        <h3>Email Support</h3>
                        <p>support@yourapp.com</p>
                        <p>Response within 24 hours</p>
                      </div>
                    </div>

                    <div className="help-center-channel">
                      <div className="help-center-channel-icon phone">
                        <FiPhone />
                      </div>
                      <div className="help-center-channel-details">
                        <h3>Phone Support</h3>
                        <p>+91 98765 43210</p>
                        <p>Mon-Fri, 9 AM - 6 PM IST</p>
                      </div>
                    </div>

                    <div className="help-center-channel">
                      <div className="help-center-channel-icon whatsapp">
                        <FaWhatsapp />
                      </div>
                      <div className="help-center-channel-details">
                        <h3>WhatsApp</h3>
                        <p>+91 98765 43211</p>
                        <button className="help-center-channel-btn">Send Message</button>
                      </div>
                    </div>
                  </div>

                  <div className="help-center-community-section">
                    <h3>Join our Community</h3>
                    <div className="help-center-community-links">
                      <a href="#" className="help-center-community-link">
                        <FaDiscord /> Discord
                      </a>
                      <a href="#" className="help-center-community-link">
                        <FaTelegram /> Telegram
                      </a>
                      <a href="#" className="help-center-community-link">
                        <FaYoutube /> YouTube
                      </a>
                    </div>
                  </div>

                  <div className="help-center-response-times">
                    <h3>Expected Response Times</h3>
                    <ul>
                      <li>
                        <span className="help-center-priority critical">Critical</span>
                        <span>&lt; 30 minutes</span>
                      </li>
                      <li>
                        <span className="help-center-priority high">High</span>
                        <span>&lt; 2 hours</span>
                      </li>
                      <li>
                        <span className="help-center-priority medium">Medium</span>
                        <span>&lt; 12 hours</span>
                      </li>
                      <li>
                        <span className="help-center-priority low">Low</span>
                        <span>&lt; 24 hours</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Help;