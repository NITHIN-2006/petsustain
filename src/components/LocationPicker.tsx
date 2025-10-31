import React, { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { MapPin, Loader2, Navigation } from 'lucide-react';
import { Card } from './ui/card';

interface LocationPickerProps {
  onLocationSelect: (location: { lat: number; lng: number; address: string }) => void;
  initialLocation?: { lat: number; lng: number };
}

export function LocationPicker({ onLocationSelect, initialLocation }: LocationPickerProps) {
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string } | null>(
    initialLocation ? { ...initialLocation, address: 'Selected location' } : null
  );
  const [error, setError] = useState<string>('');
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [marker, setMarker] = useState<any>(null);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || map) return;

    // Dynamically import leaflet
    import('leaflet').then((L) => {
      const mapInstance = L.map(mapRef.current!, {
        center: initialLocation ? [initialLocation.lat, initialLocation.lng] : [40.7128, -74.0060],
        zoom: 13,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(mapInstance);

      // Add marker on click
      mapInstance.on('click', async (e: any) => {
        const { lat, lng } = e.latlng;
        updateMarker(L, mapInstance, lat, lng);
        
        // Get address from reverse geocoding
        try {
          const address = await reverseGeocode(lat, lng);
          const newLocation = { lat, lng, address };
          setLocation(newLocation);
          onLocationSelect(newLocation);
        } catch (err) {
          const newLocation = { lat, lng, address: `${lat.toFixed(4)}, ${lng.toFixed(4)}` };
          setLocation(newLocation);
          onLocationSelect(newLocation);
        }
      });

      setMap(mapInstance);

      // Add initial marker if location exists
      if (initialLocation) {
        updateMarker(L, mapInstance, initialLocation.lat, initialLocation.lng);
      }
    });

    return () => {
      if (map) {
        map.remove();
      }
    };
  }, []);

  const updateMarker = (L: any, mapInstance: any, lat: number, lng: number) => {
    if (marker) {
      marker.setLatLng([lat, lng]);
    } else {
      const newMarker = L.marker([lat, lng], {
        icon: L.icon({
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
        }),
      }).addTo(mapInstance);
      setMarker(newMarker);
    }
    mapInstance.setView([lat, lng], 15);
  };

  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    const data = await response.json();
    return data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  };

  const getCurrentLocation = () => {
    setLoading(true);
    setError('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        // Get address
        try {
          const address = await reverseGeocode(lat, lng);
          const newLocation = { lat, lng, address };
          setLocation(newLocation);
          onLocationSelect(newLocation);

          // Update map
          if (map) {
            const L = await import('leaflet');
            updateMarker(L, map, lat, lng);
          }
        } catch (err) {
          const newLocation = { lat, lng, address: `${lat.toFixed(4)}, ${lng.toFixed(4)}` };
          setLocation(newLocation);
          onLocationSelect(newLocation);
        }

        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Button
          type="button"
          onClick={getCurrentLocation}
          disabled={loading}
          variant="outline"
          className="flex-1"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Getting location...
            </>
          ) : (
            <>
              <Navigation className="h-4 w-4 mr-2" />
              Use My Location
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="text-sm text-red-500 bg-red-50 p-2 rounded">
          {error}
        </div>
      )}

      {location && (
        <Card className="p-3 bg-green-50 border-green-200">
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <div className="font-medium text-green-900">Location Selected</div>
              <div className="text-green-700">{location.address}</div>
              <div className="text-xs text-green-600 mt-1">
                {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
              </div>
            </div>
          </div>
        </Card>
      )}

      <div className="relative">
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
        <div
          ref={mapRef}
          className="w-full h-[300px] rounded-lg border border-border relative z-0"
        />
        <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs text-muted-foreground z-10">
          Click on the map to select a location
        </div>
      </div>
    </div>
  );
}
