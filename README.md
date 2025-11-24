# 🌿 Pinellas County Kava Bar Locator

An interactive map showing all kava bars in Pinellas County, Florida. Find kava bars near you, filter by features, and discover new spots!

![Kava Bar Map](https://via.placeholder.com/800x400?text=Kava+Bar+Locator)

## ✨ Features

- 🗺️ **Interactive Map** - Browse all kava bars on a Leaflet map
- 📋 **List View** - Switch between map and list views
- 🔍 **Smart Search** - Search by name or location
- 🟢 **Open Now Filter** - See what's currently open
- 🏙️ **City Filter** - Filter by specific cities
- ✨ **Feature Filters** - Food, Wi-Fi, live music, outdoor seating, and more
- 📍 **Near Me** - Sort by distance from your location
- ❤️ **Favorites** - Save your favorite spots (stored locally)
- 📱 **Mobile Responsive** - Works great on all devices
- 🔒 **Privacy First** - No tracking, no ads

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- Google Places API key (for data collection only)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/kava-bar-locator.git
   cd kava-bar-locator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

   The app will open at `http://localhost:3000`

## 📊 Data Collection (One-Time Setup)

The kava bar data is collected once using Google Places API and stored in a JSON file. You only need to do this if you want to update the data.

### Step 1: Get a Google Places API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable **Places API (New)**
4. Create credentials → API Key
5. (Optional) Restrict the key to Places API only

**Cost:** The script uses ~10-20 API calls, which is FREE (300/day limit)

### Step 2: Configure Environment Variables

1. Copy the example env file:
   ```bash
   cp .env.example .env
   ```

2. Add your API key to `.env`:
   ```
   GOOGLE_PLACES_API_KEY=your_actual_api_key_here
   ```

   **🔒 IMPORTANT:** `.env` is in `.gitignore` and will NEVER be committed to GitHub!

### Step 3: Run the Data Collection Script

```bash
npm run collect-data
```

This will:
- Search Pinellas County in a grid pattern
- Find all kava bars
- Fetch detailed information (hours, ratings, photos, etc.)
- Save everything to `src/data/kava-bars.json`

**Note:** The script takes ~5-10 minutes to run due to API rate limiting.

### Step 4: Manual Curation (Optional)

The script collects basic info from Google, but you can manually add:
- `features`: hasFood, hasOutdoorSeating, hasWifi, hasLiveMusic, isPetFriendly, hasKratom
- `vibes`: Array of tags like "Chill", "Social", "Study-friendly"

Edit `src/data/kava-bars.json` and set these values to `true`/`false` or add vibe tags.

## 🌐 Deployment to Netlify

### Option 1: Connect GitHub (Recommended)

1. Push your code to GitHub:
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. Go to [Netlify](https://app.netlify.com/)
3. Click "Add new site" → "Import an existing project"
4. Connect your GitHub repo
5. Build settings are auto-detected from `netlify.toml`
6. Click "Deploy site"

**Done!** Your site will be live at `https://your-site-name.netlify.app`

### Option 2: Manual Deploy

```bash
npm run build
```

Then drag and drop the `dist` folder to Netlify's deploy interface.

## 🔧 Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool (fast!)
- **Leaflet** - Map library (OpenStreetMap)
- **Tailwind CSS** - Styling
- **Google Places API** - Data source (local script only)

## 📁 Project Structure

```
kava-bar-locator/
├── src/
│   ├── components/
│   │   ├── Map.jsx          # Leaflet map with markers
│   │   ├── Sidebar.jsx      # Detail view & list view
│   │   └── FilterBar.jsx    # Search & filters
│   ├── data/
│   │   └── kava-bars.json   # All kava bar data (static)
│   ├── App.jsx              # Main app component
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── scripts/
│   └── collect-data.js      # Google Places API script
├── .env.example             # Template for API key
├── .gitignore               # Protects .env from being committed
├── netlify.toml             # Netlify config
└── package.json
```

## 🔒 Security

- **API Key Protection**: The Google Places API key is only used in the local data collection script (`scripts/collect-data.js`)
- **No Keys in Production**: The deployed site reads from a static JSON file - no API keys needed!
- **Git Safety**: `.env` is in `.gitignore` to prevent accidental commits
- **Public Repo Safe**: This approach is 100% safe for public repositories

## 🤝 Contributing

Want to add more kava bars or update info?

1. Fork the repo
2. Run the data collection script to refresh data
3. Or manually edit `src/data/kava-bars.json`
4. Submit a pull request

## 📝 Updating Data

To refresh the kava bar data:

```bash
npm run collect-data
git add src/data/kava-bars.json
git commit -m "Update kava bar data"
git push
```

Netlify will automatically rebuild and deploy.

## 🐛 Troubleshooting

**"API key not found" error:**
- Make sure you created `.env` file (not `.env.example`)
- Check that the key is on the correct line: `GOOGLE_PLACES_API_KEY=your_key`

**Map not loading:**
- Check browser console for errors
- Ensure `kava-bars.json` has data (not empty array)

**No kava bars showing:**
- Run `npm run collect-data` first
- Check that `src/data/kava-bars.json` isn't empty

## 📜 License

MIT License - feel free to use this for any county/city/state!

## 🙏 Credits

- Map tiles from [OpenStreetMap](https://www.openstreetmap.org/)
- Data from [Google Places API](https://developers.google.com/maps/documentation/places/web-service)
- Built with ❤️ for the Pinellas County kava community

---

**Have questions?** Open an issue on GitHub!
