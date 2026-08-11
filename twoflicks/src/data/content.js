// ============================================================
//  TwoFlicks — Content Data
//  Replace the `videoSrc` and `thumbnail` fields with your
//  actual video/image file paths (place files in /public/videos
//  and /public/thumbnails respectively).
// ============================================================

export const PROFILES = [
  { id: 1, name: "Year 1", emoji: "🌱", color: "#E50914", bg: "#3d0000", description: "Where it all began" },
  { id: 2, name: "Year 2", emoji: "🌸", color: "#FF6B9D", bg: "#3d0020", description: "Getting deeper" },
  { id: 3, name: "Year 3", emoji: "🌻", color: "#F5A623", bg: "#3d2500", description: "Golden days" },
  { id: 4, name: "Year 4", emoji: "🌊", color: "#4ECDC4", bg: "#00302e", description: "Flowing together" },
  { id: 5, name: "Year 5", emoji: "🔥", color: "#FF6B35", bg: "#3d1500", description: "Burning bright" },
  { id: 6, name: "Year 6", emoji: "💫", color: "#A855F7", bg: "#1a0033", description: "Magic & beyond" },
];

// ── Helper to build a video entry ──────────────────────────
// Replace videoSrc with actual paths like "/videos/year1/clip1.mp4"
// Replace thumbnail with actual paths like "/thumbnails/year1/clip1.jpg"
const vid = (id, title, desc, year, duration, videoSrc = null, thumbnail = null) => ({
  id,
  title,
  description: desc,
  year,
  duration,
  videoSrc: videoSrc || null,          // e.g. "/videos/clip.mp4"
  thumbnail: thumbnail || null,         // e.g. "/thumbnails/clip.jpg"
  match: Math.floor(Math.random() * 15) + 85,  // random 85-99% match
  rating: ["U", "PG", "PG-13"][Math.floor(Math.random() * 3)],
});

