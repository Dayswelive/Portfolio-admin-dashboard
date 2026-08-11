import React, { useEffect, useState } from 'react';

function playTudum() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;

    // Quick percussive "tu" hit
    const tu = ctx.createOscillator();
    const tuG = ctx.createGain();
    tu.type = 'sine';
    tu.frequency.setValueAtTime(160, now);
    tu.frequency.exponentialRampToValueAtTime(90, now + 0.1);
    tuG.gain.setValueAtTime(0.7, now);
    tuG.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    tu.connect(tuG); tuG.connect(ctx.destination);
    tu.start(now); tu.stop(now + 0.2);

    // Deep resonant "dum" bass
    const dum = ctx.createOscillator();
    const dumG = ctx.createGain();
    dum.type = 'sine';
    dum.frequency.setValueAtTime(78, now + 0.1);
    dum.frequency.exponentialRampToValueAtTime(58, now + 0.6);
    dumG.gain.setValueAtTime(0, now + 0.1);
    dumG.gain.linearRampToValueAtTime(1.1, now + 0.16);
    dumG.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    dum.connect(dumG); dumG.connect(ctx.destination);
    dum.start(now + 0.1); dum.stop(now + 3);

    // Sub-bass harmonic
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(39, now + 0.1);
    subG.gain.setValueAtTime(0, now + 0.1);
    subG.gain.linearRampToValueAtTime(0.55, now + 0.2);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
    sub.connect(subG); subG.connect(ctx.destination);
    sub.start(now + 0.1); sub.stop(now + 2.5);
  } catch (e) {}
}

// phases: dark → glow → logo → subtitle → fade
export default function IntroScreen({ onComplete }) {
  const [phase, setPhase] = useState('dark');

  useEffect(() => {
    playTudum();
    const t1 = setTimeout(() => setPhase('glow'),     80);
    const t2 = setTimeout(() => setPhase('logo'),     380);
    const t3 = setTimeout(() => setPhase('subtitle'), 1000);
    const t4 = setTimeout(() => setPhase('fade'),     2700);
    const t5 = setTimeout(() => onComplete(),         3500);
    return () => [t1, t2, t3, t4, t5].forEach(clearTimeout);
  }, [onComplete]);

  const glowing  = ['glow', 'logo', 'subtitle'].includes(phase);
  const logoShow = ['logo', 'subtitle'].includes(phase);
  const subShow  = phase === 'subtitle';

  // Horizontal scan lines: [offset from center, opacity multiplier]
  const scanLines = [
    [-72, 0.25], [-44, 0.35], [-22, 0.55], [0, 1],
    [22, 0.55],  [44, 0.35],  [72, 0.25],
  ];

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: '#000',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999,
      opacity: phase === 'fade' ? 0 : 1,
      transition: 'opacity 0.8s ease',
    }}>

      {/* Radial red spread — expands from center */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 55% 35% at 50% 50%, rgba(229,9,20,0.42) 0%, rgba(229,9,20,0.12) 45%, transparent 72%)',
        opacity: glowing ? 1 : 0,
        transform: glowing ? 'scale(1)' : 'scale(0.15)',
        transition: 'opacity 0.35s ease, transform 0.65s cubic-bezier(0.22,1,0.36,1)',
        pointerEvents: 'none',
      }} />

      {/* Horizontal scan lines — burst from center */}
      {scanLines.map(([offset, alpha], i) => (
        <div key={i} style={{
          position: 'absolute',
          top: `calc(50% + ${offset}px)`,
          left: 0, right: 0,
          height: offset === 0 ? '2px' : '1px',
          background: `linear-gradient(90deg,
            transparent 0%,
            rgba(229,9,20,${alpha * 0.6}) 15%,
            rgba(255,${offset === 0 ? 80 : 30},${offset === 0 ? 30 : 14},${alpha}) 50%,
            rgba(229,9,20,${alpha * 0.6}) 85%,
            transparent 100%)`,
          opacity: 0,
          transform: 'translateY(-50%) scaleX(0)',
          animation: glowing
            ? `scanLine 0.7s cubic-bezier(0.22,1,0.36,1) ${i * 28}ms forwards`
            : 'none',
          pointerEvents: 'none',
        }} />
      ))}

      {/* Logo + subtitle */}
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>

        {/* Logo wrap — shimmer clips here */}
        <div style={{
          position: 'relative',
          display: 'inline-block',
          overflow: 'hidden',
          opacity: logoShow ? 1 : 0,
          transform: logoShow ? 'scale(1)' : 'scale(0.78)',
          transition: 'opacity 0.45s ease, transform 0.5s cubic-bezier(0.22,1,0.36,1)',
        }}>
          <svg width="310" height="100" viewBox="0 0 310 100" fill="none">
            <defs>
              <linearGradient id="tfGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%"   stopColor="#FF3020" />
                <stop offset="45%"  stopColor="#E50914" />
                <stop offset="100%" stopColor="#7A0000" />
              </linearGradient>
            </defs>
            <text
              x="155" y="82"
              textAnchor="middle"
              fontFamily="'Bebas Neue', Impact, sans-serif"
              fontSize="90"
              letterSpacing="-2"
              fill="url(#tfGrad)"
            >
              TwoFlicks
            </text>
          </svg>

          {/* Shimmer sweep */}
          {logoShow && (
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(108deg, transparent 30%, rgba(255,255,255,0.55) 50%, transparent 70%)',
              animation: 'shimmerSweep 0.75s ease 0.1s forwards',
              opacity: 0,
              pointerEvents: 'none',
            }} />
          )}
        </div>

        {/* Red accent bar */}
        <div style={{
          height: '3px',
          background: 'linear-gradient(90deg, transparent, #E50914 20%, #E50914 80%, transparent)',
          borderRadius: '2px',
          marginTop: '6px',
          opacity: logoShow ? 1 : 0,
          transform: logoShow ? 'scaleX(1)' : 'scaleX(0)',
          transition: 'opacity 0.4s ease 0.2s, transform 0.5s ease 0.2s',
        }} />

        {/* Subtitle */}
        <p style={{
          color: 'rgba(255,255,255,0.6)',
          fontSize: '13px',
          letterSpacing: '4px',
          textTransform: 'uppercase',
          marginTop: '22px',
          opacity: subShow ? 1 : 0,
          transform: subShow ? 'translateY(0)' : 'translateY(10px)',
          transition: 'opacity 0.7s ease, transform 0.7s ease',
        }}>
          Suryansh &amp; Anjali
        </p>
      </div>

      <style>{`
        @keyframes scanLine {
          0%   { opacity: 0; transform: translateY(-50%) scaleX(0); }
          35%  { opacity: 1; transform: translateY(-50%) scaleX(1); }
          100% { opacity: 0; transform: translateY(-50%) scaleX(1); }
        }
        @keyframes shimmerSweep {
          from { transform: translateX(-160%); opacity: 1; }
          to   { transform: translateX(160%);  opacity: 1; }
        }
      `}</style>
    </div>
  );
}
