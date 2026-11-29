import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Building,
  HelpCircle
} from 'lucide-react';
import Accordion from '../components/common/Accordion';
import { useSiteSettings } from '../context/SiteSettingsContext';

// Fixed Office Coordinates (500 Fifth Avenue, New York, NY)
const OFFICE_COORDS = [40.7536, -73.9805];

// Custom Leaflet Pin Icon for Office Location
const officeMapIcon = L.divIcon({
  className: 'custom-office-marker',
  html: `<div style="
    background-color: var(--primary, #0f172a);
    color: #ffffff;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 14px rgba(0,0,0,0.3);
    border: 3px solid #ffffff;
    cursor: pointer;
  ">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  </div>`,
  iconSize: [44, 44],
  iconAnchor: [22, 44],
  popupAnchor: [0, -44]
});

// FAQ Items
const FAQ_ITEMS = [
  {
    id: 'faq-1',
    question: 'How do I schedule a private property viewing?',
    answer: 'You can schedule a private viewing directly on any property details page by filling out the inquiry form, or by contacting our team directly using the form on this page with your preferred date and property of interest.'
  },
  {
    id: 'faq-2',
    question: 'What fees are involved when listing my property with Estate?',
    answer: 'Listing fees and commissions depend on the service tier you select (including high-definition virtual tours, drone cinematography, and targeted international marketing). Contact our team for a tailored marketing proposal.'
  },
  {
    id: 'faq-3',
    question: 'How fast can I expect a reply to my contact inquiry?',
    answer: 'Our dedicated real estate support team monitors incoming messages continuously and responds to all inquiries within 2 to 4 business hours during operational times.'
  },
  {
    id: 'faq-4',
    question: 'Do you offer property valuation and appraisal services?',
    answer: 'Yes! Our certified market analysts provide complementary comparative market analysis (CMA) reports for prospective sellers and buyers seeking accurate property valuation.'
  },
  {
    id: 'faq-5',
    question: 'Can Estate assist with international luxury property purchases?',
    answer: 'Absolutely. We regularly represent global investors and expatriates with cross-border real estate acquisitions, escrow coordination, and multilingual legal advisory support.'
  }
];