export const CONTENT = {
  year1: [
    vid("y1-1",  "The First Hello",       "The moment that started everything. Our very first meeting captured on camera.", 1, "2:34"),
    vid("y1-2",  "First Date Jitters",     "Nervous laughs, accidental spills, and the best evening of our lives.", 1, "5:12"),
    vid("y1-3",  "That Coffee Place",      "Our go-to café and the table we always fought over.", 1, "3:45"),
    vid("y1-4",  "Late Night Calls",       "Hours on the phone even when we had nothing left to say.", 1, "4:01"),
    vid("y1-5",  "The Picnic Disaster",    "When the ants invaded and we laughed until we cried.", 1, "6:22"),
    vid("y1-6",  "First Birthday Together","Surprise, candles, and a cake that didn't quite survive transport.", 1, "4:48"),
    vid("y1-7",  "Rainy Day Adventures",   "Stuck inside, making the most of a grey afternoon.", 1, "3:17"),
    vid("y1-8",  "New Year, New Us",       "Counting down to midnight for the first time together.", 1, "5:55"),
  ],
  year2: [
    vid("y2-1",  "Our First Trip",         "Bags packed, maps printed, hearts wide open. Adventure mode: ON.", 2, "8:14"),
    vid("y2-2",  "The Argument We Grew From","Not every moment is perfect — and that's what made us stronger.", 2, "3:02"),
    vid("y2-3",  "Meeting the Family",     "Nervous introductions and surprise approval from the toughest critics.", 2, "6:30"),
    vid("y2-4",  "Street Food Chronicles", "Every city we visit, every bite we share.", 2, "4:55"),
    vid("y2-5",  "Sunrise at the Hilltop", "4am alarms, blankets, and the most spectacular dawn.", 2, "5:10"),
    vid("y2-6",  "Lazy Sundays Vol. 1",    "No plans. Just us. Perfection.", 2, "3:44"),
    vid("y2-7",  "Diwali Together",        "Lights, sweets, and your face in the glow of the diyas.", 2, "7:01"),
    vid("y2-8",  "The Cooking Attempt",    "Two people who can't cook, attempting pasta. Heroic failure.", 2, "5:38"),
  ],
  year3: [
    vid("y3-1",  "Mountains & Memories",   "The hike that almost broke us and absolutely made us.", 3, "9:22"),
    vid("y3-2",  "Monsoon Magic",          "Getting soaked on purpose and not caring one bit.", 3, "4:13"),
    vid("y3-3",  "3AM Conversations",      "The kind of talks you only have when guards are down.", 3, "6:05"),
    vid("y3-4",  "Graduation Day",         "Hard work, proud tears, and flowers from you.", 3, "5:47"),
    vid("y3-5",  "Road Trip: Unplanned",   "No itinerary, just a full tank and two wild hearts.", 3, "10:15"),
    vid("y3-6",  "Lazy Sundays Vol. 2",    "Year three and the Sundays only got better.", 3, "3:59"),
    vid("y3-7",  "Our Song Discovered",    "The exact moment we heard it and looked at each other.", 3, "2:52"),
    vid("y3-8",  "Holi Wars",              "Colour everywhere. Absolutely no regrets.", 3, "6:18"),
  ],
  year4: [
    vid("y4-1",  "Beach Winter Madness",   "Yes, we swam in January. Yes, it was freezing. Yes, again.", 4, "5:33"),
    vid("y4-2",  "Cooking Class Chaos",    "Professional chef supervision required. Vegetables harmed.", 4, "7:44"),
    vid("y4-3",  "The Big Decision",       "Change is scary. Together is less scary.", 4, "4:02"),
    vid("y4-4",  "Night Market Crawl",     "Spicy, sweet, chaotic, and absolutely delicious.", 4, "5:21"),
    vid("y4-5",  "Stargazing Night",       "Blankets, silence, and a sky full of answers.", 4, "3:30"),
    vid("y4-6",  "Old Friends, New Joy",   "Introducing you to my world and watching it expand.", 4, "6:09"),
    vid("y4-7",  "The Great Pillow Fort",  "Year four and we're still building forts. Good.", 4, "4:27"),
    vid("y4-8",  "Anniversary Surprise",   "You thought it was a normal evening. It was not.", 4, "8:00"),
  ],
  year5: [
    vid("y5-1",  "Five Years Strong",      "Half a decade. How did we get so lucky?", 5, "10:00"),
    vid("y5-2",  "Solo Day, Missed You",   "What a weird feeling — missing someone even when you're fine.", 5, "3:11"),
    vid("y5-3",  "The Garden Project",     "Planting seeds. Watching things grow. A metaphor, maybe.", 5, "5:48"),
    vid("y5-4",  "Hometown Tour",          "You showing me all the places that made you, you.", 5, "7:33"),
    vid("y5-5",  "Dance in the Kitchen",   "No music needed. You started it. I joined. Classic.", 5, "2:44"),
    vid("y5-6",  "Temple Morning",         "Quiet, peaceful, grateful. All three of us — you, me, the moment.", 5, "4:56"),
    vid("y5-7",  "Jungle Trek Chronicles", "Lost once. Found twice. Zero regrets.", 5, "9:14"),
    vid("y5-8",  "New Year, Same Us",      "Traditions now. We have traditions. When did that happen?", 5, "5:02"),
  ],
  year6: [
    vid("y6-1",  "Six & Counting",         "The story isn't over. It's just getting started.", 6, "11:11"),
    vid("y6-2",  "The Proposal Story",     "Every detail of how I planned it (and everything that went wrong).", 6, "8:46"),
    vid("y6-3",  "Meet Our Future Home",   "Walking through an empty flat, imagining everything.", 6, "5:29"),
    vid("y6-4",  "Family Vacation Together","First time travelling as a proper, official, whole family.", 6, "12:03"),
    vid("y6-5",  "That Quiet Morning",     "Nothing extraordinary. Just coffee. Just you. Just right.", 6, "3:07"),
    vid("y6-6",  "The Letter I Wrote You", "Read out loud. Embarrassingly sincere. Absolutely worth it.", 6, "6:22"),
    vid("y6-7",  "Final Chapter, New Book","Looking back, looking forward. A love letter in motion.", 6, "9:58"),
    vid("y6-8",  "To Be Continued...",     "This one's still being filmed.", 6, "∞"),
  ],
};

export const ALL_CONTENT = Object.values(CONTENT).flat();

export const getFeatured = (yearNum) => {
  const key = `year${yearNum}`;
  return CONTENT[key]?.[0] || ALL_CONTENT[0];
};
