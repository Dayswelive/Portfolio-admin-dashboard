# 🎬 TwoFlicks — Suryansh & Anjali

> A private Netflix-style video streaming app for your six years of memories.

---

## 🚀 Quick Start

```bash
# 1. Navigate into the project
cd twoflicks

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev

# 4. Open http://localhost:3000
```

---

## 📁 Project Structure

```
twoflicks/
├── public/
│   ├── videos/          ← 🎥 Put your MP4 videos here
│   └── thumbnails/      ← 🖼️  Put your thumbnail JPGs here
├── src/
│   ├── components/
│   │   ├── IntroScreen.jsx    — Opening TwoFlicks logo animation
│   │   ├── ProfileScreen.jsx  — "Who's watching?" profile picker
│   │   ├── Navbar.jsx         — Top navigation bar
│   │   ├── HeroBanner.jsx     — Featured hero section
│   │   ├── ContentRow.jsx     — Horizontal scrollable row
│   │   ├── VideoCard.jsx      — Individual video card with hover
│   │   ├── VideoPlayer.jsx    — Full-screen video player
│   │   └── VideoModal.jsx     — Video detail popup
│   ├── pages/
│   │   └── HomePage.jsx       — Main browse page
│   ├── data/
│   │   └── content.js         — ⭐ YOUR CONTENT GOES HERE
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
└── vite.config.js
```

---

## 🎥 Adding Your Videos

### Step 1 — Add video files
Place your `.mp4` files inside `public/videos/`:
```
public/
└── videos/
    ├── y1-1.mp4    ← "The First Hello"
    ├── y1-2.mp4    ← "First Date Jitters"
    ├── y2-1.mp4    ← "Our First Trip"
    └── ...
```

### Step 2 — Add thumbnails (optional but recommended)
Place `.jpg` thumbnail images in `public/thumbnails/`:
```
public/
└── thumbnails/
    ├── y1-1.jpg
    ├── y1-2.jpg
    └── ...
```

### Step 3 — Update content.js
Open `src/data/content.js` and fill in the `videoSrc` and `thumbnail` fields:

```js
// Before (placeholder):
vid("y1-1", "The First Hello", "...", 1, "2:34"),

// After (with your files):
vid("y1-1", "The First Hello", "...", 1, "2:34",
  "/videos/y1-1.mp4",        // ← videoSrc
  "/thumbnails/y1-1.jpg"     // ← thumbnail
),
```

---

## 🎨 Customization

### Change video titles & descriptions
Edit the `CONTENT` object in `src/data/content.js`:
```js
vid("y1-1", "YOUR TITLE HERE", "YOUR DESCRIPTION HERE", 1, "3:45"),
```

### Change profile colors & emojis
Edit the `PROFILES` array in `src/data/content.js`:
```js
{ id: 1, name: "Year 1", emoji: "🌱", color: "#E50914", bg: "#3d0000", description: "Where it all began" },
```

### Add more videos per year
Each year currently has 8 slots. Just add more `vid()` entries:
```js
year1: [
  vid("y1-1", ...),
  vid("y1-2", ...),
  vid("y1-9", "New Memory", "Description", 1, "4:00", "/videos/y1-9.mp4"),  // ← new
],
```

---

## 📱 Features

| Feature | Status |
|---------|--------|
| Netflix-style intro animation | ✅ |
| Profile selection screen | ✅ |
| 6 year-based profiles | ✅ |
| Hero banner with featured video | ✅ |
| Horizontal scrollable rows | ✅ |
| Card hover with expand effect | ✅ |
| Full-screen video player | ✅ |
| Keyboard shortcuts (Space, ←/→, M, Esc) | ✅ |
| Progress bar + scrubbing | ✅ |
| Volume control | ✅ |
| Fullscreen mode | ✅ |
| Search across all videos | ✅ |
| Profile switching from navbar | ✅ |
| Video detail modal | ✅ |
| Responsive design | ✅ |

---

## ⌨️ Keyboard Shortcuts (in player)

| Key | Action |
|-----|--------|
| `Space` | Play / Pause |
| `←` | Rewind 10s |
| `→` | Forward 10s |
| `M` | Mute / Unmute |
| `Esc` | Close player |

---

## 🏗️ Build for Production

```bash
npm run build
```
Output goes to `dist/` — you can deploy this to Netlify, Vercel, or any static host.

---

Made with ❤️ for Suryansh & Anjali — Six years and counting 💫
