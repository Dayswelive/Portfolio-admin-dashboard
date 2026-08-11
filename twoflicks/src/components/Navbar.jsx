import React, { useState, useEffect } from 'react';
import { PROFILES } from '../data/content';

export default function Navbar({ profile, onProfileChange, onSearch, searchQuery }) {
  const [scrolled, setScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = ['Home', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Year 6'];

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      height: '68px',
      display: 'flex', alignItems: 'center',
      padding: '0 4% ',
      background: scrolled
        ? 'rgba(20,20,20,0.97)'
        : 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, transparent 100%)',
      transition: 'background 0.4s ease',
      backdropFilter: scrolled ? 'blur(8px)' : 'none',
    }}>
      {/* Logo */}
      <div style={{ flexShrink: 0, marginRight: '28px' }}>
        <span style={{
          fontFamily: "'Bebas Neue', Impact, sans-serif",
          fontSize: '32px',
          color: '#E50914',
          letterSpacing: '-0.5px',
          cursor: 'pointer',
        }}>TwoFlicks</span>
      </div>

      {/* Desktop nav links */}
      <div style={{
        display: 'flex', gap: '20px',
        flex: 1,
        '@media (max-width: 768px)': { display: 'none' },
      }} className="nav-links">
        {navLinks.map(link => (
          <button key={link} style={{
            background: 'none', border: 'none', color: '#e5e5e5',
            fontSize: '14px', cursor: 'pointer', padding: '0',
            transition: 'color 0.2s',
            fontWeight: link === 'Home' ? 600 : 400,
          }}
          onMouseEnter={e => e.target.style.color = '#b3b3b3'}
          onMouseLeave={e => e.target.style.color = '#e5e5e5'}
          >
            {link}
          </button>
        ))}
      </div>

      {/* Right controls */}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {showSearch && (
            <input
              autoFocus
              value={searchQuery}
              onChange={e => onSearch(e.target.value)}
              placeholder="Titles, moments..."
              style={{
                background: 'rgba(0,0,0,0.85)',
                border: '1px solid rgba(255,255,255,0.5)',
                color: '#fff',
                padding: '6px 12px',
                fontSize: '14px',
                width: '220px',
                outline: 'none',
              }}
              onBlur={() => { if (!searchQuery) setShowSearch(false); }}
            />
          )}
          <button
            onClick={() => setShowSearch(!showSearch)}
            style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </button>
        </div>

        {/* Notifications */}
        <button style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </button>

        {/* Profile switcher */}
        <div style={{ position: 'relative' }}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <div style={{
              width: '32px', height: '32px',
              borderRadius: '4px',
              background: profile.bg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '16px',
              border: `2px solid ${profile.color}`,
            }}>
              {profile.emoji}
            </div>
            <svg
              width="10" height="6" viewBox="0 0 10 6"
              fill="#fff"
              style={{ transform: showProfileMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
            >
              <path d="M0 0l5 6 5-6z"/>
            </svg>
          </div>

          {showProfileMenu && (
            <div style={{
              position: 'absolute', right: 0, top: '44px',
              background: 'rgba(0,0,0,0.9)',
              border: '1px solid #333',
              minWidth: '200px',
              backdropFilter: 'blur(8px)',
            }}>
              <div style={{ padding: '12px 0', borderBottom: '1px solid #333' }}>
                <p style={{ padding: '0 16px 8px', fontSize: '12px', color: '#808080', textTransform: 'uppercase', letterSpacing: '1px' }}>Switch Profile</p>
                {PROFILES.map(p => (
                  <div
                    key={p.id}
                    onClick={() => { onProfileChange(p); setShowProfileMenu(false); }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      padding: '8px 16px', cursor: 'pointer',
                      background: p.id === profile.id ? 'rgba(255,255,255,0.1)' : 'transparent',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                    onMouseLeave={e => e.currentTarget.style.background = p.id === profile.id ? 'rgba(255,255,255,0.1)' : 'transparent'}
                  >
                    <div style={{
                      width: '28px', height: '28px', borderRadius: '3px',
                      background: p.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '14px', border: `2px solid ${p.color}`,
                    }}>{p.emoji}</div>
                    <span style={{ fontSize: '13px', color: '#e5e5e5' }}>{p.name}</span>
                  </div>
                ))}
              </div>
              <div style={{ padding: '8px 0' }}>
                {['Manage Profiles', 'Account', 'Help'].map(item => (
                  <div key={item} style={{
                    padding: '8px 16px', fontSize: '13px', color: '#808080',
                    cursor: 'pointer', transition: 'color 0.15s',
                  }}
                  onMouseEnter={e => e.target.style.color = '#fff'}
                  onMouseLeave={e => e.target.style.color = '#808080'}
                  >{item}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) { .nav-links { display: none !important; } }
      `}</style>
    </nav>
  );
}
