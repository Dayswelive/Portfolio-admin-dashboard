import React, { useState, useRef, useEffect, useCallback } from 'react';
import { PROFILES } from '../data/content';

function getVideoType(src) {
  if (!src) return '';
  const ext = src.split('?')[0].split('.').pop().toLowerCase();
  return { mp4: 'video/mp4', webm: 'video/webm', ogg: 'video/ogg',
           mov: 'video/mp4', m4v: 'video/mp4', mkv: 'video/x-matroska' }[ext] || '';
}

export default function VideoPlayer({ video, onClose }) {
  const videoRef    = useRef(null);
  const containerRef = useRef(null);
  const hideTimer   = useRef(null);
  const onCloseRef  = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  const [playing,      setPlaying]      = useState(false);
  const [muted,        setMuted]        = useState(false);
  const [volume,       setVolume]       = useState(1);
  const [progress,     setProgress]     = useState(0);
  const [duration,     setDuration]     = useState(0);
  const [currentTime,  setCurrentTime]  = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [fullscreen,   setFullscreen]   = useState(false);
  const [buffering,    setBuffering]    = useState(false);

  const profile = PROFILES.find(p => p.id === video.year) || PROFILES[0];

  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShowControls(false), 3000);
  }, []);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); }
    else          { v.pause(); setPlaying(false); }
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }, []);

  const seek = useCallback((secs) => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + secs));
  }, []);

  useEffect(() => {
    resetHideTimer();
    const handleKey = (e) => {
      if (e.code === 'Space')      { e.preventDefault(); togglePlay(); }
      if (e.code === 'Escape')     onCloseRef.current();
      if (e.code === 'KeyM')       toggleMute();
      if (e.code === 'ArrowRight') seek(10);
      if (e.code === 'ArrowLeft')  seek(-10);
    };
    window.addEventListener('keydown', handleKey);
    return () => { window.removeEventListener('keydown', handleKey); clearTimeout(hideTimer.current); };
  }, [resetHideTimer, togglePlay, toggleMute, seek]);

  const handleContainerClick = () => {
    // First click shows controls; while visible, clicks play/pause
    if (!showControls) { resetHideTimer(); }
    else               { togglePlay(); }
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    setCurrentTime(v.currentTime);
    setProgress((v.currentTime / v.duration) * 100 || 0);
  };

  const handleProgressClick = (e) => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    v.currentTime = ((e.clientX - rect.left) / rect.width) * v.duration;
  };

  const handleProgressDrag = (e) => {
    if (e.buttons !== 1) return;
    handleProgressClick(e);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.();
      setFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setFullscreen(false);
    }
  };

  const fmt = (s) => {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    return `${m}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed', inset: 0, zIndex: 2000,
        background: '#000',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: showControls ? 'default' : 'none',
      }}
      onMouseMove={resetHideTimer}
      onClick={handleContainerClick}
    >
      {/* Video or placeholder */}
      {video.videoSrc ? (
        <video
          ref={videoRef}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={e => setDuration(e.target.duration)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onWaiting={() => setBuffering(true)}
          onPlaying={() => setBuffering(false)}
          onEnded={() => setPlaying(false)}
        >
          <source src={video.videoSrc} type={getVideoType(video.videoSrc)} />
          <source src={video.videoSrc} />
        </video>
      ) : (
        <div style={{
          width: '100%', height: '100%',
          background: profile.bg,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: '24px',
        }}>
          <span style={{ fontSize: '100px' }}>{profile.emoji}</span>
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '12px' }}>{video.title}</h2>
            <p style={{ color: '#808080', fontSize: '16px', maxWidth: '420px', lineHeight: 1.6 }}>{video.description}</p>
            <div style={{
              marginTop: '24px', padding: '12px 24px',
              background: 'rgba(255,255,255,0.1)', borderRadius: '6px', display: 'inline-block',
            }}>
              <p style={{ color: '#E50914', fontSize: '14px', fontWeight: 600 }}>📁 Add your video</p>
              <p style={{ color: '#808080', fontSize: '12px', marginTop: '4px' }}>
                Place file at: <code style={{ color: '#ccc' }}>/public/videos/{video.id}.mp4</code>
              </p>
              <p style={{ color: '#808080', fontSize: '12px', marginTop: '2px' }}>
                Supports mp4, webm, mov, m4v
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Buffering spinner */}
      {buffering && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          <div style={{
            width: '60px', height: '60px', borderRadius: '50%',
            border: '4px solid rgba(255,255,255,0.2)',
            borderTopColor: '#E50914',
            animation: 'spin 0.8s linear infinite',
          }} />
        </div>
      )}

      {/* ── BACK BUTTON — always rendered, always clickable ── */}
      <button
        onClick={(e) => { e.stopPropagation(); onCloseRef.current(); }}
        style={{
          position: 'absolute', top: '20px', left: '24px', zIndex: 10,
          background: 'rgba(0,0,0,0.55)', border: '2px solid rgba(255,255,255,0.45)',
          borderRadius: '50%', width: '42px', height: '42px',
          color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          pointerEvents: 'auto',
          opacity: showControls ? 1 : 0.35,
          transition: 'opacity 0.3s ease, background 0.2s',
        }}
        title="Back (Esc)"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
        </svg>
      </button>

      {/* ── Title in top bar ── */}
      <div style={{
        position: 'absolute', top: '20px', left: '80px', right: '24px',
        pointerEvents: 'none',
        opacity: showControls ? 1 : 0,
        transition: 'opacity 0.3s ease',
      }}>
        <p style={{ fontSize: '12px', color: '#808080', letterSpacing: '1px', textTransform: 'uppercase' }}>
          {profile.emoji} {profile.name}
        </p>
        <p style={{ fontSize: '18px', fontWeight: 700 }}>{video.title}</p>
      </div>

      {/* ── Center + bottom controls (hide after idle) ── */}
      <div
        style={{
          position: 'absolute', inset: 0,
          opacity: showControls ? 1 : 0,
          transition: 'opacity 0.3s ease',
          pointerEvents: showControls ? 'auto' : 'none',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Center seek/play */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: '32px',
        }}>
          <button onClick={() => seek(-10)} style={{ ...iconBtn, position: 'relative' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
            </svg>
            <span style={{ fontSize: '10px', position: 'absolute', bottom: '-2px', fontWeight: 700 }}>10</span>
          </button>

          <button
            onClick={togglePlay}
            style={{
              width: '70px', height: '70px', borderRadius: '50%',
              background: 'rgba(255,255,255,0.95)',
              border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            {playing
              ? <svg width="28" height="28" viewBox="0 0 24 24" fill="#000"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              : <svg width="28" height="28" viewBox="0 0 24 24" fill="#000"><path d="M8 5v14l11-7z"/></svg>
            }
          </button>

          <button onClick={() => seek(10)} style={{ ...iconBtn, position: 'relative' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 5V1l5 5-5 5V7c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8z"/>
            </svg>
            <span style={{ fontSize: '10px', position: 'absolute', bottom: '-2px', fontWeight: 700 }}>10</span>
          </button>
        </div>

        {/* Bottom bar */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: '0 24px 24px',
          background: 'linear-gradient(0deg, rgba(0,0,0,0.92) 0%, transparent 100%)',
        }}>
          {/* Progress bar */}
          <div
            style={{
              height: '4px', background: 'rgba(255,255,255,0.28)',
              borderRadius: '2px', cursor: 'pointer', marginBottom: '14px',
              position: 'relative', transition: 'height 0.15s',
            }}
            onClick={handleProgressClick}
            onMouseMove={handleProgressDrag}
            onMouseEnter={e => e.currentTarget.style.height = '7px'}
            onMouseLeave={e => e.currentTarget.style.height = '4px'}
          >
            <div style={{
              height: '100%', width: `${progress}%`,
              background: '#E50914', borderRadius: '2px',
              transition: 'width 0.1s linear',
            }} />
            <div style={{
              position: 'absolute',
              left: `${progress}%`,
              top: '50%', transform: 'translate(-50%, -50%)',
              width: '14px', height: '14px', borderRadius: '50%',
              background: '#E50914',
              boxShadow: '0 0 4px rgba(229,9,20,0.7)',
            }} />
          </div>

          {/* Controls row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button onClick={togglePlay} style={iconBtn}>
              {playing
                ? <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                : <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              }
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button onClick={toggleMute} style={iconBtn}>
                {muted || volume === 0
                  ? <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
                  : volume < 0.5
                    ? <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z"/></svg>
                    : <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                }
              </button>
              <input
                type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume}
                onChange={e => {
                  const v = videoRef.current;
                  const val = parseFloat(e.target.value);
                  if (v) v.volume = val;
                  setVolume(val);
                  if (val > 0) { setMuted(false); if (v) v.muted = false; }
                }}
                style={{ width: '80px', accentColor: '#E50914' }}
              />
            </div>

            <span style={{ fontSize: '13px', color: '#ccc', whiteSpace: 'nowrap' }}>
              {fmt(currentTime)} / {fmt(duration)}
            </span>

            <div style={{ flex: 1 }} />

            <span style={{ fontSize: '13px', color: '#999', fontWeight: 500, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {video.title}
            </span>

            <button onClick={toggleFullscreen} style={iconBtn} title="Fullscreen (F)">
              {fullscreen
                ? <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>
                : <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>
              }
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

const iconBtn = {
  background: 'none', border: 'none', color: '#fff',
  cursor: 'pointer', padding: '4px',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  position: 'relative', opacity: 0.9,
  transition: 'opacity 0.15s',
};
