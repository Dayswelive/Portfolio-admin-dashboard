import React, { useState } from 'react';
import { PROFILES } from '../data/content';

export default function ProfileScreen({ onSelect }) {
  const [hovered, setHovered] = useState(null);
  const [selecting, setSelecting] = useState(null);

  const handleSelect = (profile) => {
    setSelecting(profile.id);
    setTimeout(() => onSelect(profile), 900);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#141414',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
    }}>
      {/* Header logo */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        padding: '24px 56px',
        background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, transparent 100%)',
      }}>
        <span style={{
          fontFamily: "'Bebas Neue', Impact, sans-serif",
          fontSize: '40px',
          color: '#E50914',
          letterSpacing: '-0.5px',
        }}>TwoFlicks</span>
      </div>

      <div style={{
        opacity: selecting ? 0 : 1,
        transform: selecting ? 'scale(1.08)' : 'scale(1)',
        transition: 'all 0.5s ease',
        textAlign: 'center',
      }}>
        <h1 style={{
          fontSize: 'clamp(24px, 4vw, 38px)',
          fontWeight: 400,
          color: '#fff',
          marginBottom: '40px',
          letterSpacing: '0.5px',
        }}>
          Who's watching?
        </h1>

        {/* Profile grid */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '24px',
          justifyContent: 'center',
          maxWidth: '680px',
        }}>
          {PROFILES.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              isHovered={hovered === profile.id}
              onHover={() => setHovered(profile.id)}
              onLeave={() => setHovered(null)}
              onClick={() => handleSelect(profile)}
            />
          ))}
        </div>

        {/* Manage profiles */}
        <button
          style={{
            marginTop: '48px',
            padding: '8px 24px',
            background: 'transparent',
            border: '1px solid #808080',
            color: '#808080',
            fontSize: '16px',
            letterSpacing: '1px',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.target.style.color = '#fff'; e.target.style.borderColor = '#fff'; }}
          onMouseLeave={e => { e.target.style.color = '#808080'; e.target.style.borderColor = '#808080'; }}
        >
          Manage Profiles
        </button>
      </div>
    </div>
  );
}

function ProfileCard({ profile, isHovered, onHover, onLeave, onClick }) {
  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', width: '120px' }}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={onClick}
    >
      {/* Avatar */}
      <div style={{
        width: '120px', height: '120px',
        borderRadius: '6px',
        background: profile.bg,
        border: isHovered ? `4px solid ${profile.color}` : '4px solid transparent',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        transition: 'border-color 0.15s ease, transform 0.15s ease',
        transform: isHovered ? 'scale(1.05)' : 'scale(1)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Big emoji */}
        <span style={{ fontSize: '44px', lineHeight: 1 }}>{profile.emoji}</span>

        {/* Year badge */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: profile.color + 'cc',
          padding: '4px 0',
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '1px',
          color: '#fff',
          textAlign: 'center',
          textTransform: 'uppercase',
        }}>
          {profile.name}
        </div>

        {/* Subtle shimmer on hover */}
        {isHovered && (
          <div style={{
            position: 'absolute', inset: 0,
            background: `radial-gradient(circle at center, ${profile.color}22 0%, transparent 70%)`,
            pointerEvents: 'none',
          }} />
        )}
      </div>

      {/* Name */}
      <span style={{
        marginTop: '12px',
        fontSize: '14px',
        color: isHovered ? '#fff' : '#808080',
        transition: 'color 0.15s',
        fontWeight: isHovered ? 500 : 400,
        textAlign: 'center',
      }}>
        {profile.name}
      </span>
      <span style={{
        fontSize: '11px',
        color: '#555',
        marginTop: '3px',
        textAlign: 'center',
        maxWidth: '110px',
        lineHeight: 1.3,
      }}>
        {profile.description}
      </span>
    </div>
  );
}
