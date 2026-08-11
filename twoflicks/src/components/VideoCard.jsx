import React, { useState, useRef } from 'react';
import { PROFILES } from '../data/content';

export default function VideoCard({ video, onPlay, onMoreInfo, isFirst, isLast, style }) {
  const [hovered, setHovered] = useState(false);
  const [liked,   setLiked]   = useState(false);
  const [likeAnim, setLikeAnim] = useState(false);
  const hoverTimer = useRef(null);
  const profile = PROFILES.find(p => p.id === video.year) || PROFILES[0];

  // Edge cards expand toward center so they don't clip into the page margin
  const origin = isFirst ? 'left center' : isLast ? 'right center' : 'center center';

  const handleMouseEnter = () => {
    hoverTimer.current = setTimeout(() => setHovered(true), 380);
  };
  const handleMouseLeave = () => {
    clearTimeout(hoverTimer.current);
    setHovered(false);
  };

  const handleLike = (e) => {
    e.stopPropagation();
    setLiked(prev => !prev);
    setLikeAnim(true);
    setTimeout(() => setLikeAnim(false), 400);
  };

  return (
    <div
      style={{
        position: 'relative',
        flexShrink: 0,
        width: '200px',
        cursor: 'pointer',
        transition: 'transform 0.28s cubic-bezier(0.34,1.56,0.64,1), z-index 0s',
        transform: hovered ? 'scale(1.35)' : 'scale(1)',
        zIndex: hovered ? 50 : 1,
        transformOrigin: origin,
        ...style,
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Thumbnail */}
      <div style={{
        width: '100%',
        paddingBottom: '56.25%',
        position: 'relative',
        borderRadius: hovered ? '6px 6px 0 0' : '4px',
        overflow: 'hidden',
        background: profile.bg,
        border: hovered ? '2px solid rgba(255,255,255,0.9)' : '2px solid transparent',
        transition: 'border-color 0.2s, border-radius 0.2s',
        boxShadow: hovered ? '0 10px 40px rgba(0,0,0,0.9)' : 'none',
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
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: '8px',
          }}>
            <span style={{ fontSize: '36px' }}>{profile.emoji}</span>
            <span style={{ fontSize: '10px', color: profile.color, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>
              {profile.name}
            </span>
          </div>
        )}

        {/* Hover overlay with play button */}
        {hovered && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'rgba(0,0,0,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div
              onClick={(e) => { e.stopPropagation(); onPlay(video); }}
              style={{
                width: '44px', height: '44px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.92)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 12px rgba(0,0,0,0.5)',
                transition: 'transform 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.12)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#000">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          </div>
        )}

        {/* Duration badge */}
        <div style={{
          position: 'absolute', bottom: '6px', right: '6px',
          background: 'rgba(0,0,0,0.75)', padding: '2px 6px',
          fontSize: '11px', color: '#ccc', borderRadius: '2px',
        }}>
          {video.duration}
        </div>

        {/* Liked indicator on thumbnail */}
        {liked && (
          <div style={{
            position: 'absolute', top: '6px', right: '6px',
            fontSize: '14px',
          }}>
            ❤️
          </div>
        )}
      </div>

      {/* Expanded info panel */}
      {hovered && (
        <div style={{
          background: '#1a1a1a',
          borderRadius: '0 0 6px 6px',
          border: '2px solid rgba(255,255,255,0.9)',
          borderTop: 'none',
          padding: '10px 12px 12px',
          boxShadow: '0 12px 40px rgba(0,0,0,0.9)',
        }}>
          {/* Action row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '8px' }}>
            {/* Play */}
            <button
              onClick={(e) => { e.stopPropagation(); onPlay(video); }}
              style={actionBtn('#fff', '#000')}
              title="Play"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </button>

            {/* Like — animated heart */}
            <button
              onClick={handleLike}
              title={liked ? 'Unlike' : 'Like'}
              style={{
                ...actionBtn('transparent', liked ? '#E50914' : '#fff'),
                border: `2px solid ${liked ? '#E50914' : '#606060'}`,
                transform: likeAnim ? 'scale(1.4)' : 'scale(1)',
                transition: 'transform 0.2s cubic-bezier(0.34,1.56,0.64,1), border-color 0.2s, color 0.2s',
              }}
            >
              {liked
                ? <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                : <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/></svg>
              }
            </button>

            {/* Add to list */}
            <button style={actionBtn('transparent', '#fff')} title="Add to list">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
            </button>

            {/* More info */}
            <button
              onClick={(e) => { e.stopPropagation(); onMoreInfo(video); }}
              style={{ ...actionBtn('transparent', '#fff'), marginLeft: 'auto' }}
              title="More info"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>
            </button>
          </div>

          {/* Match + meta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '5px' }}>
            <span style={{ color: '#46d369', fontWeight: 700, fontSize: '12px' }}>{video.match}%</span>
            <span style={{ border: '1px solid #606060', padding: '1px 4px', fontSize: '10px', color: '#808080', borderRadius: '2px' }}>{video.rating}</span>
            <span style={{ fontSize: '11px', color: '#999' }}>{video.duration}</span>
          </div>

          {/* Title + desc */}
          <p style={{ fontSize: '11px', fontWeight: 600, color: '#fff', marginBottom: '4px', lineHeight: 1.3 }}>{video.title}</p>
          <p style={{ fontSize: '10px', color: '#999', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {video.description}
          </p>
        </div>
      )}

      <style>{`
        @keyframes heartPop {
          0%   { transform: scale(1); }
          50%  { transform: scale(1.5); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

const actionBtn = (bg, color) => ({
  width: '30px', height: '30px', borderRadius: '50%',
  background: bg, border: '2px solid #606060', color,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', flexShrink: 0,
  transition: 'border-color 0.2s, background 0.2s',
});
