import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_KEY = process.env.GOOGLE_PLACES_API_KEY;

if (!API_KEY) {
  console.error('❌ Error: GOOGLE_PLACES_API_KEY not found in .env file');
  console.error('Please create a .env file with your Google Places API key');
  console.error('Example: GOOGLE_PLACES_API_KEY=your_key_here');
  process.exit(1);
}

// Pinellas County bounding box
const PINELLAS_BOUNDS = {
  north: 28.2,
  south: 27.65,
  east: -82.55,
  west: -82.85
};

// Create a grid to search systematically
function generateSearchGrid(bounds, gridSize = 4) {
  const latStep = (bounds.north - bounds.south) / gridSize;
  const lngStep = (bounds.east - bounds.west) / gridSize;
  const points = [];

  for (let i = 0; i < gridSize; i++) {
    for (let j = 0; j < gridSize; j++) {
      points.push({
        lat: bounds.south + latStep * (i + 0.5),
        lng: bounds.west + lngStep * (j + 0.5)
      });
    }
  }

  return points;
}

async function searchKavaBars(location, radius = 8000) {
  const url = 'https://maps.googleapis.com/maps/api/place/nearbysearch/json';

  try {
    const response = await axios.get(url, {
      params: {
        location: `${location.lat},${location.lng}`,
        radius,
        keyword: 'kava bar',
        key: API_KEY
      }
    });

    return response.data.results || [];
  } catch (error) {
    console.error(`Error searching location ${location.lat},${location.lng}:`, error.message);
    return [];
  }
}

async function getPlaceDetails(placeId) {
  const url = 'https://maps.googleapis.com/maps/api/place/details/json';

  try {
    const response = await axios.get(url, {
      params: {
        place_id: placeId,
        fields: 'name,formatted_address,formatted_phone_number,website,opening_hours,rating,user_ratings_total,photos,url,geometry,price_level',
        key: API_KEY
      }
    });

    return response.data.result;
  } catch (error) {
    console.error(`Error getting details for place ${placeId}:`, error.message);
    return null;
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function collectAllKavaBars() {
  console.log('🔍 Starting kava bar data collection for Pinellas County...\n');

  const searchPoints = generateSearchGrid(PINELLAS_BOUNDS, 4);
  const allBars = new Map(); // Use Map to avoid duplicates by place_id

  console.log(`📍 Searching ${searchPoints.length} grid points...\n`);

  for (let i = 0; i < searchPoints.length; i++) {
    const point = searchPoints[i];
    console.log(`[${i + 1}/${searchPoints.length}] Searching area (${point.lat.toFixed(3)}, ${point.lng.toFixed(3)})...`);

    const results = await searchKavaBars(point);
    console.log(`   Found ${results.length} results`);

    for (const place of results) {
      if (!allBars.has(place.place_id)) {
        allBars.set(place.place_id, place);
      }
    }

    // Rate limiting - be nice to the API
    if (i < searchPoints.length - 1) {
      await sleep(1000);
    }
  }

  console.log(`\n✅ Found ${allBars.size} unique kava bars`);
  console.log('📥 Fetching detailed information...\n');

  const detailedBars = [];
  const barArray = Array.from(allBars.values());

  for (let i = 0; i < barArray.length; i++) {
    const bar = barArray[i];
    console.log(`[${i + 1}/${barArray.length}] Getting details for ${bar.name}...`);

    const details = await getPlaceDetails(bar.place_id);

    if (details) {
      detailedBars.push({
        id: bar.place_id,
        name: details.name,
        address: details.formatted_address,
        phone: details.formatted_phone_number || null,
        website: details.website || null,
        googleMapsUrl: details.url,
        rating: details.rating || null,
        reviewCount: details.user_ratings_total || 0,
        priceLevel: details.price_level || null,
        coordinates: {
          lat: details.geometry.location.lat,
          lng: details.geometry.location.lng
        },
        hours: details.opening_hours?.weekday_text || null,
        isOpenNow: details.opening_hours?.open_now || false,
        photos: details.photos?.slice(0, 3).map(photo => ({
          reference: photo.photo_reference,
          width: photo.width,
          height: photo.height
        })) || [],
        // Placeholder for manual curation
        features: {
          hasFood: null,
          hasOutdoorSeating: null,
          hasWifi: null,
          hasLiveMusic: null,
          isPetFriendly: null,
          hasKratom: null
        },
        vibes: [],
        lastUpdated: new Date().toISOString()
      });
    }

    // Rate limiting
    if (i < barArray.length - 1) {
      await sleep(1000);
    }
  }

  return detailedBars;
}

async function main() {
  try {
    const kavaBars = await collectAllKavaBars();

    const outputPath = path.join(__dirname, '..', 'src', 'data', 'kava-bars.json');
    const outputDir = path.dirname(outputPath);

    // Create directory if it doesn't exist
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, JSON.stringify(kavaBars, null, 2));

    console.log(`\n✅ Success! Saved ${kavaBars.length} kava bars to ${outputPath}`);
    console.log('\n📊 Summary:');
    console.log(`   Total bars: ${kavaBars.length}`);
    console.log(`   With phone: ${kavaBars.filter(b => b.phone).length}`);
    console.log(`   With website: ${kavaBars.filter(b => b.website).length}`);
    console.log(`   With ratings: ${kavaBars.filter(b => b.rating).length}`);
    console.log(`   Currently open: ${kavaBars.filter(b => b.isOpenNow).length}`);
    console.log('\n💡 Note: Features fields are null and need manual curation.');
    console.log('   You can edit src/data/kava-bars.json to add features like hasFood, hasWifi, etc.\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();
