import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Phone,
  Mail,
  MapPin,
  Building,
  Award,
  Star,
  CheckCircle,
  ExternalLink,
  MessageSquare,
  Send,
  Loader2,
  Calendar,
  Bed,
  Bath,
  Maximize2
} from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import api from '../../api/axios';
import AgentSocialLinks from './AgentSocialLinks';

export default function AgentProfileModal({ agentId, initialAgent, onClose }) {
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();

  const [agent, setAgent] = useState(initialAgent || null);
  const [loading, setLoading] = useState(!initialAgent);
  const [listings, setListings] = useState(() => {
    if (Array.isArray(initialAgent?.listings) && initialAgent.listings.length > 0) {
      return initialAgent.listings.filter(l => l && typeof l === 'object' && l.title);
    }
    return [];
  });

  // Quick message state
  const [messageForm, setMessageForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [submittingMessage, setSubmittingMessage] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [messageError, setMessageError] = useState('');

  // Fetch full agent details and ensure listings are loaded
  useEffect(() => {
    const targetId = agentId || initialAgent?._id || initialAgent?.id || initialAgent?.email;
    if (!targetId) return;

    let isMounted = true;
    api.get(`/api/agents/${targetId}`)
      .then(res => {
        if (isMounted && res.data && res.data.data) {
          const fetchedAgent = res.data.data;
          setAgent(fetchedAgent);
          if (Array.isArray(fetchedAgent.listings) && fetchedAgent.listings.length > 0) {
            const valid = fetchedAgent.listings.filter(l => l && typeof l === 'object');
            setListings(valid);
          } else {
            setListings([]);
          }
        }
      })
      .catch(err => {
        console.warn('Could not fetch full agent details, falling back:', err);
        setListings([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [agentId, initialAgent]);

  // Handle direct inquiry submission to this agent
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageForm.name.trim() || !messageForm.email.trim() || !messageForm.message.trim()) {
      setMessageError('Please enter your name, email, and message.');
      return;
    }

    setSubmittingMessage(true);
    setMessageError('');

    try {
      const payload = {
        name: messageForm.name.trim(),
        email: messageForm.email.trim(),
        phone: messageForm.phone.trim(),
        subject: `Direct inquiry for Agent ${agent?.name || ''}`,
        message: messageForm.message.trim(),
        inquiryType: 'general'
      };

      await api.post('/api/inquiries', payload);
      setMessageSent(true);
      setMessageForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setMessageError(err.response?.data?.error || 'Failed to deliver message. Please try again.');
    } finally {
      setSubmittingMessage(false);
    }
  };

  // Lock body scroll and register Escape key listener while modal is open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const currentAgent = agent || initialAgent;

  if (!currentAgent && loading) {
    if (typeof document === 'undefined') return null;
    return createPortal(
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(11, 15, 23, 0.8)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 999999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '32px',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          zIndex: 1000000
        }}>
          <Loader2 size={24} className="spin" style={{ animation: 'spin 1s linear infinite', color: 'var(--primary, #c9a063)' }} />
          <span style={{ fontWeight: 600, color: '#0f172a' }}>Loading Agent Profile...</span>
        </div>
      </div>,
      document.body
    );
  }

  if (!currentAgent) return null;
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(11, 15, 23, 0.8)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 999999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        overflowY: 'auto'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          maxWidth: '840px',
          width: '100%',
          maxHeight: 'calc(100vh - 48px)',
          margin: 'auto',
          overflowY: 'auto',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1000000
        }}
      >
        {/* Top Hero Banner */}
        <div style={{
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '32px 32px 28px',
          position: 'relative',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          background: 'linear-gradient(135deg, #0b1120 0%, #1e293b 100%)'
        }}>
          {/* Close Button */}
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              color: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
            aria-label="Close Profile"
          >
            <X size={20} />
          </button>

          <div style={{ display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Agent Photo */}
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              overflow: 'hidden',
              border: '3px solid var(--primary, #c9a063)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
              flexShrink: 0,
              backgroundColor: '#1e293b'
            }}>
              <img
                src={currentAgent.photo || currentAgent.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'}
                alt={currentAgent.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            {/* Agent Identity */}
            <div style={{ flex: 1, minWidth: '240px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(201, 160, 99, 0.2)',
                  color: 'var(--primary, #c9a063)',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase'
                }}>
                  <Award size={12} />
                  {currentAgent.agentType === 'business_owner' ? '🏢 Business Owner' : currentAgent.agentType === 'freelancer' ? '💼 Freelancer' : '🤝 Broker'}
                </span>
                {currentAgent.licenseNumber && (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    color: '#34d399',
                    fontSize: '11px',
                    fontWeight: 700
                  }}>
                    <CheckCircle size={12} />
                    Reg: {currentAgent.licenseNumber}
                  </span>
                )}
                <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '12px', color: '#f59e0b', fontWeight: 700 }}>
                  <Star size={13} fill="#f59e0b" />
                  {currentAgent.rating || 4.9} Rating
                </span>
              </div>

              <h2 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 4px', letterSpacing: '-0.3px', color: '#ffffff' }}>
                {currentAgent.name}
              </h2>

              <p style={{ margin: '0 0 4px', fontSize: '14px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <Building size={14} style={{ color: 'var(--primary, #c9a063)' }} />
                <span style={{ color: '#ffffff', fontWeight: 600 }}>
                  {currentAgent.agentType === 'broker' ? (currentAgent.companyName || currentAgent.agency || 'Estate Luxury Group') : (currentAgent.businessName || currentAgent.agency || 'Estate Luxury Group')}
                </span>
                {currentAgent.yearsOfExperience !== undefined && (
                  <>
                    <span>•</span>
                    <span>{currentAgent.yearsOfExperience} Years Experience</span>
                  </>
                )}
                {(currentAgent.city || currentAgent.country) && (
                  <>
                    <span>•</span>
                    <span>{[currentAgent.city, currentAgent.country].filter(Boolean).join(', ')}</span>
                  </>
                )}
              </p>

              {currentAgent.specialization && (
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--primary, #c9a063)', fontWeight: 600 }}>
                  Specialization: {currentAgent.specialization}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* Quick Actions (Call & Email) */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {currentAgent.phone && (
              <a
                href={`tel:${currentAgent.phone.replace(/[^0-9+]/g, '')}`}
                style={{
                  flex: 1,
                  minWidth: '180px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '12px 20px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--primary, #c9a063)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '14px',
                  textDecoration: 'none',
                  boxShadow: '0 4px 12px rgba(201, 160, 99, 0.25)'
                }}
              >
                <Phone size={16} />
                <span>Call {currentAgent.phone}</span>
              </a>
            )}

            {currentAgent.email && (
              <a
                href={`mailto:${currentAgent.email}`}
                style={{
                  flex: 1,
                  minWidth: '180px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '12px 20px',
                  borderRadius: '10px',
                  backgroundColor: '#f1f5f9',
                  color: '#0f172a',
                  fontWeight: 700,
                  fontSize: '14px',
                  textDecoration: 'none',
                  border: '1px solid #cbd5e1'
                }}
              >
                <Mail size={16} />
                <span>Email Agent</span>
              </a>
            )}
          </div>

          {/* Online Presence & Social Links */}
          <AgentSocialLinks agent={currentAgent} variant="pills" theme="light" />

          {/* Professional Biography */}
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>
              About {currentAgent.name}
            </h3>
            <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.7, margin: 0 }}>
              {currentAgent.bio ||
                `${currentAgent.name} is a dedicated luxury real estate consultant at ${currentAgent.agency || 'Estate Luxury Group'}, providing premier representation and advisory services for high-value properties, discerning buyers, and global investors.`}
            </p>
          </div>

          {/* Active Listings Section */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Active Properties & Listings ({listings.length})
              </h3>
            </div>

            {listings.length > 0 ? (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                gap: '16px'
              }}>
                {listings.map(prop => {
                  const image = (Array.isArray(prop.images) && prop.images[0]) || prop.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80';
                  return (
                    <div
                      key={prop._id || prop.id}
                      onClick={() => {
                        onClose();
                        navigate(`/properties/${prop._id || prop.id}`);
                      }}
                      style={{
                        borderRadius: '12px',
                        overflow: 'hidden',
                        border: '1px solid #e2e8f0',
                        backgroundColor: '#ffffff',
                        cursor: 'pointer',
                        transition: 'transform 0.2s, box-shadow 0.2s'
                      }}
                      onMouseOver={e => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.08)';
                      }}
                      onMouseOut={e => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      <div style={{ height: '130px', position: 'relative' }}>
                        <img src={image} alt={prop.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <span style={{
                          position: 'absolute',
                          top: '8px',
                          left: '8px',
                          backgroundColor: prop.type === 'rent' ? '#0f172a' : 'var(--primary, #c9a063)',
                          color: '#ffffff',
                          fontSize: '10px',
                          fontWeight: 800,
                          padding: '2px 8px',
                          borderRadius: '4px',
                          textTransform: 'uppercase'
                        }}>
                          FOR {prop.type === 'rent' ? 'RENT' : 'SALE'}
                        </span>
                      </div>
                      <div style={{ padding: '12px' }}>
                        <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--primary, #c9a063)', marginBottom: '2px' }}>
                          {formatPrice(prop.price)}
                          {prop.type === 'rent' && <span style={{ fontSize: '11px', fontWeight: 500, color: '#64748b' }}>/mo</span>}
                        </div>
                        <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {prop.title}
                        </h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '11px', color: '#64748b' }}>
                          {prop.bedrooms !== undefined && <span>{prop.bedrooms} Beds</span>}
                          {prop.bathrooms !== undefined && <span>{prop.bathrooms} Baths</span>}
                          {prop.address?.city && <span>• {prop.address.city}</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{
                padding: '24px',
                textAlign: 'center',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                color: '#64748b',
                fontSize: '13px'
              }}>
                No public property listings currently active under this agent.
              </div>
            )}
          </div>

          {/* Direct Message Form */}
          <div style={{
            backgroundColor: '#f8fafc',
            borderRadius: '16px',
            padding: '24px',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <MessageSquare size={18} style={{ color: 'var(--primary, #c9a063)' }} />
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Direct Inquiry to {currentAgent.name}
              </h3>
            </div>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
              Send a direct message and {currentAgent.name} will respond to your contact details promptly.
            </p>

            {messageSent ? (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '16px',
                borderRadius: '10px',
                backgroundColor: '#dcfce7',
                color: '#15803d',
                fontWeight: 600,
                fontSize: '14px'
              }}>
                <CheckCircle size={20} />
                <span>Your message has been sent directly to {currentAgent.name}!</span>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {messageError && (
                  <div style={{ color: '#dc2626', fontSize: '13px', fontWeight: 600 }}>{messageError}</div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                  <input
                    type="text"
                    required
                    placeholder="Your Name *"
                    value={messageForm.name}
                    onChange={e => setMessageForm({ ...messageForm, name: e.target.value })}
                    style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                  />
                  <input
                    type="email"
                    required
                    placeholder="Your Email *"
                    value={messageForm.email}
                    onChange={e => setMessageForm({ ...messageForm, email: e.target.value })}
                    style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                  />
                  <input
                    type="tel"
                    placeholder="Phone (Optional)"
                    value={messageForm.phone}
                    onChange={e => setMessageForm({ ...messageForm, phone: e.target.value })}
                    style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder={`Hi ${currentAgent.name}, I am interested in exploring properties represented by your agency...`}
                  value={messageForm.message}
                  onChange={e => setMessageForm({ ...messageForm, message: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', resize: 'vertical' }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="submit"
                    disabled={submittingMessage}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: 'var(--primary, #c9a063)',
                      color: '#ffffff',
                      border: 'none',
                      padding: '10px 22px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: submittingMessage ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {submittingMessage ? (
                      <>
                        <Loader2 size={14} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        <span>Send Inquiry</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>,
    document.body
  );
}

