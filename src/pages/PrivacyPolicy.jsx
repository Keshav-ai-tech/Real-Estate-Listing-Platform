import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Lock,
  Eye,
  FileText,
  UserCheck,
  Globe,
  Database,
  Cookie,
  Mail,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function PrivacyPolicy() {
  const { siteSettings } = useSiteSettings();
  const [activeSection, setActiveSection] = useState('introduction');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const sections = [
    { id: 'introduction', title: '1. Introduction & Discretion', icon: Shield },
    { id: 'collection', title: '2. Information We Collect', icon: Database },
    { id: 'usage', title: '3. How We Use Collected Data', icon: Eye },
    { id: 'sharing', title: '4. Non-Disclosure & Sharing', icon: UserCheck },
    { id: 'cookies', title: '5. Cookies & Tracking Tech', icon: Cookie },
    { id: 'security', title: '6. Data Retention & Security', icon: Lock },
    { id: 'rights', title: '7. Your Rights (GDPR & CCPA)', icon: FileText },
    { id: 'transfers', title: '8. International Transfers', icon: Globe },
    { id: 'contact', title: '9. Contact & DPO Details', icon: Mail }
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
            <span style={{ color: '#ffffff' }}>Privacy Policy</span>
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
            <Shield size={14} />
            Client Discretion & Confidentiality Protocol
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
            Privacy Policy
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
            At {siteSettings.siteName || 'Estate'}, privacy and absolute discretion are the foundation of every client engagement. 
            This Privacy Policy details our comprehensive protocol for collecting, using, securing, and honoring your rights regarding your personal information.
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
                Privacy Policy
              </span>
              <Link
                to="/terms"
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
                Terms of Service →
              </Link>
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
                backgroundColor: 'rgba(0, 108, 106, 0.04)',
                border: '1px solid rgba(0, 108, 106, 0.18)',
                borderLeft: '4px solid var(--primary, #006c6a)',
                borderRadius: '8px',
                padding: '24px 28px',
                marginBottom: '40px'
              }}
            >
              <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0f172a', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Lock size={18} color="var(--primary, #006c6a)" />
                Executive Confidentiality Pledge
              </h3>
              <p style={{ margin: 0, color: '#475569', fontSize: '14.5px' }}>
                We recognize that luxury real estate transactions demand absolute discretion. We strictly prohibit the unauthorized sale, rent, or commercial exploitation of your personal data. All confidential inquiries, off-market interests, and transaction histories are safeguarded using bank-grade TLS 1.3 and AES-256 encryption.
              </p>
            </div>

            {/* Section 1 */}
            <section id="introduction" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Shield size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  1. Introduction & Client Discretion
                </h2>
              </div>
              <p>
                {siteSettings.siteName || 'Estate'} ("Company", "we", "us", or "our") operates the international digital luxury real estate portal, associated private client services, mobile interfaces, and curated advisory applications.
              </p>
              <p>
                Our high-net-worth clientele entrusts us with sensitive acquisitions, sales, and portfolio analyses. We hold this trust sacred. This Privacy Policy governs the manner in which we gather, process, retain, and protect information collected from users, buyers, property owners, and certified licensed real estate partners.
              </p>
              <p>
                By accessing our services, creating a client profile, registering as a certified agent, or submitting a private inquiry through our portal, you acknowledge the terms outlined herein. Please also review our <Link to="/terms" style={{ color: 'var(--primary, #006c6a)', fontWeight: 600, textDecoration: 'underline' }}>Terms of Service</Link> which govern your use of our platform.
              </p>
            </section>

            {/* Section 2 */}
            <section id="collection" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Database size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  2. Information We Collect
                </h2>
              </div>
              <p>
                To provide bespoke advisory services, property viewing arrangements, and transactional coordination, we collect information across three primary categories:
              </p>
              <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Directly Provided Identity Data:</strong> Full legal name, official title, email address, direct contact phone numbers, nationality, preferred residency city/country, and personalized acquisition criteria.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Private Client Registry Data:</strong> When subscribing to our Curated Luxury Market Intelligence or VIP Registry, we record your subscription email, delivery preferences, and private portfolio interests.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Licensed Agent Credentials:</strong> Government-issued brokerage licenses (RERA registration in India/UAE, State Real Estate Commission licenses in the US, PRS numbers in the UK), business tax identifiers (GSTIN, EIN, VAT), corporate operating structure, and verified experience history.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Automated Telemetry & Device Diagnostics:</strong> IP address, device fingerprints, browser version, active currency selections, referring URLs, screen resolution, and browsing session metrics collected through server logs.
                </li>
              </ul>
            </section>

            {/* Section 3 */}
            <section id="usage" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Eye size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  3. How We Use Collected Data
                </h2>
              </div>
              <p>
                We process your personal information strictly for legitimate commercial, advisory, and legal compliance purposes:
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', margin: '20px 0' }}>
                <div style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>Direct Client Inquiries</h4>
                  <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>Routing your inquiries to verified listing agents, scheduling private property showings, and facilitating communication.</p>
                </div>
                <div style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>VIP Intelligence Dispatch</h4>
                  <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>Transmitting bespoke market analyses, off-market opportunities, and architectural previews to subscribed private clients.</p>
                </div>
                <div style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>Regulatory Due Diligence</h4>
                  <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>Fulfilling mandatory Anti-Money Laundering (AML), Counter-Terrorist Financing (CTF), and Know-Your-Customer (KYC) compliance.</p>
                </div>
                <div style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>Platform Integrity</h4>
                  <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>Preventing fraudulent inquiries, identity spoofing, brute-force attacks, and maintaining platform cybersecurity.</p>
                </div>
              </div>
            </section>

            {/* Section 4 */}
            <section id="sharing" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <UserCheck size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  4. Data Sharing & Third-Party Non-Disclosure
                </h2>
              </div>
              <p>
                We do not sell, rent, lease, or monetize your personal information to third-party advertisers or data brokers under any circumstances. Information sharing is strictly confined to:
              </p>
              <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Representing Brokers & Listing Agents:</strong> When you express interest in a designated estate or schedule a private showing, your inquiry details are delivered exclusively to the accredited listing agent managing that property.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Transactional Escrow & Title Partners:</strong> Subject to your explicit mutual authorization during closing procedures, data may be coordinated with certified escrow providers, conveyancing attorneys, and notarized land registries.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Judicial & Statutory Mandates:</strong> Where compelled by valid subpoena, search warrant, or applicable law enforcement directives under strict legal review.
                </li>
              </ul>
            </section>

            {/* Section 5 */}
            <section id="cookies" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Cookie size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  5. Cookies & Tracking Technologies
                </h2>
              </div>
              <p>
                Our platform uses essential session cookies, preference tokens, and privacy-first telemetry to deliver an optimal luxury user experience:
              </p>
              <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Strictly Necessary Cookies:</strong> Maintaining secure login authentication tokens, session verification, and Cross-Site Request Forgery (CSRF) defenses.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Preference Cookies:</strong> Remembering your chosen currency (USD, INR, EUR, GBP, AED, CAD, AUD), favorite property shortlists, and search radius filters.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Performance & Telemetry:</strong> Aggregated, anonymous traffic telemetry to evaluate page latency and server responsiveness without tracking cross-site user behavior.
                </li>
              </ul>
              <p>
                You may customize, restrict, or disable cookies through your web browser preferences. However, disabling essential cookies may impact authenticated client dashboard access.
              </p>
            </section>

            {/* Section 6 */}
            <section id="security" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Lock size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  6. Data Retention & Security Standards
                </h2>
              </div>
              <p>
                We employ defense-in-depth cybersecurity infrastructure engineered to protect your personal information against unauthorized disclosure, alteration, exfiltration, or destruction:
              </p>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '14px',
                  margin: '18px 0'
                }}
              >
                <div style={{ padding: '14px 18px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#fdfbf7' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#c9a063', textTransform: 'uppercase', marginBottom: '4px' }}>Encryption</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a' }}>TLS 1.3 & AES-256</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Data encrypted in flight and at rest</div>
                </div>
                <div style={{ padding: '14px 18px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#fdfbf7' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#c9a063', textTransform: 'uppercase', marginBottom: '4px' }}>Access Control</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a' }}>RBAC & MFA</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Strict role-based least privilege</div>
                </div>
                <div style={{ padding: '14px 18px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#fdfbf7' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#c9a063', textTransform: 'uppercase', marginBottom: '4px' }}>Auditing</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a' }}>Continuous Pen-Testing</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Adversarial security validation</div>
                </div>
              </div>
              <p>
                <strong>Data Retention:</strong> Personal data is maintained only for the duration necessary to satisfy the commercial purposes outlined in this policy or to comply with statutory accounting and regulatory real estate holding periods. Inactive client accounts may be securely purged upon request.
              </p>
            </section>

            {/* Section 7 */}
            <section id="rights" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <FileText size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  7. Your Rights under GDPR & CCPA
                </h2>
              </div>
              <p>
                Regardless of your country of residence, we uphold high international standards for personal data privacy, honoring consumer protections under the European General Data Protection Regulation (GDPR) and the California Consumer Privacy Act (CCPA):
              </p>
              <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Right to Access:</strong> You may request a copy of all personal records we hold regarding your identity and property engagements.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Right to Rectification:</strong> You may correct or amend inaccurate, outdated, or incomplete data via your client dashboard or by contacting our team.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Right to Erasure ("Right to be Forgotten"):</strong> You may request the permanent deletion of your client profile and inquiries, subject to mandatory statutory tax and real estate retention requirements.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Right to Data Portability:</strong> You may receive your personal data in a structured, commonly used, and machine-readable format.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Right to Opt-Out:</strong> You may unsubscribe from our Private Client Registry or market intelligence dispatches with 1-click via the footer link in every email.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>CCPA Non-Discrimination:</strong> We do not sell your personal information, and we will never discriminate against any client exercising their statutory privacy rights.
                </li>
              </ul>
            </section>

            {/* Section 8 */}
            <section id="transfers" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Globe size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  8. International Data Transfers
                </h2>
              </div>
              <p>
                As a global luxury property advisory network connecting clients across the Americas, Europe, Asia, and the Middle East, personal data may be processed on secure servers located outside your jurisdiction.
              </p>
              <p>
                When cross-border data transfers occur, we guarantee robust safeguards including Standard Contractual Clauses (SCCs) approved by international data protection authorities, binding corporate rules, and strict contractual data processing covenants with all hosting infrastructure providers.
              </p>
            </section>

            {/* Section 9 */}
            <section id="contact" style={{ marginBottom: '46px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <span style={{ padding: '6px', backgroundColor: 'rgba(0, 108, 106, 0.1)', color: 'var(--primary, #006c6a)', borderRadius: '6px' }}>
                  <Mail size={18} />
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)', fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  9. Contact & Data Protection Officer (DPO) Details
                </h2>
              </div>
              <p>
                If you have questions regarding this Privacy Policy, wish to exercise any statutory rights, or require confidential communication with our Data Protection Officer, please contact our Legal & Privacy Advisory Council:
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
                    Data Protection Office
                  </div>
                  <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '15px' }}>
                    {siteSettings.siteName || 'Estate'} Legal Advisory
                  </div>
                  <div style={{ color: '#64748b', fontSize: '14px' }}>
                    500 Fifth Avenue, 42nd Floor<br />
                    New York, NY 10110, USA
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '12px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 700, marginBottom: '4px' }}>
                    Confidential Legal Inquiries
                  </div>
                  <div style={{ color: '#0f172a', fontSize: '14px', marginBottom: '4px' }}>
                    Email: <a href={`mailto:${siteSettings.email || 'privacy@estate.com'}`} style={{ color: 'var(--primary, #006c6a)', fontWeight: 600 }}>{siteSettings.email || 'privacy@estate.com'}</a>
                  </div>
                  <div style={{ color: '#0f172a', fontSize: '14px' }}>
                    Telephone: <span style={{ fontWeight: 600 }}>{siteSettings.phone || '+1 (212) 555-0199'}</span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '28px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <Link
                  to="/contact"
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
                  Contact Concierge <ArrowRight size={15} />
                </Link>
                <Link
                  to="/terms"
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
                  View Terms of Service <ExternalLink size={14} />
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
                to="/terms"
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
                Terms of Service →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

