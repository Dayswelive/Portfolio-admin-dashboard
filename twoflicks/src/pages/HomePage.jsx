import React, { useState, useMemo } from 'react';
import Navbar from '../components/Navbar';
import HeroBanner from '../components/HeroBanner';
import ContentRow from '../components/ContentRow';
import VideoPlayer from '../components/VideoPlayer';
import VideoModal from '../components/VideoModal';
import { CONTENT, PROFILES, getFeatured, ALL_CONTENT } from '../data/content';

const YEAR_COLORS = ['#E50914', '#FF6B9D', '#F5A623', '#4ECDC4', '#FF6B35', '#A855F7'];

export default function HomePage({ profile, onProfileChange }) {
  const [playingVideo, setPlayingVideo] = useState(null);
  const [modalVideo, setModalVideo] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const featured = getFeatured(profile.id);

  const rows = useMemo(() => [
    { title: `🌟 Year ${profile.id} Highlights`, videos: CONTENT[`year${profile.id}`], accent: profile.color },
    ...PROFILES
      .filter(p => p.id !== profile.id)
      .map(p => ({
        title: `${p.emoji} ${p.name} — ${p.description}`,
        videos: CONTENT[`year${p.id}`],
        accent: p.color,
      })),
  ], [profile]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase();
    return ALL_CONTENT.filter(v =>
      v.title.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div style={{ minHeight: '100vh', background: '#141414' }}>
      <Navbar
        profile={profile}
        onProfileChange={onProfileChange}
        onSearch={setSearchQuery}
        searchQuery={searchQuery}
      />

      {/* Search results */}
      {searchResults ? (
        <div style={{ paddingTop: '80px' }}>
          <ContentRow
            title={`Search results for "${searchQuery}" (${searchResults.length})`}
            videos={searchResults.length > 0 ? searchResults : []}
            onPlay={setPlayingVideo}
            onMoreInfo={setModalVideo}
            accent="#E50914"
          />
          {searchResults.length === 0 && (
            <div style={{ padding: '80px 4%', textAlign: 'center', color: '#808080' }}>
              <p style={{ fontSize: '20px', marginBottom: '8px' }}>No results found</p>
              <p style={{ fontSize: '14px' }}>Try a different title or moment</p>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Hero */}
          <HeroBanner
            video={featured}
            profile={profile}
            onPlay={setPlayingVideo}
            onMoreInfo={setModalVideo}
          />

          {/* Content rows */}
          <div style={{ marginTop: '-6px', position: 'relative', zIndex: 1 }}>
            {rows.map((row, i) => (
              <ContentRow
                key={row.title}
                title={row.title}
                videos={row.videos}
                onPlay={setPlayingVideo}
                onMoreInfo={setModalVideo}
                accent={row.accent}
              />
            ))}
          </div>

          {/* Footer */}
          <footer style={{
            padding: '48px 4% 32px',
            borderTop: '1px solid #222',
            marginTop: '24px',
          }}>
            <p style={{ color: '#808080', fontSize: '13px', marginBottom: '8px' }}>
              Made with ❤️ for Suryansh &amp; Anjali
            </p>
            <p style={{ color: '#555', fontSize: '12px' }}>
              TwoFlicks © {new Date().getFullYear()} — A private collection of our most precious moments
            </p>
          </footer>
        </>
      )}

      {/* Video Player */}
      {playingVideo && (
        <VideoPlayer
          video={playingVideo}
          onClose={() => setPlayingVideo(null)}
        />
      )}

      {/* Info Modal */}
      {modalVideo && !playingVideo && (
        <VideoModal
          video={modalVideo}
          onClose={() => setModalVideo(null)}
          onPlay={(v) => { setModalVideo(null); setPlayingVideo(v); }}
        />
      )}
    </div>
  );
}
