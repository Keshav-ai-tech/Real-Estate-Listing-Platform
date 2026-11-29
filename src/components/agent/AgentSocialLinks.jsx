import { Globe, Briefcase, ExternalLink, Share2 } from 'lucide-react';

// Crisp, lightweight SVG brand icons
export function InstagramIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
    </svg>
  );
}

export function TwitterIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
    </svg>
  );
}

export function LinkedInIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
      <rect x="2" y="9" width="4" height="12"></rect>
      <circle cx="4" cy="4" r="2"></circle>
    </svg>
  );
}

export function FacebookIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
    </svg>
  );
}

export function YouTubeIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
    </svg>
  );
}

/**
 * Safely extracts domain or handle preview for clean luxury display
 */
function cleanDisplayUrl(url) {
  if (!url) return '';
  return url
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/\/$/, '');
}

/**
 * Reusable Agent Social Media & Public Links Component
 * 
 * @param {object} props
 * @param {object} props.agent - The agent document or object
 * @param {'pills' | 'cards' | 'inline'} [props.variant='pills'] - Visual display format
 * @param {string} [props.theme='dark'] - 'dark' (for obsidian headers) or 'light' (for white cards)
 */
export default function AgentSocialLinks({ agent, variant = 'pills', theme = 'dark' }) {
  if (!agent) return null;

  const website = agent.website || '';
  const portfolio = agent.portfolio || '';
  const social = agent.socialMedia || agent.social || {};
  const instagram = social.instagram || '';
  const twitter = social.twitter || social.x || '';
  const linkedin = social.linkedin || '';
  const facebook = social.facebook || '';
  const youtube = social.youtube || '';

  const hasAnyLink = website || portfolio || instagram || twitter || linkedin || facebook || youtube;
  if (!hasAnyLink) return null;

  const isDark = theme === 'dark';
  const pillBg = isDark ? 'rgba(255, 255, 255, 0.08)' : '#f1f5f9';
  const pillBorder = isDark ? 'rgba(255, 255, 255, 0.15)' : '#e2e8f0';
  const pillColor = isDark ? '#ffffff' : '#1e293b';
  const pillHoverBg = isDark ? 'rgba(201, 160, 99, 0.25)' : 'rgba(201, 160, 99, 0.15)';
  const pillHoverBorder = 'var(--primary, #c9a063)';

  // 1. Expanded Detailed Cards View (for Agent Profile Main Body)
  if (variant === 'cards') {
    const channels = [
      website && { label: 'Official Website', url: website, icon: <Globe size={18} color="var(--primary, #c9a063)" />, desc: cleanDisplayUrl(website) },
      portfolio && { label: 'Private Portfolio', url: portfolio, icon: <Briefcase size={18} color="var(--primary, #c9a063)" />, desc: cleanDisplayUrl(portfolio) },
      instagram && { label: 'Instagram', url: instagram, icon: <InstagramIcon size={18} color="#e1306c" />, desc: cleanDisplayUrl(instagram) },
      twitter && { label: 'X (Twitter)', url: twitter, icon: <TwitterIcon size={18} color="#1d9bf0" />, desc: cleanDisplayUrl(twitter) },
      linkedin && { label: 'LinkedIn Network', url: linkedin, icon: <LinkedInIcon size={18} color="#0a66c2" />, desc: cleanDisplayUrl(linkedin) },
      facebook && { label: 'Facebook Page', url: facebook, icon: <FacebookIcon size={18} color="#1877f2" />, desc: cleanDisplayUrl(facebook) },
      youtube && { label: 'YouTube Channel', url: youtube, icon: <YouTubeIcon size={18} color="#ff0000" />, desc: cleanDisplayUrl(youtube) },
    ].filter(Boolean);

    return (
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        padding: '32px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
        marginBottom: '32px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <Share2 size={20} style={{ color: 'var(--primary, #c9a063)' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Online Presence & Verified Links
          </h2>
        </div>
        <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px', lineHeight: 1.5 }}>
          Directly connect with {agent.name || 'this agent'} across official representation portals, portfolios, and social-media channels.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: '14px'
        }}>
          {channels.map((ch, idx) => (
            <a
              key={idx}
              href={ch.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 16px',
                borderRadius: '12px',
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                textDecoration: 'none',
                color: '#0f172a',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#ffffff';
                e.currentTarget.style.borderColor = 'var(--primary, #c9a063)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.06)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {ch.icon}
              </div>
              <div style={{ overflow: 'hidden', flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{ch.label}</div>
                <div style={{ fontSize: '11px', color: '#64748b', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {ch.desc}
                </div>
              </div>
              <ExternalLink size={14} style={{ color: '#94a3b8', flexShrink: 0 }} />
            </a>
          ))}
        </div>
      </div>
    );
  }

  // 2. Compact Pills View (for Hero Banner & Profile Modals)
  const links = [
    website && { label: 'Website', url: website, icon: <Globe size={13} /> },
    portfolio && { label: 'Portfolio', url: portfolio, icon: <Briefcase size={13} /> },
    instagram && { label: 'Instagram', url: instagram, icon: <InstagramIcon size={13} /> },
    twitter && { label: 'X (Twitter)', url: twitter, icon: <TwitterIcon size={13} /> },
    linkedin && { label: 'LinkedIn', url: linkedin, icon: <LinkedInIcon size={13} /> },
    facebook && { label: 'Facebook', url: facebook, icon: <FacebookIcon size={13} /> },
    youtube && { label: 'YouTube', url: youtube, icon: <YouTubeIcon size={13} /> }
  ].filter(Boolean);

  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
      {links.map((link, idx) => (
        <a
          key={idx}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          title={`Open ${agent.name || 'Agent'}'s ${link.label}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 12px',
            borderRadius: '8px',
            backgroundColor: pillBg,
            border: `1px solid ${pillBorder}`,
            color: pillColor,
            fontSize: '12px',
            fontWeight: 600,
            textDecoration: 'none',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = pillHoverBg;
            e.currentTarget.style.borderColor = pillHoverBorder;
            e.currentTarget.style.color = isDark ? '#ffffff' : 'var(--primary, #c9a063)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = pillBg;
            e.currentTarget.style.borderColor = pillBorder;
            e.currentTarget.style.color = pillColor;
          }}
        >
          {link.icon}
          <span>{link.label}</span>
          <ExternalLink size={10} style={{ opacity: 0.7 }} />
        </a>
      ))}
    </div>
  );
}
