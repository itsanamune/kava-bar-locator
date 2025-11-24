import { useState, useEffect, useMemo } from 'react';
import Map from './components/Map';
import Sidebar from './components/Sidebar';
import FilterBar from './components/FilterBar';
import kavaData from './data/kava-bars.json';

function App() {
  const [kavaBars, setKavaBars] = useState([]);
  const [selectedBar, setSelectedBar] = useState(null);
  const [filters, setFilters] = useState({
    searchQuery: '',
    openNow: false,
    city: 'all',
    features: []
  });
  const [favorites, setFavorites] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [viewMode, setViewMode] = useState('map'); // 'map' or 'list'

  // Load kava bars data
  useEffect(() => {
    setKavaBars(kavaData);
  }, []);

  // Load favorites from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('kava-favorites');
    if (saved) {
      setFavorites(JSON.parse(saved));
    }
  }, []);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.log('Location access denied:', error);
        }
      );
    }
  }, []);

  // Calculate distance from user
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 3959; // Earth's radius in miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Filter kava bars
  const filteredBars = useMemo(() => {
    let filtered = [...kavaBars];

    // Search filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(bar =>
        bar.name.toLowerCase().includes(query) ||
        bar.address.toLowerCase().includes(query)
      );
    }

    // Open now filter
    if (filters.openNow) {
      filtered = filtered.filter(bar => bar.isOpenNow);
    }

    // City filter
    if (filters.city !== 'all') {
      filtered = filtered.filter(bar =>
        bar.address.toLowerCase().includes(filters.city.toLowerCase())
      );
    }

    // Features filter
    if (filters.features.length > 0) {
      filtered = filtered.filter(bar => {
        return filters.features.every(feature => bar.features?.[feature] === true);
      });
    }

    // Add distance if user location available
    if (userLocation) {
      filtered = filtered.map(bar => ({
        ...bar,
        distance: calculateDistance(
          userLocation.lat,
          userLocation.lng,
          bar.coordinates.lat,
          bar.coordinates.lng
        )
      }));
    }

    return filtered;
  }, [kavaBars, filters, userLocation]);

  // Toggle favorite
  const toggleFavorite = (barId) => {
    const newFavorites = favorites.includes(barId)
      ? favorites.filter(id => id !== barId)
      : [...favorites, barId];

    setFavorites(newFavorites);
    localStorage.setItem('kava-favorites', JSON.stringify(newFavorites));
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-kava-primary text-white shadow-lg z-20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">🌿 Pinellas Kava Bars</h1>
              <p className="text-sm text-kava-secondary">
                Discover {filteredBars.length} kava bars in Pinellas County
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('map')}
                className={`px-4 py-2 rounded-lg transition ${
                  viewMode === 'map'
                    ? 'bg-white text-kava-primary'
                    : 'bg-kava-secondary text-white hover:bg-opacity-80'
                }`}
              >
                🗺️ Map
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-lg transition ${
                  viewMode === 'list'
                    ? 'bg-white text-kava-primary'
                    : 'bg-kava-secondary text-white hover:bg-opacity-80'
                }`}
              >
                📋 List
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Filter Bar */}
      <FilterBar filters={filters} setFilters={setFilters} kavaBars={kavaBars} />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {viewMode === 'map' ? (
          <>
            {/* Map */}
            <div className="flex-1">
              <Map
                kavaBars={filteredBars}
                selectedBar={selectedBar}
                setSelectedBar={setSelectedBar}
                userLocation={userLocation}
              />
            </div>

            {/* Sidebar */}
            <Sidebar
              selectedBar={selectedBar}
              setSelectedBar={setSelectedBar}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
            />
          </>
        ) : (
          <Sidebar
            selectedBar={selectedBar}
            setSelectedBar={setSelectedBar}
            favorites={favorites}
            toggleFavorite={toggleFavorite}
            kavaBars={filteredBars}
            fullWidth
          />
        )}
      </div>
    </div>
  );
}

export default App;
