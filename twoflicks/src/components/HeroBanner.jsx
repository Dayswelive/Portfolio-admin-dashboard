import React, { useState } from 'react';

export default function HeroBanner({ video, profile, onPlay, onMoreInfo }) {
  const [muted, setMuted] = useState(true);

  return (
    <div style={{
      position: 'relative',
      height: 'clamp(420px, 56.25vw, 720px)',
      width: '100%',
      overflow: 'hidden',
      backgroundColor: '#000',
    }}>
      {/* Background — video or colour gradient */}
      {video.videoSrc ? (
        <video
          src={video.videoSrc}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          autoPlay muted={muted} loop playsInline
        />
      ) : (
        <div style={{
          position: 'absolute', inset: 0,
          background: `linear-gradient(135deg, ${profile.bg} 0%, #0a0a0a 60%, #000 100%)`,
        }}>
          {/* Decorative pattern */}
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `radial-gradient(circle at 25% 50%, ${profile.color}22 0%, transparent 50%)`,
          }}/>
          <div style={{
            position: 'absolute', right: '8%', top: '15%',
            fontSize: '160px', opacity: 0.12, userSelect: 'none', lineHeight: 1,
          }}>{profile.emoji}</div>
        </div>
      )}

      {/* Left + bottom gradients (Netflix signature look) */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
      }}/>
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%',
        background: 'linear-gradient(to top, #141414 0%, transparent 100%)',
      }}/>

      {/* Content */}
      <div style={{
        position: 'absolute', bottom: '18%', left: '4%',
        maxWidth: '500px',
        animation: 'heroIn 0.8s ease both',
      }}>
        {/* Year badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          background: profile.color,
          padding: '4px 12px',
          borderRadius: '3px',
          fontSize: '12px',
          fontWeight: 700,
          letterSpacing: '1.5px',
          textTransform: 'uppercase',
          marginBottom: '16px',
        }}>
          {profile.emoji} {profile.name} Featured
        </div>

        {/* Title */}
        <h1 style={{
          fontSize: 'clamp(28px, 4vw, 52px)',
          fontWeight: 700,
          lineHeight: 1.1,
          marginBottom: '16px',
          textShadow: '2px 4px 20px rgba(0,0,0,0.8)',
        }}>
          {video.title}
        </h1>

        {/* Meta row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <span style={{ color: '#46d369', fontWeight: 700, fontSize: '14px' }}>{video.match}% Match</span>
          <span style={{
            border: '1px solid #808080', padding: '1px 6px',
            fontSize: '12px', color: '#808080',
          }}>{video.rating}</span>
          <span style={{ fontSize: '13px', color: '#ccc' }}>{video.duration}</span>
        </div>

        {/* Description */}
        <p style={{
          fontSize: 'clamp(13px, 1.4vw, 16px)',
          color: '#e5e5e5',
          lineHeight: 1.6,
          marginBottom: '28px',
          maxWidth: '440px',
          textShadow: '1px 2px 8px rgba(0,0,0,0.9)',
        }}>
          {video.description}
        </p>

        {/* CTA buttons */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => onPlay(video)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: '#fff', color: '#000',
              border: 'none', padding: '12px 28px',
              fontSize: '16px', fontWeight: 700,
              borderRadius: '4px', cursor: 'pointer',
              transition: 'background 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#ccc'}
            onMouseLeave={e => e.currentTarget.style.background = '#fff'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z"/>
            </svg>
            Play
          </button>

          <button
            onClick={() => onMoreInfo(video)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'rgba(109,109,110,0.7)', color: '#fff',
              border: 'none', padding: '12px 28px',
              fontSize: '16px', fontWeight: 700,
              borderRadius: '4px', cursor: 'pointer',
              transition: 'background 0.2s',
              backdropFilter: 'blur(4px)',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(109,109,110,0.5)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(109,109,110,0.7)'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
            </svg>
            More Info
          </button>
        </div>
      </div>

      {/* Mute toggle */}
      {video.videoSrc && (
        <button
          onClick={() => setMuted(!muted)}
          style={{
            position: 'absolute', right: '4%', bottom: '22%',
            background: 'rgba(0,0,0,0.6)',
            border: '2px solid rgba(255,255,255,0.6)',
            borderRadius: '50%',
            width: '40px', height: '40px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', cursor: 'pointer',
          }}
        >
          {muted
            ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
            : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
          }
        </button>
      )}

      <style>{`
        @keyframes heroIn {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
