import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom marker icons
const createCustomIcon = (color = '#2d5016') => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 30px;
        height: 30px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
      ">
        <div style="
          transform: rotate(45deg);
          font-size: 16px;
          margin-top: 3px;
          margin-left: 7px;
        ">🌿</div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30]
  });
};

const userLocationIcon = L.divIcon({
  className: 'user-marker',
  html: `
    <div style="
      background-color: #4285f4;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 0 10px rgba(66, 133, 244, 0.5);
    "></div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

// Component to handle map centering when bar is selected
function MapController({ selectedBar }) {
  const map = useMap();

  useEffect(() => {
    if (selectedBar) {
      map.setView([selectedBar.coordinates.lat, selectedBar.coordinates.lng], 15, {
        animate: true,
        duration: 0.5
      });
    }
  }, [selectedBar, map]);

  return null;
}

function Map({ kavaBars, selectedBar, setSelectedBar, userLocation }) {
  // Center of Pinellas County
  const center = [27.9, -82.7];

  return (
    <MapContainer
      center={center}
      zoom={11}
      className="h-full w-full"
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapController selectedBar={selectedBar} />

      {/* User location marker */}
      {userLocation && (
        <Marker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
          <Popup>
            <div className="text-sm font-medium">Your Location</div>
          </Popup>
        </Marker>
      )}

      {/* Kava bar markers */}
      {kavaBars.map((bar) => (
        <Marker
          key={bar.id}
          position={[bar.coordinates.lat, bar.coordinates.lng]}
          icon={createCustomIcon(selectedBar?.id === bar.id ? '#f4a261' : '#2d5016')}
          eventHandlers={{
            click: () => setSelectedBar(bar)
          }}
        >
          <Popup>
            <div className="p-2 min-w-[200px]">
              <h3 className="font-bold text-lg mb-1">{bar.name}</h3>
              {bar.rating && (
                <div className="text-sm text-gray-600 mb-1">
                  ⭐ {bar.rating} ({bar.reviewCount} reviews)
                </div>
              )}
              {bar.isOpenNow !== null && (
                <div className={`text-sm font-medium ${bar.isOpenNow ? 'text-green-600' : 'text-red-600'}`}>
                  {bar.isOpenNow ? '🟢 Open Now' : '🔴 Closed'}
                </div>
              )}
              <button
                onClick={() => setSelectedBar(bar)}
                className="mt-2 w-full bg-kava-primary text-white py-1 px-3 rounded text-sm hover:bg-opacity-90 transition"
              >
                View Details
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

export default Map;
