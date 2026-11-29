import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Shield,
  Scale,
  Building2,
  Camera,
  AlertTriangle,
  Lock,
  Gavel,
  RefreshCw,
  Mail,
  ChevronRight,
  ExternalLink,
  ArrowRight
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function TermsOfService() {
  const { siteSettings } = useSiteSettings();
  const [activeSection, setActiveSection] = useState('acceptance');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const sections = [
    { id: 'acceptance', title: '1. Acceptance of Terms', icon: FileText },
    { id: 'scope', title: '2. Advisory Scope & Role', icon: Building2 },
    { id: 'accuracy', title: '3. Property Listings & Accuracy', icon: Shield },
    { id: 'brokerage', title: '4. Broker Representation & Ethics', icon: Scale },
    { id: 'ip', title: '5. Intellectual Property & Media', icon: Camera },
    { id: 'conduct', title: '6. Prohibited Activities & Security', icon: Lock },
    { id: 'liability', title: '7. Limitation of Liability', icon: AlertTriangle },
    { id: 'arbitration', title: '8. Dispute Resolution & Arbitration', icon: Gavel },
    { id: 'modifications', title: '9. Revisions & Severability', icon: RefreshCw },
    { id: 'contact', title: '10. Legal Contact & Notices', icon: Mail }
  ];

  const scrollToSection = (id) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -90;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <div style={{ backgroundColor: '#ffffff', minHeight: '100vh', color: '#121824' }}>
      {/* Hero Header */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0b0f17 0%, #121824 50%, #002e2d 100%)',
          color: '#ffffff',
          padding: '70px 24px 50px',
          borderBottom: '1px solid rgba(201, 160, 99, 0.25)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Ambient Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            right: '10%',
            width: '450px',
            height: '450px',
            background: 'radial-gradient(circle, rgba(0, 108, 106, 0.25) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />

        <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          {/* Breadcrumb */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              color: '#94a3b8',
              marginBottom: '20px'
            }}
          >
            <Link to="/" style={{ color: '#94a3b8', textDecoration: 'none' }}>Home</Link>
            <ChevronRight size={14} />
            <span style={{ color: '#c9a063' }}>Legal & Compliance</span>
            <ChevronRight size={14} />
            <span style={{ color: '#ffffff' }}>Terms of Service</span>
          </div>

          {/* Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '24px',
              backgroundColor: 'rgba(201, 160, 99, 0.12)',
              border: '1px solid rgba(201, 160, 99, 0.3)',
              color: '#c9a063',
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '18px'
            }}
          >
            <Scale size={14} />
            Global Platform Governance & User Agreement
          </div>

          {/* Heading */}
          <h1
            style={{
              fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)',
              fontSize: 'clamp(32px, 5vw, 46px)',
              fontWeight: 700,
              lineHeight: 1.15,
              marginBottom: '16px',
              color: '#ffffff'
            }}
          >
            Terms of Service
          </h1>

          <p
            style={{
              fontSize: '16px',
              lineHeight: 1.6,
              color: '#cbd5e1',
              maxWidth: '780px',
              marginBottom: '28px'
            }}
          >
            These Terms of Service constitute a legally binding agreement between you and {siteSettings.siteName || 'Estate'}, governing your access to and use of our international luxury real estate platform, proprietary listings, and private advisory services.
          </p>

          {/* Last Updated & Switcher Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
              paddingTop: '20px',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#94a3b8' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
              <span>Effective Date: <strong>November 2026</strong></span>
              <span style={{ opacity: 0.4 }}>|</span>
              <span>Version: 3.4.0 (Global Harmonized)</span>
            </div>

            {/* Legal Document Switcher */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link
                to="/privacy"
                style={{
                  padding: '7px 16px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#cbd5e1',
                  textDecoration: 'none',
                  fontSize: '13px',
                  fontWeight: 500,
                  transition: 'all 0.2s'
                }}
              >
                ← Privacy Policy
              </Link>
              <span
                style={{
                  padding: '7px 16px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--primary, #006c6a)',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600
                }}
              >
                Terms of Service
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Body with Sidebar Table of Contents */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '50px 24px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 280px', gap: '48px', alignItems: 'start' }} className="legal-layout-grid">
          {/* Main Legal Content */}
          <main style={{ minWidth: 0, fontSize: '15px', lineHeight: 1.8, color: '#334155' }}>
            
            {/* Quick Summary Card */}
            <div
              style={{
                backgroundColor: 'rgba(201, 160, 99, 0.05)',
                border: '1px solid rgba(201, 160, 99, 0.25)',
                borderLeft: '4px solid #c9a063',
                borderRadius: '8px',
                padding: '24px 28px',
                marginBottom: '40px'
              }}
            >
              <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0f172a', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Scale size={18} color="#c9a063" />
                Agreement Summary & Client Rights
              </h3>
              <p style={{ margin: 0, color: '#475569', fontSize: '14.5px' }}>
                Please review these Terms of Service carefully before utilizing our website or scheduling property viewings. Our platform serves as an exclusive marketing showcase and certified advisory bridge. All published architectural representations, pricing estimates, and property specifications are subject to independent verification.
              </p>
            </div>

            {/* Section 1 */}
            <section id="acceptance" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <FileText size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  1. Acceptance of Terms
                </h2>
              </div>
              <p>
                By accessing, browsing, or utilizing the services provided by {siteSettings.siteName || 'Estate'} ("Company", "we", "us", or "our"), including our web portal, mobile responsive views, VIP registry dispatches, and agent communications, you agree to be bound unconditionally by these Terms of Service.
              </p>
              <p>
                If you do not agree to these terms in their entirety, you must discontinue using our services immediately. Use of this platform constitutes representation and warranty that you are at least 18 years of age (or the legal age of majority in your jurisdiction) and possess full legal capacity to enter into binding agreements.
              </p>
              <p>
                Your privacy is paramount to us. Please review our <Link to="/privacy" style={{ color: 'var(--primary, #006c6a)', fontWeight: 600, textDecoration: 'underline' }}>Privacy Policy</Link>, which describes our data governance and client confidentiality protocols and is incorporated into these terms by reference.
              </p>
            </section>

            {/* Section 2 */}
            <section id="scope" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Building2 size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  2. Advisory Scope & Platform Role
                </h2>
              </div>
              <p>
                {siteSettings.siteName || 'Estate'} operates a premier real estate marketing and digital advisory network connecting prospective buyers, discerning tenants, property owners, and certified professional brokers.
              </p>
              <p>
                Unless explicitly stated in a signed written representation agreement, our platform does not act as a direct buyer or seller of real property, nor do we act as a title insurer, escrow holder, certified general appraiser, or structural engineering firm. Users must retain licensed independent legal, financial, and architectural counsel to evaluate real estate transactions.
              </p>
            </section>

            {/* Section 3 */}
            <section id="accuracy" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Shield size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  3. Property Listings & Listing Accuracy Disclaimers
                </h2>
              </div>
              <p>
                All property listings, specifications, floor plans, pricing indications, currency conversions, lot dimensions, and architectural descriptions featured on this portal are deemed reliable at the time of publication but are not guaranteed:
              </p>
              <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Representations Subject to Verification:</strong> Square footage calculations, room counts, boundaries, HOA fees, property taxes, and zoning designations are approximate and must be verified independently by purchasers.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Dynamic Multi-Currency Pricing:</strong> Foreign exchange rates and non-USD pricing quotations are calculated using dynamic indicators for client convenience and do not constitute an irrevocable purchase price or binding foreign currency contract.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Prior Sale & Availability:</strong> All properties are subject to prior sale, lease, price revision, or withdrawal from the market without prior notice.
                </li>
              </ul>
            </section>

            {/* Section 4 */}
            <section id="brokerage" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Scale size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  4. Real Estate Broker & Advisor Representation
                </h2>
              </div>
              <p>
                Agents and brokers featured on this platform are independent licensed professionals operating under their respective national and regional statutory regulatory authorities (including RERA in India & UAE, State Real Estate Commissions in the United States, and Property Redress Schemes in the United Kingdom).
              </p>
              <p>
                All participating agents warrant that they hold valid, active operating licenses and comply with national fair housing statutes, the Code of Ethics of the National Association of Realtors (NAR) or equivalent international governing boards, and local consumer disclosure standards.
              </p>
            </section>

            {/* Section 5 */}
            <section id="ip" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Camera size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  5. Intellectual Property & Architectural Photography
                </h2>
              </div>
              <p>
                All content published on this platform—including high-resolution architectural photography, aerial drone cinematography, 3D interactive virtual tours, floor plans, editorial copy, logo emblems, and proprietary UI styling—is protected by international copyright, trademark, and intellectual property conventions:
              </p>
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '20px 24px',
                  margin: '18px 0'
                }}
              >
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                  Restrictions on Media Usage:
                </h4>
                <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
                  You may not copy, scrape, download, reproduce, republish, broadcast, or commercially exploit any architectural imagery, listing descriptions, or agent profiles without the prior express written authorization of {siteSettings.siteName || 'Estate'} or the copyright holder.
                </p>
              </div>
            </section>

            {/* Section 6 */}
            <section id="conduct" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Lock size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  6. Prohibited Activities & Platform Security
                </h2>
              </div>
              <p>
                Users agree not to engage in any conduct that compromises the integrity, availability, or security of our services, including:
              </p>
              <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
                <li style={{ marginBottom: '8px' }}>
                  Deploying automated scrapers, crawlers, or harvesting tools to extract listing inventories or private client registry endpoints.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  Injecting malicious code, SQL/NoSQL payloads, Cross-Site Scripting (XSS) vectors, or attempting server privilege escalation.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  Submitting fraudulent inquiries, impersonating licensed brokers or high-net-worth buyers, or forging proof of funds.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  Bypassing authentication gates or accessing the Admin Console without verified administrative authorization.
                </li>
              </ul>
            </section>

            {/* Section 7 */}
            <section id="liability" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <AlertTriangle size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  7. Disclaimers of Warranties & Limitation of Liability
                </h2>
              </div>
              <p>
                THE PLATFORM, CONTENT, AND SERVICES ARE PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
              </p>
              <p>
                TO THE FULLEST EXTENT PERMISSIBLE UNDER APPLICABLE LAW, IN NO EVENT SHALL {siteSettings.siteName?.toUpperCase() || 'ESTATE'}, ITS DIRECTORS, EMPLOYEES, AFFILIATES, OR LICENSED ADVISORS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, PUNITIVE, OR CONSEQUENTIAL DAMAGES (INCLUDING LOSS OF PROFITS, DATA LOSS, OR REAL ESTATE TRANSACTION INTERRUPTIONS) ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF OUR SERVICES.
              </p>
            </section>

            {/* Section 8 */}
            <section id="arbitration" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Gavel size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  8. Governing Law & Binding Arbitration
                </h2>
              </div>
              <p>
                These Terms of Service and any dispute arising from your interaction with our platform shall be governed by and construed in accordance with the laws of the State of New York, USA, without regard to conflict of law principles.
              </p>
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '20px 24px',
                  margin: '18px 0'
                }}
              >
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                  Mandatory Dispute Resolution & Class Action Waiver:
                </h4>
                <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
                  Any controversy or claim arising out of or relating to these terms shall be settled by binding individual arbitration administered by the American Arbitration Association (AAA) under its Commercial Arbitration Rules. You agree to resolve all disputes solely on an individual basis and explicitly waive any right to participate in a class action lawsuit or representative proceeding.
                </p>
              </div>
            </section>

            {/* Section 9 */}
            <section id="modifications" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <RefreshCw size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  9. Revisions & Severability
                </h2>
              </div>
              <p>
                We reserve the right to amend these Terms of Service at any time to reflect legislative updates, market regulations, or platform advancements. Revisions take effect immediately upon posting to this page with an updated effective date.
              </p>
              <p>
                If any provision of these terms is adjudicated to be unlawful, void, or unenforceable, that provision shall be deemed severable and shall not affect the validity and enforceability of any remaining provisions.
              </p>
            </section>

            {/* Section 10 */}
            <section id="contact" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Mail size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  10. Legal Contact & Official Notices
                </h2>
              </div>
              <p>
                Official legal notices, regulatory inquiries, and questions regarding these Terms of Service may be submitted directly to our General Legal Counsel:
              </p>
              
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '24px 28px',
                  marginTop: '16px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '20px'
                }}
              >
                <div>
                  <div style={{ fontSize: '12px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 700, marginBottom: '4px' }}>
                    Corporate Office
                  </div>
                  <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '15px' }}>
                    {siteSettings.siteName || 'Estate'} Legal Affairs
                  </div>
                  <div style={{ color: '#64748b', fontSize: '14px' }}>
                    500 Fifth Avenue, 42nd Floor<br />
                    New York, NY 10110, USA
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '12px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 700, marginBottom: '4px' }}>
                    Electronic Legal Communication
                  </div>
                  <div style={{ color: '#0f172a', fontSize: '14px', marginBottom: '4px' }}>
                    Email: <a href={`mailto:${siteSettings.email || 'legal@estate.com'}`} style={{ color: 'var(--primary, #006c6a)', fontWeight: 600 }}>{siteSettings.email || 'legal@estate.com'}</a>
                  </div>
                  <div style={{ color: '#0f172a', fontSize: '14px' }}>
                    Telephone: <span style={{ fontWeight: 600 }}>{siteSettings.phone || '+1 (212) 555-0199'}</span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '28px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <Link
                  to="/privacy"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 20px',
                    borderRadius: '6px',
                    backgroundColor: 'var(--primary, #006c6a)',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontWeight: 600,
                    textDecoration: 'none'
                  }}
                >
                  View Privacy Policy <ArrowRight size={15} />
                </Link>
                <Link
                  to="/contact"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 20px',
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #cbd5e1',
                    color: '#334155',
                    fontSize: '14px',
                    fontWeight: 600,
                    textDecoration: 'none'
                  }}
                >
                  Contact Concierge <ExternalLink size={14} />
                </Link>
              </div>
            </section>

          </main>

          {/* Sticky Table of Contents Sidebar */}
          <aside
            style={{
              position: 'sticky',
              top: '100px',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '24px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.02)'
            }}
            className="legal-toc-sidebar"
          >
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#64748b',
                marginBottom: '16px',
                paddingBottom: '10px',
                borderBottom: '1px solid #e2e8f0'
              }}
            >
              Table of Contents
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {sections.map((sec) => {
                const IconComponent = sec.icon;
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    onClick={() => scrollToSection(sec.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      textAlign: 'left',
                      border: 'none',
                      backgroundColor: isActive ? 'rgba(0, 108, 106, 0.1)' : 'transparent',
                      color: isActive ? 'var(--primary, #006c6a)' : '#475569',
                      fontWeight: isActive ? 700 : 500,
                      fontSize: '13.5px',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      width: '100%'
                    }}
                  >
                    <IconComponent size={15} color={isActive ? 'var(--primary, #006c6a)' : '#94a3b8'} />
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {sec.title}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div
              style={{
                marginTop: '24px',
                paddingTop: '16px',
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                Related Documents:
              </div>
              <Link
                to="/privacy"
                style={{
                  fontSize: '13px',
                  color: 'var(--primary, #006c6a)',
                  fontWeight: 600,
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                ← Privacy Policy
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

