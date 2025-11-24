import { useState } from 'react';

function FilterBar({ filters, setFilters, kavaBars }) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Extract unique cities from addresses
  const cities = [...new Set(
    kavaBars.map(bar => {
      const match = bar.address.match(/,\s*([^,]+),\s*FL/);
      return match ? match[1].trim() : null;
    }).filter(Boolean)
  )].sort();

  const featureOptions = [
    { key: 'hasFood', label: '🍔 Food Available' },
    { key: 'hasOutdoorSeating', label: '🌳 Outdoor Seating' },
    { key: 'hasWifi', label: '📶 Wi-Fi' },
    { key: 'hasLiveMusic', label: '🎵 Live Music' },
    { key: 'isPetFriendly', label: '🐕 Pet Friendly' },
    { key: 'hasKratom', label: '🍃 Kratom' }
  ];

  const handleFeatureToggle = (featureKey) => {
    const newFeatures = filters.features.includes(featureKey)
      ? filters.features.filter(f => f !== featureKey)
      : [...filters.features, featureKey];

    setFilters({ ...filters, features: newFeatures });
  };

  return (
    <div className="bg-white border-b shadow-sm z-10">
      <div className="container mx-auto px-4 py-3">
        {/* Main filters */}
        <div className="flex flex-wrap gap-3 items-center">
          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="🔍 Search kava bars..."
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-kava-primary"
            />
          </div>

          {/* Open Now */}
          <label className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
            <input
              type="checkbox"
              checked={filters.openNow}
              onChange={(e) => setFilters({ ...filters, openNow: e.target.checked })}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">🟢 Open Now</span>
          </label>

          {/* City filter */}
          <select
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-kava-primary"
          >
            <option value="all">All Cities</option>
            {cities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>

          {/* Advanced filters toggle */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="px-4 py-2 bg-kava-secondary text-white rounded-lg hover:bg-opacity-90 transition"
          >
            {showAdvanced ? '▲' : '▼'} Filters
          </button>
        </div>

        {/* Advanced filters */}
        {showAdvanced && (
          <div className="mt-3 pt-3 border-t">
            <div className="flex flex-wrap gap-2">
              {featureOptions.map(option => (
                <button
                  key={option.key}
                  onClick={() => handleFeatureToggle(option.key)}
                  className={`px-3 py-1 rounded-full text-sm transition ${
                    filters.features.includes(option.key)
                      ? 'bg-kava-primary text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {filters.features.length > 0 && (
              <button
                onClick={() => setFilters({ ...filters, features: [] })}
                className="mt-2 text-sm text-kava-primary hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default FilterBar;
