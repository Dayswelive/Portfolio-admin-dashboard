import React, { useRef, useState } from 'react';
import VideoCard from './VideoCard';

export default function ContentRow({ title, videos, onPlay, onMoreInfo, accent }) {
  const rowRef = useRef(null);
  const [canScrollLeft,  setCanScrollLeft]  = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [rowActive,      setRowActive]      = useState(false);

  const scroll = (dir) => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === 'left' ? -el.clientWidth * 0.85 : el.clientWidth * 0.85, behavior: 'smooth' });
    setTimeout(() => {
      setCanScrollLeft(el.scrollLeft > 0);
      setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
    }, 400);
  };

  const updateArrows = (e) => {
    const el = e.target;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  };

  return (
    <div style={{
      marginBottom: '8px',
      position: 'relative',
      zIndex: rowActive ? 10 : 1,
    }}>
      {/* Row header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '0 4%', marginBottom: '10px',
      }}>
        {accent && (
          <div style={{ width: '4px', height: '20px', background: accent, borderRadius: '2px', flexShrink: 0 }} />
        )}
        <h2 style={{
          fontSize: 'clamp(14px, 1.6vw, 20px)',
          fontWeight: 700, color: '#e5e5e5', letterSpacing: '0.5px',
        }}>
          {title}
        </h2>
      </div>

      {/* Scroll wrapper */}
      <div style={{ position: 'relative' }}>
        {/* Left arrow */}
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            style={{
              position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
              zIndex: 20, width: '4%', height: '80px',
              background: 'rgba(20,20,20,0.7)',
              border: 'none', color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backdropFilter: 'blur(2px)', borderRadius: '0 4px 4px 0',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
            </svg>
          </button>
        )}

        {/*
          Scroll container.
          Key fix: generous top+bottom padding so scaled (1.35x) cards and their
          expanded info panels don't get clipped by overflow-x:auto's implicit
          overflow-y clipping. The extra vertical padding sits inside the scroll
          container's border-box, so transformed children painted there ARE visible.
        */}
        <div
          ref={rowRef}
          className="scroll-row"
          style={{
            display: 'flex',
            gap: '6px',
            overflowX: 'auto',
            /* top: enough for scale bleed (~20px); bottom: expanded panel (~160px) + scale bleed */
            padding: '40px 4% 180px',
            /* Pull the row back up so the visual height stays similar */
            marginBottom: '-140px',
            scrollSnapType: 'x mandatory',
          }}
          onScroll={updateArrows}
          onMouseEnter={() => setRowActive(true)}
          onMouseLeave={() => setRowActive(false)}
        >
          {videos.map((video, i) => (
            <VideoCard
              key={video.id}
              video={video}
              onPlay={onPlay}
              onMoreInfo={onMoreInfo}
              isFirst={i === 0}
              isLast={i === videos.length - 1}
              style={{ scrollSnapAlign: 'start' }}
            />
          ))}
        </div>

        {/* Right arrow */}
        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            style={{
              position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)',
              zIndex: 20, width: '4%', height: '80px',
              background: 'rgba(20,20,20,0.7)',
              border: 'none', color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backdropFilter: 'blur(2px)', borderRadius: '4px 0 0 4px',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
