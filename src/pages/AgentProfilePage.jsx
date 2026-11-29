import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Award,
  Star,
  Building,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Send,
  Loader2,
  ChevronLeft,
  ArrowRight,
  ExternalLink,
  Shield,
  MessageSquare
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import api from '../api/axios';
import AgentSocialLinks from '../components/agent/AgentSocialLinks';

export default function AgentProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();

  const [agent, setAgent] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Inquiry message state
  const [messageForm, setMessageForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [submittingMessage, setSubmittingMessage] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [messageError, setMessageError] = useState('');

  useEffect(() => {
    if (!id) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    api.get(`/api/agents/${id}`)
      .then(res => {
        if (!isMounted) return;
        if (res.data && res.data.data) {
          const agentData = res.data.data;
          setAgent(agentData);
          if (Array.isArray(agentData.listings) && agentData.listings.length > 0) {
            setListings(agentData.listings.filter(l => l && typeof l === 'object'));
          } else {
            setListings([]);
          }
        }
      })
      .catch(err => {
        if (!isMounted) return;
        console.warn('Could not load agent:', err);
        setError('Agent profile not found or offline');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [id]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageForm.name.trim() || !messageForm.email.trim() || !messageForm.message.trim()) {
      setMessageError('Please enter your name, email, and message.');
      return;
    }

    setSubmittingMessage(true);
    setMessageError('');

    try {
      await api.post('/api/inquiries', {
        name: messageForm.name.trim(),
        email: messageForm.email.trim(),
        phone: messageForm.phone.trim(),
        subject: `Direct inquiry for Agent ${agent?.name || ''}`,
        message: messageForm.message.trim(),
        inquiryType: 'general'
      });
      setMessageSent(true);
      setMessageForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setMessageError(err.response?.data?.error || 'Failed to deliver message. Please try again.');
    } finally {
      setSubmittingMessage(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '24px', backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <Loader2 size={24} className="spin" style={{ color: 'var(--primary, #c9a063)', animation: 'spin 1s linear infinite' }} />
          <span style={{ fontWeight: 600, color: '#334155' }}>Loading Agent Profile...</span>
        </div>
      </div>
    );
  }

  if (error || !agent) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', padding: '40px 20px' }}>
        <div style={{ maxWidth: '480px', width: '100%', textAlign: 'center', backgroundColor: '#ffffff', borderRadius: '20px', padding: '48px 32px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
          <Shield size={48} style={{ color: 'var(--primary, #c9a063)', margin: '0 auto 16px', opacity: 0.8 }} />
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>Agent Profile Not Available</h2>
          <p style={{ fontSize: '14px', color: '#64748b', margin: '0 0 24px' }}>
            We could not locate this agent profile. They may have updated their credentials or transitioned agencies.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link
              to="/#agents"
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                backgroundColor: 'var(--primary, #c9a063)',
                color: '#ffffff',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: '13px'
              }}
            >
              Browse All Agents
            </Link>
            <Link
              to="/listings"
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                backgroundColor: '#f1f5f9',
                color: '#334155',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: '13px'
              }}
            >
              View Properties
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const photo = agent.photo || agent.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80';

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '100px' }}>
      {/* Top Breadcrumb */}
      <div style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '14px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748b' }}>
          <Link to="/" style={{ color: '#64748b', textDecoration: 'none' }}>Home</Link>
          <span>/</span>
          <Link to="/#agents" style={{ color: '#64748b', textDecoration: 'none' }}>Agents</Link>
          <span>/</span>
          <span style={{ color: '#0f172a', fontWeight: 600 }}>{agent.name}</span>
        </div>
      </div>

      <div className="container" style={{ marginTop: '32px' }}>
        {/* Hero Card Banner */}
        <div style={{
          borderRadius: '24px',
          background: 'linear-gradient(135deg, #0b1120 0%, #1e293b 100%)',
          color: '#ffffff',
          padding: '40px',
          boxShadow: '0 20px 40px -10px rgba(0,0,0,0.3)',
          marginBottom: '36px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ display: 'flex', gap: '32px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              overflow: 'hidden',
              border: '3px solid var(--primary, #c9a063)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
              flexShrink: 0,
              backgroundColor: '#1e293b'
            }}>
              <img src={photo} alt={agent.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>

            <div style={{ flex: 1, minWidth: '260px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px 10px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(201, 160, 99, 0.2)',
                  color: 'var(--primary, #c9a063)',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase'
                }}>
                  <Award size={12} />
                  {agent.agentType === 'business_owner' ? '🏢 Registered Agency Owner' : agent.agentType === 'freelancer' ? '💼 Freelance Consultant' : '🤝 Licensed Broker'}
                </span>
                {agent.licenseNumber && (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '3px 10px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    color: '#34d399',
                    fontSize: '11px',
                    fontWeight: 700
                  }}>
                    <Shield size={12} />
                    Reg: {agent.licenseNumber}
                  </span>
                )}
                <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '13px', color: '#f59e0b', fontWeight: 700 }}>
                  <Star size={14} fill="#f59e0b" />
                  {agent.rating || 4.9} Rating
                </span>
              </div>

              <h1 style={{ fontSize: '32px', fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.5px', color: '#ffffff' }}>
                {agent.name}
              </h1>

              <p style={{ margin: '0 0 8px', fontSize: '15px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <Building size={16} style={{ color: 'var(--primary, #c9a063)' }} />
                <span style={{ color: '#ffffff', fontWeight: 600 }}>
                  {agent.agentType === 'broker' ? (agent.companyName || agent.agency || 'Estate Luxury Group') : (agent.businessName || agent.agency || 'Estate Luxury Group')}
                </span>
                <span>•</span>
                <span>{agent.yearsOfExperience !== undefined ? agent.yearsOfExperience : 10} Years Experience</span>
                {(agent.city || agent.country) && (
                  <>
                    <span>•</span>
                    <span>{[agent.city, agent.country].filter(Boolean).join(', ')}</span>
                  </>
                )}
                {agent.licenseNumber && (
                  <>
                    <span>•</span>
                    <span style={{ color: '#34d399' }}>Lic: {agent.licenseNumber}</span>
                  </>
                )}
              </p>

              {agent.specialization && (
                <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--primary, #c9a063)', fontWeight: 600 }}>
                  Focus & Specialization: {agent.specialization}
                </p>
              )}

              {/* Contact actions */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {agent.phone && (
                  <a
                    href={`tel:${agent.phone.replace(/[^0-9+]/g, '')}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 18px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--primary, #c9a063)',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '13px',
                      textDecoration: 'none'
                    }}
                  >
                    <Phone size={14} />
                    <span>Call {agent.phone}</span>
                  </a>
                )}
                {agent.email && (
                  <a
                    href={`mailto:${agent.email}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 18px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '13px',
                      textDecoration: 'none',
                      border: '1px solid rgba(255,255,255,0.2)'
                    }}
                  >
                    <Mail size={14} />
                    <span>Email Agent</span>
                  </a>
                )}
                {/* Verified Social Media & Public Links */}
                <AgentSocialLinks agent={agent} variant="pills" theme="dark" />
              </div>
            </div>
          </div>
        </div>

        {/* Two-column layout: Left details & listings, Right message form */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '32px' }}>
          
          {/* Main Content Column */}
          <div style={{ gridColumn: 'span 8' }} className="agent-main-col">
            
            {/* Online Presence & Channels Card */}
            <AgentSocialLinks agent={agent} variant="cards" theme="light" />

            {/* Biography Card */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '32px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
              marginBottom: '32px'
            }}>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 12px' }}>
                About {agent.name}
              </h2>
              <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.7, margin: 0 }}>
                {agent.bio || `${agent.name} is a distinguished real estate professional with ${agent.agency || 'Estate Luxury Group'}, providing premier advisory, valuation, and marketing representation for discerning homeowners, prospective buyers, and portfolio investors.`}
              </p>
            </div>

            {/* Active Listings Section */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '32px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 16px rgba(0,0,0,0.03)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 4px' }}>
                    Active Properties & Listings ({listings.length})
                  </h2>
                  <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                    Exclusive homes represented by {agent.name}
                  </p>
                </div>
              </div>

              {listings.length > 0 ? (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                  gap: '20px'
                }}>
                  {listings.map(prop => {
                    const img = (Array.isArray(prop.images) && prop.images[0]) || prop.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80';
                    return (
                      <div
                        key={prop._id || prop.id}
                        onClick={() => navigate(`/properties/${prop._id || prop.id}`)}
                        style={{
                          borderRadius: '16px',
                          overflow: 'hidden',
                          border: '1px solid #e2e8f0',
                          backgroundColor: '#ffffff',
                          cursor: 'pointer',
                          transition: 'transform 0.2s, box-shadow 0.2s',
                          display: 'flex',
                          flexDirection: 'column'
                        }}
                        onMouseOver={e => {
                          e.currentTarget.style.transform = 'translateY(-4px)';
                          e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.08)';
                        }}
                        onMouseOut={e => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <div style={{ height: '160px', position: 'relative' }}>
                          <img src={img} alt={prop.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <span style={{
                            position: 'absolute',
                            top: '10px',
                            left: '10px',
                            backgroundColor: prop.type === 'rent' ? '#0f172a' : 'var(--primary, #c9a063)',
                            color: '#ffffff',
                            fontSize: '11px',
                            fontWeight: 800,
                            padding: '3px 10px',
                            borderRadius: '4px',
                            textTransform: 'uppercase'
                          }}>
                            FOR {prop.type === 'rent' ? 'RENT' : 'SALE'}
                          </span>
                        </div>
                        <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                          <div>
                            <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--primary, #c9a063)', marginBottom: '4px' }}>
                              {formatPrice(prop.price)}
                              {prop.type === 'rent' && <span style={{ fontSize: '12px', fontWeight: 500, color: '#64748b' }}>/mo</span>}
                            </div>
                            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {prop.title}
                            </h3>
                            <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>
                              {prop.address?.street ? `${prop.address.street}, ` : ''}{prop.address?.city || 'Prime Location'}
                            </p>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px', color: '#64748b', marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                            {prop.bedrooms !== undefined && <span>{prop.bedrooms} Beds</span>}
                            {prop.bathrooms !== undefined && <span>{prop.bathrooms} Baths</span>}
                            {prop.areaSqft && <span>• {prop.areaSqft} sqft</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ padding: '40px 20px', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '14px', color: '#64748b' }}>
                  No active listings currently listed under this agent.
                </div>
              )}
            </div>

          </div>

          {/* Right Inquiry Column */}
          <div style={{ gridColumn: 'span 4' }} className="agent-sidebar-col">
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '28px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
              position: 'sticky',
              top: '24px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <MessageSquare size={20} style={{ color: 'var(--primary, #c9a063)' }} />
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  Contact {agent.name}
                </h3>
              </div>
              <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px', lineHeight: 1.5 }}>
                Send a direct inquiry regarding property representations, scheduled private viewings, or portfolio valuations.
              </p>

              {messageSent ? (
                <div style={{
                  padding: '24px',
                  backgroundColor: '#f0fdf4',
                  borderRadius: '12px',
                  textAlign: 'center',
                  border: '1px solid #bbf7d0',
                  color: '#166534'
                }}>
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>✓</div>
                  <h4 style={{ margin: '0 0 6px', fontWeight: 700 }}>Inquiry Delivered!</h4>
                  <p style={{ margin: 0, fontSize: '12px', color: '#15803d' }}>
                    {agent.name} has received your direct message and will respond shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {messageError && (
                    <div style={{ padding: '8px 12px', backgroundColor: '#fef2f2', color: '#dc2626', borderRadius: '8px', fontSize: '12px' }}>
                      {messageError}
                    </div>
                  )}
                  <div>
                    <input
                      type="text"
                      placeholder="Your Full Name *"
                      required
                      value={messageForm.name}
                      onChange={e => setMessageForm({ ...messageForm, name: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <input
                      type="email"
                      placeholder="Your Email Address *"
                      required
                      value={messageForm.email}
                      onChange={e => setMessageForm({ ...messageForm, email: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <input
                      type="tel"
                      placeholder="Your Phone Number"
                      value={messageForm.phone}
                      onChange={e => setMessageForm({ ...messageForm, phone: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <textarea
                      placeholder={`Hello ${agent.name}, I am interested in discussing your active listings and representation...`}
                      required
                      rows={4}
                      value={messageForm.message}
                      onChange={e => setMessageForm({ ...messageForm, message: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px', resize: 'vertical' }}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingMessage}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--primary, #c9a063)',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      marginTop: '4px'
                    }}
                  >
                    {submittingMessage ? (
                      <>
                        <Loader2 size={16} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        <span>Send Message to Agent</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @media (max-width: 900px) {
          .agent-main-col {
            grid-column: span 12 !important;
          }
          .agent-sidebar-col {
            grid-column: span 12 !important;
          }
        }
      `}</style>
    </div>
  );
}

