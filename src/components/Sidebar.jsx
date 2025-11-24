import { useState } from 'react';

function Sidebar({ selectedBar, setSelectedBar, favorites, toggleFavorite, kavaBars, fullWidth }) {
  const [sortBy, setSortBy] = useState('name'); // 'name', 'rating', 'distance'

  const isFavorite = selectedBar && favorites.includes(selectedBar.id);

  // Sort bars for list view
  const sortedBars = kavaBars ? [...kavaBars].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
    if (sortBy === 'distance') return (a.distance || Infinity) - (b.distance || Infinity);
    return 0;
  }) : [];

  const getPhotoUrl = (photoRef) => {
    if (!photoRef) return null;
    // In production, you'd need to use Google Places Photo API
    // For now, return a placeholder
    return `https://via.placeholder.com/400x300?text=${encodeURIComponent('Kava Bar')}`;
  };

  return (
    <div className={`bg-white shadow-lg overflow-hidden flex flex-col ${fullWidth ? 'w-full' : 'w-96'}`}>
      {/* List View */}
      {fullWidth && kavaBars ? (
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 border-b bg-gray-50 sticky top-0 z-10">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">All Kava Bars ({sortedBars.length})</h2>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-kava-primary"
              >
                <option value="name">Sort by Name</option>
                <option value="rating">Sort by Rating</option>
                {sortedBars.some(b => b.distance) && (
                  <option value="distance">Sort by Distance</option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {sortedBars.map(bar => (
              <div
                key={bar.id}
                onClick={() => setSelectedBar(bar)}
                className="border rounded-lg overflow-hidden hover:shadow-lg transition cursor-pointer"
              >
                <div className="h-40 bg-gradient-to-br from-kava-primary to-kava-secondary flex items-center justify-center text-white text-4xl">
                  🌿
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-1">{bar.name}</h3>
                  {bar.rating && (
                    <div className="text-sm text-gray-600 mb-2">
                      ⭐ {bar.rating} ({bar.reviewCount} reviews)
                    </div>
                  )}
                  {bar.isOpenNow !== null && (
                    <div className={`text-sm font-medium mb-2 ${bar.isOpenNow ? 'text-green-600' : 'text-red-600'}`}>
                      {bar.isOpenNow ? '🟢 Open Now' : '🔴 Closed'}
                    </div>
                  )}
                  {bar.distance && (
                    <div className="text-sm text-gray-600">
                      📍 {bar.distance.toFixed(1)} miles away
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Detail View */
        <>
          {selectedBar ? (
            <div className="flex-1 overflow-y-auto">
              {/* Header with close button */}
              <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-start z-10">
                <h2 className="text-xl font-bold pr-8">{selectedBar.name}</h2>
                <button
                  onClick={() => setSelectedBar(null)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              {/* Photos */}
              {selectedBar.photos && selectedBar.photos.length > 0 && (
                <div className="relative h-48 bg-gradient-to-br from-kava-primary to-kava-secondary flex items-center justify-center text-white text-6xl">
                  🌿
                </div>
              )}

              {/* Content */}
              <div className="p-4 space-y-4">
                {/* Rating & Status */}
                <div className="flex items-center justify-between">
                  {selectedBar.rating && (
                    <div className="text-lg">
                      ⭐ <span className="font-bold">{selectedBar.rating}</span>
                      <span className="text-sm text-gray-600"> ({selectedBar.reviewCount} reviews)</span>
                    </div>
                  )}
                  {selectedBar.isOpenNow !== null && (
                    <div className={`font-medium ${selectedBar.isOpenNow ? 'text-green-600' : 'text-red-600'}`}>
                      {selectedBar.isOpenNow ? '🟢 Open Now' : '🔴 Closed'}
                    </div>
                  )}
                </div>

                {/* Distance */}
                {selectedBar.distance && (
                  <div className="text-gray-700">
                    📍 <strong>{selectedBar.distance.toFixed(1)} miles</strong> from your location
                  </div>
                )}

                {/* Address */}
                <div>
                  <h3 className="font-semibold mb-1">📍 Address</h3>
                  <p className="text-gray-700">{selectedBar.address}</p>
                </div>

                {/* Contact */}
                <div className="flex flex-wrap gap-2">
                  {selectedBar.phone && (
                    <a
                      href={`tel:${selectedBar.phone}`}
                      className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-center"
                    >
                      📞 Call
                    </a>
                  )}
                  {selectedBar.website && (
                    <a
                      href={selectedBar.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition text-center"
                    >
                      🌐 Website
                    </a>
                  )}
                </div>

                {/* Directions */}
                <a
                  href={selectedBar.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full px-4 py-3 bg-kava-primary text-white rounded-lg hover:bg-opacity-90 transition text-center font-medium"
                >
                  🗺️ Get Directions
                </a>

                {/* Favorite Button */}
                <button
                  onClick={() => toggleFavorite(selectedBar.id)}
                  className={`w-full px-4 py-3 rounded-lg font-medium transition ${
                    isFavorite
                      ? 'bg-red-100 text-red-600 hover:bg-red-200'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {isFavorite ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
                </button>

                {/* Hours */}
                {selectedBar.hours && selectedBar.hours.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">🕐 Hours</h3>
                    <div className="space-y-1 text-sm">
                      {selectedBar.hours.map((day, index) => (
                        <div key={index} className="text-gray-700">{day}</div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Features */}
                {selectedBar.features && Object.values(selectedBar.features).some(v => v === true) && (
                  <div>
                    <h3 className="font-semibold mb-2">✨ Features</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedBar.features.hasFood && (
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">🍔 Food</span>
                      )}
                      {selectedBar.features.hasOutdoorSeating && (
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">🌳 Outdoor</span>
                      )}
                      {selectedBar.features.hasWifi && (
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">📶 Wi-Fi</span>
                      )}
                      {selectedBar.features.hasLiveMusic && (
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">🎵 Music</span>
                      )}
                      {selectedBar.features.isPetFriendly && (
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">🐕 Pet-friendly</span>
                      )}
                      {selectedBar.features.hasKratom && (
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">🍃 Kratom</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Vibes */}
                {selectedBar.vibes && selectedBar.vibes.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">✨ Vibes</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedBar.vibes.map((vibe, index) => (
                        <span key={index} className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                          {vibe}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* No selection state */
            <div className="flex-1 flex items-center justify-center text-gray-400 p-8 text-center">
              <div>
                <div className="text-6xl mb-4">🌿</div>
                <p className="text-lg font-medium">Select a kava bar on the map</p>
                <p className="text-sm mt-2">Click any pin to see details</p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Sidebar;
