import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Home, Heart, User, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import CurrencySwitcher from '../common/CurrencySwitcher';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { currentUser, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  // Handle sticky background blur on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header 
      className="site-header"
      style={{
        backgroundColor: isScrolled ? 'rgba(255, 255, 255, 0.96)' : '#ffffff',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border)',
        boxShadow: isScrolled ? '0 4px 20px rgba(18, 24, 36, 0.06)' : 'none'
      }}
    >
      <div className="container site-header-container">
        {/* Brand Logo */}
        <Link to="/" className="site-header-logo">
          <Home className="site-header-logo-icon" size={24} />
          <span className="site-header-logo-text">Estate</span>
        </Link>

        {/* Desktop Nav Links (Visible on Laptop, Mac, Desktop >= 1024px) */}
        <nav className="desktop-nav-links">
          <Link to="/listings?type=sale" className="nav-link">BUY</Link>
          <Link to="/listings?type=rent" className="nav-link">RENT</Link>
          <Link to="/#agents" className="nav-link" onClick={() => {
            setTimeout(() => {
              const el = document.getElementById('agents');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }, 100);
          }}>AGENTS</Link>
          <Link to="/favorites" className="nav-link">
            <Heart size={14} style={{ fill: 'var(--primary)', color: 'var(--primary)' }} />
            <span>SAVED</span>
          </Link>
          {isAuthenticated && currentUser?.role === 'admin' && (
            <Link to="/admin" className="nav-link" style={{ color: 'var(--primary)', fontWeight: 700 }}>
              ADMIN DASHBOARD
            </Link>
          )}
          {isAuthenticated && currentUser?.role === 'agent' && (
            <Link to="/dashboard" className="nav-link" style={{ color: 'var(--primary)', fontWeight: 700 }}>
              AGENT DASHBOARD
            </Link>
          )}
          <Link to="/contact" className="nav-link">CONTACT US</Link>
        </nav>

        {/* Desktop Actions (Right Side >= 1024px) */}
        <div className="desktop-actions">
          <CurrencySwitcher />
          {isAuthenticated && currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link 
                to={currentUser.role === 'admin' ? '/admin' : currentUser.role === 'agent' ? '/dashboard' : '/profile'} 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '5px 12px',
                  borderRadius: '50px',
                  backgroundColor: 'var(--bg-offset, #f8fafc)',
                  border: `1px solid ${currentUser.role === 'admin' ? 'var(--primary)' : currentUser.role === 'agent' ? 'rgba(201, 160, 99, 0.4)' : 'var(--border, #e2e8f0)'}`,
                  textDecoration: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                className="navbar-profile-card"
              >
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: currentUser.role === 'admin' ? '#3b82f6' : currentUser.role === 'agent' ? '#10b981' : 'var(--primary, #c9a063)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  overflow: 'hidden'
                }}>
                  {currentUser.photo ? (
                    <img 
                      src={currentUser.photo} 
                      alt={currentUser.name} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  ) : (
                    currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 600, lineHeight: 1.2, color: 'var(--text-dark)' }}>
                    {currentUser.name}
                  </span>
                  <span style={{ 
                    fontSize: '9.5px', 
                    fontWeight: 700,
                    color: currentUser.role === 'admin' ? '#2563eb' : currentUser.role === 'agent' ? '#059669' : 'var(--text-muted)', 
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    {currentUser.role === 'admin' ? '★ Admin' : currentUser.role === 'agent' ? '★ Agent' : 'Buyer'}
                  </span>
                </div>
              </Link>
            </div>
          ) : (
            <Link to="/login" className="header-cta-btn" style={{
              backgroundColor: 'var(--primary)',
              color: '#ffffff',
              padding: '10px 22px',
              borderRadius: '50px',
              fontWeight: 600,
              fontSize: '13.5px',
              letterSpacing: '0.5px',
              border: 'none',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'background-color 0.2s ease, transform 0.1s ease'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--primary-hover)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'var(--primary)'}
            >
              JOIN / REGISTER
            </Link>
          )}
        </div>

        {/* Mobile & Tablet Header Controls (Visible < 1024px) */}
        <div className="mobile-header-actions">
          <CurrencySwitcher variant="compact" />
          {isAuthenticated && currentUser && (
            <Link 
              to={currentUser.role === 'admin' ? '/admin' : currentUser.role === 'agent' ? '/dashboard' : '/profile'} 
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: currentUser.role === 'admin' ? '#3b82f6' : currentUser.role === 'agent' ? '#10b981' : 'var(--primary)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '13px',
                fontWeight: 700,
                textDecoration: 'none',
                overflow: 'hidden',
                border: '1.5px solid var(--border)'
              }}
              title={currentUser.name}
            >
              {currentUser.photo ? (
                <img src={currentUser.photo} alt={currentUser.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'
              )}
            </Link>
          )}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="mobile-toggle-btn"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {isOpen && (
        <div className="mobile-drawer">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <Link to="/listings?type=sale" onClick={() => setIsOpen(false)} className="mobile-drawer-link">
              <span>BUY RESIDENCES</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>For Sale →</span>
            </Link>
            <Link to="/listings?type=rent" onClick={() => setIsOpen(false)} className="mobile-drawer-link">
              <span>RENT RESIDENCES</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Luxury Rentals →</span>
            </Link>
            <Link to="/#agents" onClick={() => { setIsOpen(false); setTimeout(() => { const el = document.getElementById('agents'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 100); }} className="mobile-drawer-link">
              <span>VERIFIED AGENTS</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Directory →</span>
            </Link>
            <Link to="/favorites" onClick={() => setIsOpen(false)} className="mobile-drawer-link">
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Heart size={16} style={{ fill: 'var(--primary)', color: 'var(--primary)' }} />
                SAVED HOMES
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Favorites →</span>
            </Link>
            {isAuthenticated && currentUser?.role === 'admin' && (
              <Link to="/admin" onClick={() => setIsOpen(false)} className="mobile-drawer-link" style={{ color: 'var(--primary)', fontWeight: 700 }}>
                <span>ADMIN COMMAND CENTER</span>
                <span style={{ fontSize: '11px', color: 'var(--primary)' }}>Console →</span>
              </Link>
            )}
            {isAuthenticated && currentUser?.role === 'agent' && (
              <Link to="/dashboard" onClick={() => setIsOpen(false)} className="mobile-drawer-link" style={{ color: 'var(--primary)', fontWeight: 700 }}>
                <span>AGENT PARTNER PORTAL</span>
                <span style={{ fontSize: '11px', color: 'var(--primary)' }}>Dashboard →</span>
              </Link>
            )}
            <Link to="/contact" onClick={() => setIsOpen(false)} className="mobile-drawer-link">
              <span>CONTACT CONCIERGE</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Support →</span>
            </Link>
          </div>

          <div style={{ height: '1px', backgroundColor: 'var(--border)', margin: '16px 0' }} />

          {isAuthenticated && currentUser ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Link 
                to={currentUser.role === 'admin' ? '/admin' : currentUser.role === 'agent' ? '/dashboard' : '/profile'} 
                onClick={() => setIsOpen(false)} 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--bg-offset, #f8fafc)',
                  border: '1px solid var(--border)',
                  textDecoration: 'none',
                  color: 'inherit'
                }}
              >
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: currentUser.role === 'admin' ? '#3b82f6' : currentUser.role === 'agent' ? '#10b981' : 'var(--primary)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: 700,
                  overflow: 'hidden'
                }}>
                  {currentUser.photo ? (
                    <img src={currentUser.photo} alt={currentUser.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-dark)' }}>{currentUser.name}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {currentUser.role === 'admin' ? 'Administrator' : currentUser.role === 'agent' ? 'Certified Agent' : 'Client Profile'}
                  </span>
                </div>
              </Link>
              <button
                onClick={() => { setIsOpen(false); handleLogout(); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  width: '100%',
                  height: '42px',
                  borderRadius: '10px',
                  backgroundColor: 'transparent',
                  border: '1px solid #fecaca',
                  color: '#ef4444',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <Link 
              to="/login" 
              onClick={() => setIsOpen(false)} 
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--primary)',
                color: '#ffffff',
                height: '46px',
                borderRadius: '50px',
                fontWeight: 600,
                fontSize: '14px',
                letterSpacing: '0.5px',
                textDecoration: 'none',
                boxShadow: '0 4px 14px rgba(0, 108, 106, 0.25)'
              }}
            >
              JOIN / REGISTER
            </Link>
          )}
        </div>
      )}

      {/* Embedded Responsive Styles for Navbar */}
      <style>{`
        /* ==========================================================================
           Site Header Responsive Architecture
           Covers: Mobile (<=640px), Tablet (641px-1023px), Laptop/Mac (1024px-1366px), Desktop (>1366px)
           ========================================================================== */

        .site-header {
          position: sticky;
          top: 0;
          z-index: 1000;
          width: 100%;
          box-sizing: border-box;
          height: var(--header-height, 76px);
          display: flex;
          align-items: center;
          transition: background-color 0.25s ease, box-shadow 0.25s ease, height 0.25s ease;
        }

        .site-header-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          height: 100%;
          box-sizing: border-box;
        }

        /* Brand Logo */
        .site-header-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          color: var(--text-dark);
          transition: transform 0.2s ease, opacity 0.2s ease;
          flex-shrink: 0;
        }
        .site-header-logo:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }
        .site-header-logo-icon {
          color: var(--primary);
          stroke-width: 2.5px;
          flex-shrink: 0;
        }
        .site-header-logo-text {
          font-family: var(--font-serif);
          font-weight: 800;
          letter-spacing: -0.5px;
          line-height: 1;
        }

        /* Desktop Navigation Links */
        .desktop-nav-links {
          display: none;
          align-items: center;
          list-style: none;
          margin: 0;
          padding: 0;
        }

        .nav-link {
          font-weight: 600;
          color: var(--text-dark);
          position: relative;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          white-space: nowrap;
          transition: color 0.2s ease;
        }
        .nav-link::after {
          content: '';
          position: absolute;
          width: 0;
          height: 2px;
          bottom: 0;
          left: 0;
          background-color: var(--primary);
          transition: width 0.2s ease;
        }
        .nav-link:hover {
          color: var(--primary);
        }
        .nav-link:hover::after {
          width: 100%;
        }

        /* Desktop Actions (Right Side) */
        .desktop-actions {
          display: none;
          align-items: center;
          flex-shrink: 0;
        }

        /* Mobile & Tablet Controls (Right Side) */
        .mobile-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .mobile-toggle-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background-color: var(--bg-offset, #f8fafc);
          border: 1px solid var(--border);
          border-radius: 10px;
          cursor: pointer;
          color: var(--text-dark);
          transition: all 0.2s ease;
          padding: 0;
          flex-shrink: 0;
        }
        .mobile-toggle-btn:hover {
          border-color: var(--primary);
          color: var(--primary);
          background-color: var(--primary-light, #e6f4f4);
        }

        /* Mobile & Tablet Drawer */
        .mobile-drawer {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background-color: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
          box-shadow: 0 16px 36px rgba(18, 24, 36, 0.12);
          z-index: 999;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          animation: slideDownNav 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slideDownNav {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .mobile-drawer-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 14px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 14.5px;
          color: var(--text-dark);
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .mobile-drawer-link:hover {
          background-color: var(--bg-offset, #f8fafc);
          color: var(--primary);
          padding-left: 18px;
        }

        /* --- 1. Large Desktop, Mac Studio & High-Res Monitors (> 1366px) --- */
        @media (min-width: 1367px) {
          .desktop-nav-links {
            display: flex !important;
            gap: 28px !important;
          }
          .desktop-actions {
            display: flex !important;
            gap: 16px !important;
          }
          .mobile-header-actions {
            display: none !important;
          }
          .nav-link {
            font-size: 13px !important;
            letter-spacing: 0.8px !important;
            padding: 8px 0 !important;
          }
          .site-header-logo-text {
            font-size: 24px !important;
          }
        }

        /* --- 2. Laptop & MacBook (1024px - 1366px: MacBook Air 13", MacBook Pro 14"/16", Laptops) --- */
        @media (min-width: 1024px) and (max-width: 1366px) {
          .desktop-nav-links {
            display: flex !important;
            gap: clamp(14px, 1.6vw, 22px) !important;
          }
          .desktop-actions {
            display: flex !important;
            gap: 12px !important;
          }
          .mobile-header-actions {
            display: none !important;
          }
          .nav-link {
            font-size: 12px !important;
            letter-spacing: 0.5px !important;
            padding: 6px 0 !important;
          }
          .site-header-logo-text {
            font-size: 22px !important;
          }
          .header-cta-btn {
            padding: 9px 18px !important;
            font-size: 13px !important;
          }
        }

        /* --- 3. Tablet (641px - 1023px: iPad Mini 768px, iPad 10th Gen 820px, iPad Pro 11", Tablets) --- */
        @media (min-width: 641px) and (max-width: 1023px) {
          .desktop-nav-links {
            display: none !important;
          }
          .desktop-actions {
            display: none !important;
          }
          .mobile-header-actions {
            display: flex !important;
            gap: 12px !important;
          }
          .mobile-toggle-btn {
            width: 40px !important;
            height: 40px !important;
          }
          .site-header-logo-text {
            font-size: 22px !important;
          }
          .mobile-drawer {
            padding: 24px 24px 32px !important;
            max-height: calc(100vh - 70px) !important;
          }
        }

        /* --- 4. Mobile (<= 640px down to 320px: iPhones, Android phones) --- */
        @media (max-width: 640px) {
          .desktop-nav-links {
            display: none !important;
          }
          .desktop-actions {
            display: none !important;
          }
          .mobile-header-actions {
            display: flex !important;
            gap: 8px !important;
          }
          .mobile-toggle-btn {
            width: 36px !important;
            height: 36px !important;
            border-radius: 8px !important;
          }
          .site-header-logo-icon {
            width: 20px !important;
            height: 20px !important;
          }
          .site-header-logo-text {
            font-size: 20px !important;
          }
          .mobile-drawer {
            padding: 18px 16px 26px !important;
            max-height: calc(100vh - 64px) !important;
          }
          .mobile-drawer-link {
            font-size: 14px !important;
            padding: 10px 12px !important;
          }
        }
      `}</style>
    </header>
  );
}