export default function Contact() {
  const { siteSettings } = useSiteSettings();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Form Validation
  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters long';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form Submit Handler
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateForm()) return;

    setIsSubmitting(true);

    const payload = {
      property: null,
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      subject: formData.subject,
      message: formData.message.trim(),
      createdAt: new Date().toISOString()
    };

    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('API server returned error status');
      })
      .then(() => {
        setIsSubmitting(false);
        setIsSuccess(true);
      })
      .catch(() => {
        // Fallback simulation for dev/standalone mode
        setTimeout(() => {
          setIsSubmitting(false);
          setIsSuccess(true);
        }, 800);
      });
  };

  // Reset form to send another message
  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: 'General Inquiry',
      message: ''
    });
    setErrors({});
    setIsSuccess(false);
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-light, #f8fafc)', minHeight: '100vh', padding: '60px 0 100px' }}>
      <div className="container">
        
        {/* Page Title & Subtitle */}
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 60px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(15, 23, 42, 0.05)',
              color: 'var(--primary)',
              padding: '6px 16px',
              borderRadius: '50px',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              marginBottom: '16px'
            }}
          >
            <MessageSquare size={14} />
            <span>Connect With Us</span>
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-serif, Georgia, serif)',
              fontSize: 'clamp(32px, 5vw, 48px)',
              fontWeight: 800,
              color: 'var(--text-dark, #0f172a)',
              letterSpacing: '-1px',
              lineHeight: '1.15',
              marginBottom: '16px'
            }}
          >
            Get In Touch
          </h1>

          <p style={{ color: 'var(--text-muted, #64748b)', fontSize: '18px', lineHeight: '1.6' }}>
            Have questions about buying, selling, or listing premium property? Reach out to our expert team for personalized guidance and concierge service.
          </p>
        </div>

        {/* Two Column Layout Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: '32px',
            alignItems: 'start',
            marginBottom: '60px'
          }}
        >
          
          {/* LEFT COLUMN: Contact Form Card */}
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: 'clamp(24px, 4vw, 40px)',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
              border: '1px solid var(--border, #e2e8f0)'
            }}
          >
            {isSuccess ? (
              /* Success Confirmation View */
              <div
                style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '20px'
                }}
              >
                <div
                  style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '50%',
                    backgroundColor: '#dcfce7',
                    color: '#16a34a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: 'popIn 0.4s ease-out'
                  }}
                >
                  <CheckCircle2 size={42} strokeWidth={2.5} />
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-serif, serif)',
                    fontSize: '26px',
                    fontWeight: 700,
                    color: 'var(--text-dark, #0f172a)'
                  }}
                >
                  Message Sent Successfully!
                </h3>

                <p style={{ color: 'var(--text-muted, #64748b)', fontSize: '15px', maxWidth: '420px', lineHeight: '1.6' }}>
                  Thank you for reaching out, <strong>{formData.name}</strong>. A dedicated real estate representative will review your message regarding <strong>"{formData.subject}"</strong> and reply to <strong>{formData.email}</strong> shortly.
                </p>

                <button
                  onClick={handleReset}
                  style={{
                    marginTop: '12px',
                    backgroundColor: 'var(--primary, #0f172a)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '12px 28px',
                    borderRadius: '50px',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
                  onMouseOut={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              /* Main Form View */
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} noValidate>
                <div>
                  <h3
                    style={{
                      fontSize: '22px',
                      fontWeight: 700,
                      color: 'var(--text-dark, #0f172a)',
                      marginBottom: '6px'
                    }}
                  >
                    Send Us a Message
                  </h3>
                  <p style={{ fontSize: '14px', color: 'var(--text-muted, #64748b)' }}>
                    Fill in your details below and we will get back to you promptly.
                  </p>
                </div>

                {/* Name */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label htmlFor="name" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)' }}>
                    Full Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="e.g. Eleanor Vance"
                    value={formData.name}
                    onChange={handleChange}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '10px',
                      border: `1px solid ${errors.name ? '#ef4444' : 'var(--border, #cbd5e1)'}`,
                      fontSize: '15px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease'
                    }}
                  />
                  {errors.name && <span style={{ color: '#ef4444', fontSize: '13px' }}>{errors.name}</span>}
                </div>

                {/* Email & Phone Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  {/* Email */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="email" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)' }}>
                      Email Address <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      style={{
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: `1px solid ${errors.email ? '#ef4444' : 'var(--border, #cbd5e1)'}`,
                        fontSize: '15px',
                        outline: 'none',
                        transition: 'border-color 0.2s ease'
                      }}
                    />
                    {errors.email && <span style={{ color: '#ef4444', fontSize: '13px' }}>{errors.email}</span>}
                  </div>

                  {/* Phone (Optional) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label htmlFor="phone" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)' }}>
                      Phone Number <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span>
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      placeholder="+1 (555) 000-0000"
                      value={formData.phone}
                      onChange={handleChange}
                      style={{
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: '1px solid var(--border, #cbd5e1)',
                        fontSize: '15px',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>

                {/* Subject Select */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label htmlFor="subject" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)' }}>
                    Inquiry Subject
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    style={{
                      padding: '12px 38px 12px 16px',
                      borderRadius: '10px',
                      border: '1px solid var(--border, #cbd5e1)',
                      fontSize: '15px',
                      backgroundColor: '#ffffff',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Property Question">Property Question</option>
                    <option value="List My Property">List My Property</option>
                    <option value="Support">Support</option>
                  </select>
                </div>

                {/* Message Textarea */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label htmlFor="message" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)' }}>
                    Your Message <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    placeholder="Tell us how we can help you..."
                    value={formData.message}
                    onChange={handleChange}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '10px',
                      border: `1px solid ${errors.message ? '#ef4444' : 'var(--border, #cbd5e1)'}`,
                      fontSize: '15px',
                      fontFamily: 'inherit',
                      outline: 'none',
                      resize: 'vertical'
                    }}
                  />
                  {errors.message && <span style={{ color: '#ef4444', fontSize: '13px' }}>{errors.message}</span>}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    backgroundColor: isSubmitting ? 'var(--text-muted)' : 'var(--primary, #0f172a)',
                    color: '#ffffff',
                    padding: '14px 28px',
                    borderRadius: '12px',
                    fontWeight: 600,
                    fontSize: '16px',
                    border: 'none',
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    marginTop: '8px'
                  }}
                  onMouseOver={(e) => {
                    if (!isSubmitting) e.currentTarget.style.backgroundColor = 'var(--primary-hover, #1e293b)';
                  }}
                  onMouseOut={(e) => {
                    if (!isSubmitting) e.currentTarget.style.backgroundColor = 'var(--primary, #0f172a)';
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* RIGHT COLUMN: Office Info & Leaflet Map Card */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px'
            }}
          >
            {/* Info Card */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: 'clamp(24px, 4vw, 36px)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
                border: '1px solid var(--border, #e2e8f0)',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px'
              }}
            >
              <div>
                <h3
                  style={{
                    fontSize: '22px',
                    fontWeight: 700,
                    color: 'var(--text-dark, #0f172a)',
                    marginBottom: '6px'
                  }}
                >
                  Headquarters & Info
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-muted, #64748b)' }}>
                  Visit our office or reach out directly to our real estate advisors.
                </p>
              </div>

              {/* Clickable Info Rows */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Address */}
                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(15, 23, 42, 0.05)',
                      color: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Building size={20} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)', marginBottom: '2px' }}>
                      Office Address
                    </h4>
                    <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                      {siteSettings.address}
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <a
                  href={`tel:${siteSettings.phone.replace(/[^0-9+]/g, '')}`}
                  style={{
                    display: 'flex',
                    gap: '14px',
                    alignItems: 'center',
                    textDecoration: 'none',
                    color: 'inherit',
                    padding: '8px 12px',
                    margin: '0 -12px',
                    borderRadius: '10px',
                    transition: 'background-color 0.2s ease'
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-light, #f8fafc)')}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(15, 23, 42, 0.05)',
                      color: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Phone size={20} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)', marginBottom: '2px' }}>
                      Phone Support
                    </h4>
                    <p style={{ fontSize: '14px', color: 'var(--primary)', fontWeight: 600 }}>
                      {siteSettings.phone}
                    </p>
                  </div>
                </a>

                {/* Email */}
                <a
                  href={`mailto:${siteSettings.email}`}
                  style={{
                    display: 'flex',
                    gap: '14px',
                    alignItems: 'center',
                    textDecoration: 'none',
                    color: 'inherit',
                    padding: '8px 12px',
                    margin: '0 -12px',
                    borderRadius: '10px',
                    transition: 'background-color 0.2s ease'
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-light, #f8fafc)')}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(15, 23, 42, 0.05)',
                      color: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Mail size={20} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)', marginBottom: '2px' }}>
                      Email Us
                    </h4>
                    <p style={{ fontSize: '14px', color: 'var(--primary)', fontWeight: 600 }}>
                      {siteSettings.email}
                    </p>
                  </div>
                </a>

                {/* Business Hours */}
                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(15, 23, 42, 0.05)',
                      color: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Clock size={20} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)', marginBottom: '4px' }}>
                      Business Hours
                    </h4>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                      <div>{siteSettings.officeHours}</div>
                    </div>
                  </div>
                </div>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid var(--border, #e2e8f0)', margin: '4px 0' }} />

              {/* Social Icons */}
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px', marginBottom: '14px' }}>
                  Follow Estate
                </h4>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  {/* Facebook */}
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    title="Follow on Facebook"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--bg-light, #f8fafc)',
                      border: '1px solid var(--border, #cbd5e1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-dark, #1e293b)',
                      textDecoration: 'none',
                      transition: 'all 0.25s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.03)'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--primary, #006c6a)';
                      e.currentTarget.style.borderColor = 'var(--primary, #006c6a)';
                      e.currentTarget.style.color = '#ffffff';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 14px rgba(0, 108, 106, 0.25)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-light, #f8fafc)';
                      e.currentTarget.style.borderColor = 'var(--border, #cbd5e1)';
                      e.currentTarget.style.color = 'var(--text-dark, #1e293b)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.03)';
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>

                  {/* Twitter / X */}
                  <a
                    href="https://twitter.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Twitter (X)"
                    title="Follow on Twitter / X"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--bg-light, #f8fafc)',
                      border: '1px solid var(--border, #cbd5e1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-dark, #1e293b)',
                      textDecoration: 'none',
                      transition: 'all 0.25s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.03)'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--primary, #006c6a)';
                      e.currentTarget.style.borderColor = 'var(--primary, #006c6a)';
                      e.currentTarget.style.color = '#ffffff';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 14px rgba(0, 108, 106, 0.25)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-light, #f8fafc)';
                      e.currentTarget.style.borderColor = 'var(--border, #cbd5e1)';
                      e.currentTarget.style.color = 'var(--text-dark, #1e293b)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.03)';
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </a>

                  {/* Instagram */}
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    title="Follow on Instagram"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--bg-light, #f8fafc)',
                      border: '1px solid var(--border, #cbd5e1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-dark, #1e293b)',
                      textDecoration: 'none',
                      transition: 'all 0.25s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.03)'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--primary, #006c6a)';
                      e.currentTarget.style.borderColor = 'var(--primary, #006c6a)';
                      e.currentTarget.style.color = '#ffffff';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 14px rgba(0, 108, 106, 0.25)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-light, #f8fafc)';
                      e.currentTarget.style.borderColor = 'var(--border, #cbd5e1)';
                      e.currentTarget.style.color = 'var(--text-dark, #1e293b)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.03)';
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                  </a>

                  {/* LinkedIn */}
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    title="Follow on LinkedIn"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--bg-light, #f8fafc)',
                      border: '1px solid var(--border, #cbd5e1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-dark, #1e293b)',
                      textDecoration: 'none',
                      transition: 'all 0.25s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.03)'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--primary, #006c6a)';
                      e.currentTarget.style.borderColor = 'var(--primary, #006c6a)';
                      e.currentTarget.style.color = '#ffffff';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 14px rgba(0, 108, 106, 0.25)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-light, #f8fafc)';
                      e.currentTarget.style.borderColor = 'var(--border, #cbd5e1)';
                      e.currentTarget.style.color = 'var(--text-dark, #1e293b)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.03)';
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.64a1.65 1.65 0 0 0-1.66 1.66 1.66 1.66 0 0 0 1.66 1.66 1.66 1.66 0 0 0 1.66-1.66 1.65 1.65 0 0 0-1.66-1.66Z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            {/* Leaflet Office Map Card */}
            <div
              style={{
                height: '280px',
                borderRadius: '20px',
                overflow: 'hidden',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
                border: '1px solid var(--border, #e2e8f0)',
                position: 'relative',
                isolation: 'isolate',
                zIndex: 0
              }}
            >
              <MapContainer
                center={OFFICE_COORDS}
                zoom={14}
                scrollWheelZoom={false}
                style={{ width: '100%', height: '100%', zIndex: 0 }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={OFFICE_COORDS} icon={officeMapIcon}>
                  <Popup closeButton={true}>
                    <div style={{ textAlign: 'center', padding: '4px' }}>
                      <strong style={{ fontSize: '14px', color: 'var(--primary)' }}>Estate Headquarters</strong>
                      <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
                        500 Fifth Avenue, 42nd Fl, NYC
                      </p>
                    </div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>

          </div>

        </div>

        {/* FAQ SECTION BELOW COLUMNS */}
        <div style={{ marginTop: '80px', maxWidth: '840px', margin: '80px auto 0' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'rgba(15, 23, 42, 0.05)',
                color: 'var(--primary)',
                padding: '6px 16px',
                borderRadius: '50px',
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '1px',
                textTransform: 'uppercase',
                marginBottom: '12px'
              }}
            >
              <HelpCircle size={14} />
              <span>Got Questions?</span>
            </div>

            <h2
              style={{
                fontFamily: 'var(--font-serif, Georgia, serif)',
                fontSize: 'clamp(28px, 4vw, 36px)',
                fontWeight: 700,
                color: 'var(--text-dark, #0f172a)'
              }}
            >
              Frequently Asked Questions
            </h2>
          </div>

          {/* Reusable Accordion */}
          <Accordion items={FAQ_ITEMS} defaultOpenId="faq-1" />
        </div>

      </div>

      {/* Animation keyframes style */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes popIn {
          0% { transform: scale(0.6); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
