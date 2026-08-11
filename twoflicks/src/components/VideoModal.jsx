import React from 'react';
import { PROFILES } from '../data/content';

export default function VideoModal({ video, onClose, onPlay }) {
  const profile = PROFILES.find(p => p.id === video.year) || PROFILES[0];

  // Prevent background scroll
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1500,
        background: 'rgba(0,0,0,0.75)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        overflowY: 'auto',
        padding: '40px 20px',
        backdropFilter: 'blur(4px)',
        animation: 'fadeIn 0.25s ease',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%', maxWidth: '850px',
          background: '#181818',
          borderRadius: '10px',
          overflow: 'hidden',
          animation: 'slideUp 0.3s cubic-bezier(0.22,1,0.36,1)',
          position: 'relative',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Hero area */}
        <div style={{
          position: 'relative',
          paddingBottom: '45%',
          background: profile.bg,
          overflow: 'hidden',
        }}>
          {video.thumbnail ? (
            <img
              src={video.thumbnail}
              alt={video.title}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: `radial-gradient(circle at 30% 50%, ${profile.color}33 0%, ${profile.bg} 60%)`,
            }}>
              <span style={{ fontSize: '80px', opacity: 0.6 }}>{profile.emoji}</span>
            </div>
          )}

          {/* Gradient overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, #181818 0%, rgba(24,24,24,0.6) 50%, transparent 100%)',
          }}/>

          {/* Buttons over hero */}
          <div style={{
            position: 'absolute', bottom: '24px', left: '32px',
            display: 'flex', gap: '12px', alignItems: 'center',
          }}>
            <button
              onClick={() => onPlay(video)}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                background: '#fff', color: '#000', border: 'none',
                padding: '10px 24px', borderRadius: '4px',
                fontSize: '16px', fontWeight: 700, cursor: 'pointer',
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              Play
            </button>
            <button style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: 'rgba(42,42,42,0.9)', border: '2px solid rgba(255,255,255,0.5)',
              color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
            </button>
            <button style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: 'rgba(42,42,42,0.9)', border: '2px solid rgba(255,255,255,0.5)',
              color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>
            </button>
          </div>

          {/* Close button */}
          <button
            onClick={onClose}
            style={{
              position: 'absolute', top: '16px', right: '16px',
              width: '36px', height: '36px', borderRadius: '50%',
              background: 'rgba(42,42,42,0.9)', border: 'none',
              color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>

        {/* Info section */}
        <div style={{ padding: '24px 32px 40px' }}>
          <div style={{ display: 'flex', gap: '32px', alignItems: 'flex-start' }}>
            {/* Left column */}
            <div style={{ flex: '0 0 55%' }}>
              {/* Meta */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <span style={{ color: '#46d369', fontWeight: 700, fontSize: '14px' }}>{video.match}% Match</span>
                <span style={{
                  border: '1px solid #808080', padding: '2px 6px',
                  fontSize: '12px', color: '#808080',
                }}>{video.rating}</span>
                <span style={{ fontSize: '13px', color: '#808080' }}>{video.duration}</span>
                <span style={{
                  border: '1px solid #808080', padding: '2px 6px',
                  fontSize: '11px', color: '#808080', letterSpacing: '0.5px',
                }}>HD</span>
              </div>

              {/* Title */}
              <h1 style={{ fontSize: '26px', fontWeight: 700, marginBottom: '12px', lineHeight: 1.2 }}>
                {video.title}
              </h1>

              {/* Description */}
              <p style={{ fontSize: '15px', color: '#d2d2d2', lineHeight: 1.7 }}>
                {video.description}
              </p>
            </div>

            {/* Right column — metadata */}
            <div style={{ flex: 1, fontSize: '13px', lineHeight: 2 }}>
              <div>
                <span style={{ color: '#808080' }}>Year: </span>
                <span style={{ color: profile.color, fontWeight: 600 }}>
                  {profile.emoji} {profile.name}
                </span>
              </div>
              <div>
                <span style={{ color: '#808080' }}>Duration: </span>
                <span>{video.duration}</span>
              </div>
              <div>
                <span style={{ color: '#808080' }}>Category: </span>
                <span>Memories, Romance, Personal</span>
              </div>
              <div>
                <span style={{ color: '#808080' }}>Rating: </span>
                <span>{video.rating}</span>
              </div>
              <div>
                <span style={{ color: '#808080' }}>Mood: </span>
                <span>❤️ Nostalgic, Warm</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}
