import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  Mail,
  Phone,
  MapPin,
  Shield,
  ArrowUp,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Clock,
  Globe,
  Lock,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import api from '../../api/axios';

export default function Footer() {
  const { siteSettings } = useSiteSettings();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [subscriptionMessage, setSubscriptionMessage] = useState('');
  const [subscriptionError, setSubscriptionError] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const cleanEmail = newsletterEmail.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setSubscriptionError('Please enter a valid email address');
      return;
    }

    setSubscribing(true);
    setSubscriptionError('');

    try {
      const res = await api.post('/api/newsletter', { email: cleanEmail });
      if (res.data?.success) {
        setSubscribed(true);
        setSubscriptionMessage(res.data.message || 'You are registered for exclusive private portfolios.');
        setTimeout(() => {
          setNewsletterEmail('');
        }, 5000);
      }
    } catch (err) {
      console.error('Newsletter subscription error:', err);
      // Fallback: try posting to /api/contact as inquiryType: 'newsletter'
      try {
        const contactRes = await api.post('/api/contact', {
          email: cleanEmail,
          name: 'Private Client Subscriber',
          subject: 'Private Client Registry Subscription',
          message: 'Subscribed to Curated Luxury Market Intelligence VIP Newsletter / Private Client Registry from website footer.',
          inquiryType: 'newsletter'
        });
        if (contactRes.data?.success) {
          setSubscribed(true);
          setSubscriptionMessage('You are registered for exclusive private portfolios.');
          setTimeout(() => {
            setNewsletterEmail('');
          }, 5000);
          return;
        }
      } catch (fallbackErr) {
        console.error('Fallback subscription error:', fallbackErr);
      }
      setSubscriptionError(err.response?.data?.error || 'Failed to submit registration. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="contact"
      className="site-footer"
      style={{
        backgroundColor: '#0a0e17',
        color: '#e2e8f0',
        fontSize: '14px',
        lineHeight: '1.6',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        boxSizing: 'border-box'
      }}
    >
      {/* Subtle Ambient Background Glow */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(800px, 100%)',
          maxWidth: '100%',
          height: '240px',
          background: 'radial-gradient(circle, rgba(0, 108, 106, 0.12) 0%, rgba(184, 144, 71, 0.04) 40%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        {/* --- Top VIP Newsletter / Registry Strip --- */}
        <div
          style={{
            backgroundColor: 'rgba(18, 24, 36, 0.75)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
            boxSizing: 'border-box',
            width: '100%'
          }}
          className="newsletter-card"
        >
          <div className="newsletter-text-col">
            <div
              className="newsletter-badge"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 12px',
                borderRadius: '20px',
                backgroundColor: 'rgba(201, 160, 99, 0.12)',
                border: '1px solid rgba(201, 160, 99, 0.25)',
                color: 'var(--gold, #c9a063)',
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.8px',
                marginBottom: '12px'
              }}
            >
              <Sparkles size={12} />
              <span>Private Client Registry</span>
            </div>
            <h3
              className="newsletter-heading"
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(20px, 3.5vw, 24px)',
                fontWeight: 700,
                color: '#ffffff',
                marginBottom: '8px',
                letterSpacing: '-0.3px',
                lineHeight: 1.25
              }}
            >
              Curated Luxury Market Intelligence
            </h3>
            <p className="newsletter-desc" style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: '1.5', margin: 0 }}>
              Join our private portfolio to receive off-market luxury acquisitions, architectural previews, and bespoke quarterly market analyses.
            </p>
          </div>

          <div className="newsletter-form-col">
            {subscribed ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  backgroundColor: 'rgba(34, 197, 94, 0.12)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  padding: '14px 20px',
                  borderRadius: '12px',
                  color: '#4ade80',
                  fontWeight: 600,
                  fontSize: '14px'
                }}
              >
                <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
                <span>{subscriptionMessage || 'You are registered for exclusive private portfolios.'}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="newsletter-form">
                <div className="newsletter-input-wrap">
                  <Mail
                    size={16}
                    style={{
                      position: 'absolute',
                      left: '16px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#64748b',
                      pointerEvents: 'none'
                    }}
                  />
                  <input
                    type="email"
                    required
                    disabled={subscribing}
                    placeholder="Enter your email address..."
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      if (subscriptionError) setSubscriptionError('');
                    }}
                    aria-label="Email address for private client newsletter"
                    className="newsletter-input"
                    onFocus={(e) => (e.target.style.borderColor = 'var(--primary, #006c6a)')}
                    onBlur={(e) => (e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)')}
                  />
                </div>
                <button
                  type="submit"
                  disabled={subscribing}
                  aria-label="Subscribe to luxury market newsletter"
                  className="newsletter-submit-btn"
                  style={{
                    opacity: subscribing ? 0.7 : 1,
                    cursor: subscribing ? 'not-allowed' : 'pointer'
                  }}
                  onMouseOver={(e) => !subscribing && (e.currentTarget.style.backgroundColor = 'var(--primary-hover, #005352)')}
                  onMouseOut={(e) => !subscribing && (e.currentTarget.style.backgroundColor = 'var(--primary, #006c6a)')}
                >
                  {subscribing ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Joining...</span>
                    </>
                  ) : (
                    <>
                      <span>Join Registry</span>
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </form>
            )}

            {subscriptionError && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '8px',
                fontSize: '12px',
                color: '#f87171'
              }}>
                <AlertCircle size={14} />
                <span>{subscriptionError}</span>
              </div>
            )}

            <div className="newsletter-disclaimer">
              <Lock size={12} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>Discretion assured. No spam, ever. Unsubscribe with 1-click anytime.</span>
            </div>
          </div>
        </div>

        {/* --- Main 4-Column Grid --- */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.4fr) repeat(2, minmax(0, 1fr)) minmax(0, 1.3fr)',
            gap: '48px',
            marginBottom: '56px',
            boxSizing: 'border-box',
            width: '100%'
          }}
          className="footer-main-grid"
        >
          {/* Column 1: Brand & Identity */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                fontWeight: 700,
                fontSize: '24px',
                color: '#ffffff',
                letterSpacing: '-0.5px'
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--primary-glow, rgba(0, 108, 106, 0.2))',
                  border: '1px solid rgba(0, 108, 106, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--primary, #006c6a)'
                }}
              >
                <Home size={20} strokeWidth={2.5} />
              </div>
              <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 800 }}>
                {siteSettings.siteName || 'Estate'}
              </span>
            </Link>

            <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: '1.7', maxWidth: '300px' }}>
              {siteSettings.tagline || 'Curating world-class architectural residences, luxury estates, and waterfront retreats across premier global destinations.'}
            </p>

            {/* Social Channels */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <a href="#" className="social-pill" aria-label="Facebook">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              </a>
              <a href="#" className="social-pill" aria-label="X (Twitter)">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
              </a>
              <a href="#" className="social-pill" aria-label="Instagram">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
              <a href="#" className="social-pill" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
              </a>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#64748b', marginTop: '6px' }}>
              <Globe size={13} style={{ color: 'var(--primary, #006c6a)' }} />
              <span>International Luxury Real Estate Network</span>
            </div>
          </div>

          {/* Column 2: Properties & Portfolios */}
          <div>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--gold, #c9a063)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '20px'
              }}
            >
              Explore Portfolios
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '14px', padding: 0, margin: 0 }}>
              <li>
                <Link to="/listings?type=sale" className="luxury-footer-link">
                  <ArrowRight size={13} className="link-arrow" />
                  <span>Residences for Sale</span>
                </Link>
              </li>
              <li>
                <Link to="/listings?type=rent" className="luxury-footer-link">
                  <ArrowRight size={13} className="link-arrow" />
                  <span>Luxury Penthouse Rentals</span>
                </Link>
              </li>
              <li>
                <Link to="/listings?view=map" className="luxury-footer-link">
                  <ArrowRight size={13} className="link-arrow" />
                  <span>Interactive Map Search</span>
                </Link>
              </li>
              <li>
                <Link to="/listings?featured=true" className="luxury-footer-link">
                  <ArrowRight size={13} className="link-arrow" />
                  <span>Featured Trophy Estates</span>
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="luxury-footer-link">
                  <ArrowRight size={13} className="link-arrow" />
                  <span>Saved Properties</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Portals & Management */}
          <div>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--gold, #c9a063)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '20px'
              }}
            >
              Management & Services
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '14px', padding: 0, margin: 0 }}>
              <li>
                <Link to="/agents" className="luxury-footer-link">
                  <ArrowRight size={13} className="link-arrow" />
                  <span>Verified Agent Directory</span>
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="luxury-footer-link">
                  <ArrowRight size={13} className="link-arrow" />
                  <span>Agent Partner Portal</span>
                </Link>
              </li>
              <li>
                <Link to="/register" className="luxury-footer-link">
                  <ArrowRight size={13} className="link-arrow" />
                  <span>Join as an Agent</span>
                </Link>
              </li>
              <li>
                <Link to="/contact" className="luxury-footer-link">
                  <ArrowRight size={13} className="link-arrow" />
                  <span>Client Concierge Support</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Global Headquarters & Direct Contact */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--gold, #c9a063)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '4px'
              }}
            >
              Global Concierge
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: '#94a3b8' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary, #006c6a)',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}
                >
                  <MapPin size={14} />
                </div>
                <span style={{ fontSize: '13px', lineHeight: '1.5' }}>{siteSettings.address}</span>
              </div>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary, #006c6a)',
                    flexShrink: 0
                  }}
                >
                  <Phone size={14} />
                </div>
                <a
                  href={`tel:${siteSettings.phone.replace(/[^0-9+]/g, '')}`}
                  style={{ fontSize: '13px', color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}
                  onMouseOver={(e) => (e.currentTarget.style.color = '#ffffff')}
                  onMouseOut={(e) => (e.currentTarget.style.color = '#94a3b8')}
                >
                  {siteSettings.phone}
                </a>
              </div>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary, #006c6a)',
                    flexShrink: 0
                  }}
                >
                  <Mail size={14} />
                </div>
                <a
                  href={`mailto:${siteSettings.email}`}
                  style={{ fontSize: '13px', color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}
                  onMouseOver={(e) => (e.currentTarget.style.color = '#ffffff')}
                  onMouseOut={(e) => (e.currentTarget.style.color = '#94a3b8')}
                >
                  {siteSettings.email}
                </a>
              </div>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--gold, #c9a063)',
                    flexShrink: 0
                  }}
                >
                  <Clock size={14} />
                </div>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {siteSettings.officeHours || 'Mon – Fri: 9:00 AM – 6:00 PM EST'}
                </span>
              </div>
            </div>

            <Link
              to="/contact"
              className="consultation-cta-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '10px 16px',
                borderRadius: '10px',
                backgroundColor: 'rgba(201, 160, 99, 0.1)',
                border: '1px solid rgba(201, 160, 99, 0.3)',
                color: 'var(--gold, #c9a063)',
                fontSize: '12px',
                fontWeight: 700,
                textDecoration: 'none',
                marginTop: '6px',
                transition: 'all 0.2s ease',
                boxSizing: 'border-box'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--gold, #c9a063)';
                e.currentTarget.style.color = '#0f172a';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(201, 160, 99, 0.1)';
                e.currentTarget.style.color = 'var(--gold, #c9a063)';
              }}
            >
              <span>Schedule Private Consultation</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* --- Refined Hairline Divider --- */}
        <div
          style={{
            height: '1px',
            width: '100%',
            background: 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.12) 20%, rgba(201, 160, 99, 0.3) 50%, rgba(255, 255, 255, 0.12) 80%, transparent 100%)',
            marginBottom: '28px'
          }}
        />

        {/* --- Bottom Footer Bar --- */}
        <div
          className="footer-bottom-bar"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '20px',
            color: '#64748b',
            fontSize: '13px'
          }}
        >
          <div className="footer-copyright-text">
            &copy; {new Date().getFullYear()} {siteSettings.siteName || 'Estate'} Premium Properties. Equal Housing Opportunity.
          </div>

          <div className="footer-bottom-links" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
            <Link to="/privacy" className="bottom-link">Privacy Policy</Link>
            <Link to="/terms" className="bottom-link">Terms of Service</Link>
            <Link to="/privacy#cookies" className="bottom-link">Cookie Preferences</Link>

            {/* Admin Portal Pill Button */}
            <Link
              to="/admin"
              className="admin-badge-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 14px',
                borderRadius: '20px',
                backgroundColor: 'rgba(201, 160, 99, 0.12)',
                border: '1px solid rgba(201, 160, 99, 0.3)',
                color: 'var(--gold, #c9a063)',
                fontWeight: 600,
                fontSize: '12px',
                textDecoration: 'none',
                transition: 'all 0.25s ease'
              }}
            >
              <Shield size={12} />
              <span>Admin Portal</span>
            </Link>

            {/* Back to Top Button */}
            <button
              onClick={scrollToTop}
              title="Scroll back to top"
              aria-label="Scroll back to top of page"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#94a3b8',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                flexShrink: 0
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--primary, #006c6a)';
                e.currentTarget.style.color = '#ffffff';
                e.currentTarget.style.borderColor = 'var(--primary, #006c6a)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                e.currentTarget.style.color = '#94a3b8';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
              }}
            >
              <ArrowUp size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* --- Embedded Styles for Links, Social Pills, and Responsiveness --- */}
      <style>{`
        .site-footer {
          padding: 72px 0 32px;
          box-sizing: border-box;
          width: 100%;
        }

        .newsletter-card {
          padding: 36px 40px;
          border-radius: 20px;
          box-sizing: border-box;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 32px;
          margin-bottom: 56px;
        }

        .newsletter-text-col {
          flex: 1 1 500px;
          max-width: 560px;
          min-width: 0;
          box-sizing: border-box;
        }

        .newsletter-form-col {
          flex: 0 1 480px;
          max-width: 480px;
          min-width: 0;
          width: 100%;
          box-sizing: border-box;
        }

        .newsletter-form {
          display: flex;
          gap: 8px;
          position: relative;
          width: 100%;
          box-sizing: border-box;
          align-items: stretch;
        }

        .newsletter-input-wrap {
          position: relative;
          flex: 1 1 auto;
          min-width: 0;
          box-sizing: border-box;
        }

        .newsletter-input {
          width: 100%;
          height: 48px;
          box-sizing: border-box;
          background-color: rgba(11, 15, 23, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 12px;
          padding: 0 16px 0 44px;
          color: #ffffff;
          font-size: 14px;
          outline: none;
          transition: all 0.2s ease;
        }
        .newsletter-input:focus {
          border-color: var(--primary, #006c6a);
          box-shadow: 0 0 0 3px rgba(0, 108, 106, 0.2);
        }

        .newsletter-submit-btn {
          height: 48px;
          box-sizing: border-box;
          background-color: var(--primary, #006c6a);
          color: #ffffff;
          border: none;
          border-radius: 12px;
          padding: 0 24px;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          flex-shrink: 0;
          white-space: nowrap;
          transition: all 0.2s ease;
          box-shadow: 0 4px 14px rgba(0, 108, 106, 0.35);
        }

        .newsletter-disclaimer {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 10px;
          font-size: 11.5px;
          color: #64748b;
          line-height: 1.4;
          box-sizing: border-box;
        }

        .luxury-footer-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #94a3b8 !important;
          text-decoration: none;
          font-size: 13px;
          transition: all 0.2s ease;
        }
        .luxury-footer-link .link-arrow {
          opacity: 0;
          transform: translateX(-4px);
          transition: all 0.2s ease;
          color: var(--primary, #006c6a);
        }
        .luxury-footer-link:hover {
          color: #ffffff !important;
          transform: translateX(4px);
        }
        .luxury-footer-link:hover .link-arrow {
          opacity: 1;
          transform: translateX(0);
        }

        .social-pill {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background-color: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #94a3b8;
          transition: all 0.25s ease;
          flex-shrink: 0;
        }
        .social-pill:hover {
          background-color: var(--primary, #006c6a);
          border-color: var(--primary, #006c6a);
          color: #ffffff;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 108, 106, 0.4);
        }

        .bottom-link {
          color: #64748b !important;
          text-decoration: none;
          transition: color 0.2s ease;
        }
        .bottom-link:hover {
          color: #cbd5e1 !important;
        }

        .admin-badge-pill:hover {
          background-color: rgba(201, 160, 99, 0.22) !important;
          border-color: var(--gold, #c9a063) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(201, 160, 99, 0.25);
        }

        /* --- Tablet Breakpoint (768px - 1024px) --- */
        @media (max-width: 1024px) {
          .site-footer {
            padding: 56px 0 28px;
          }
          .footer-main-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 40px 32px !important;
          }
          .newsletter-card {
            flex-direction: column !important;
            align-items: stretch !important;
            padding: 32px 28px !important;
            gap: 24px !important;
            margin-bottom: 48px !important;
          }
          .newsletter-text-col {
            max-width: 100% !important;
            width: 100% !important;
            flex: none !important;
          }
          .newsletter-form-col {
            max-width: 100% !important;
            width: 100% !important;
            flex: none !important;
          }
          .newsletter-form {
            display: flex !important;
            flex-direction: row !important;
            width: 100% !important;
            gap: 10px !important;
          }
          .newsletter-input-wrap {
            flex: 1 1 auto !important;
            width: auto !important;
            min-width: 0 !important;
          }
          .newsletter-input {
            width: 100% !important;
            height: 48px !important;
          }
          .newsletter-submit-btn {
            height: 48px !important;
            padding: 0 24px !important;
            flex-shrink: 0 !important;
            white-space: nowrap !important;
          }
        }

        /* --- Small Tablet / Large Mobile Breakpoint (641px - 768px) --- */
        @media (max-width: 768px) {
          .site-footer {
            padding: 44px 0 24px;
          }
          .footer-bottom-bar {
            flex-direction: column !important;
            align-items: center !important;
            text-align: center !important;
            gap: 16px !important;
          }
          .footer-bottom-links {
            justify-content: center !important;
            gap: 14px !important;
          }
          .footer-copyright-text {
            text-align: center !important;
          }
        }

        /* --- Mobile Breakpoint (<= 640px) --- */
        @media (max-width: 640px) {
          .site-footer {
            padding: 40px 0 24px !important;
          }
          .footer-main-grid {
            grid-template-columns: minmax(0, 1fr) !important;
            gap: 32px !important;
          }
          .newsletter-card {
            padding: 22px 16px !important;
            border-radius: 16px !important;
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 20px !important;
            margin-bottom: 36px !important;
          }
          .newsletter-text-col {
            max-width: 100% !important;
            width: 100% !important;
          }
          .newsletter-badge {
            margin-bottom: 10px !important;
          }
          .newsletter-heading {
            font-size: 20px !important;
            line-height: 1.3 !important;
            margin-bottom: 6px !important;
          }
          .newsletter-desc {
            font-size: 13px !important;
            line-height: 1.55 !important;
          }
          .newsletter-form-col {
            max-width: 100% !important;
            width: 100% !important;
          }
          .newsletter-form {
            flex-direction: column !important;
            width: 100% !important;
            gap: 10px !important;
          }
          .newsletter-input-wrap {
            width: 100% !important;
          }
          .newsletter-input {
            width: 100% !important;
            height: 46px !important;
            padding: 0 14px 0 42px !important;
            font-size: 13.5px !important;
            border-radius: 10px !important;
          }
          .newsletter-submit-btn {
            width: 100% !important;
            height: 46px !important;
            padding: 0 16px !important;
            justify-content: center !important;
            font-size: 13.5px !important;
            border-radius: 10px !important;
          }
          .newsletter-disclaimer {
            display: flex !important;
            align-items: flex-start !important;
            gap: 6px !important;
            margin-top: 10px !important;
            font-size: 11.5px !important;
            line-height: 1.4 !important;
          }
          .consultation-cta-btn {
            width: 100% !important;
            justify-content: center !important;
          }
        }
      `}</style>
    </footer>
  );
}
