import React, { useEffect, useRef, useState } from 'react';

interface Marker {
  lat: number;
  lng: number;
  title: string;
  type?: 'pickup' | 'shelter' | 'rider';
}

interface SimpleMapProps {
  markers: Marker[];
  center?: { lat: number; lng: number };
  className?: string;
}

const MARKER_COLORS = {
  pickup: '#ef4444', // red
  rider: '#3b82f6', // blue
  shelter: '#22c55e', // green
};

export function SimpleMap({ markers, center, className }: SimpleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!mapRef.current || map) return;

    // Dynamically import leaflet
    import('leaflet').then((L) => {
      const defaultCenter = center || (markers.length > 0 ? { lat: markers[0].lat, lng: markers[0].lng } : { lat: 40.7128, lng: -74.0060 });
      
      const mapInstance = L.map(mapRef.current!, {
        center: [defaultCenter.lat, defaultCenter.lng],
        zoom: 12,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(mapInstance);

      setMap(mapInstance);
    });

    return () => {
      if (map) {
        map.remove();
      }
    };
  }, []);

  // Update markers
  useEffect(() => {
    if (!map) return;

    import('leaflet').then((L) => {
      // Clear existing markers
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];

      // Add new markers
      markers.forEach((markerData) => {
        const markerType = markerData.type || 'pickup';
        const color = MARKER_COLORS[markerType];

        // Create custom icon HTML
        const iconHtml = `
          <div style="
            width: 24px;
            height: 24px;
            background-color: ${color};
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 2px 5px rgba(0,0,0,0.3);
          "></div>
        `;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: 'custom-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker([markerData.lat, markerData.lng], {
          icon: customIcon,
        })
          .addTo(map)
          .bindPopup(markerData.title);

        markersRef.current.push(marker);
      });

      // Fit bounds to show all markers
      if (markers.length > 0) {
        const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng]));
        map.fitBounds(bounds, { padding: [50, 50] });
      } else if (center) {
        map.setView([center.lat, center.lng], 13);
      }
    });
  }, [map, markers, center]);

  return (
    <div className={className}>
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
        crossOrigin=""
      />
      <div ref={mapRef} className="w-full h-full rounded-lg" />
    </div>
  );
}
