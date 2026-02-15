
import React, { useEffect, useRef } from 'react';
import { Tanker, Ward } from '../types.ts';
import maplibregl from 'maplibre-gl';

interface MapViewProps {
  tanker?: Tanker;
  ward: Ward;
}

const MapView: React.FC<MapViewProps> = ({ tanker, ward }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const wardMarkerRef = useRef<maplibregl.Marker | null>(null);
  const tankerMarkerRef = useRef<maplibregl.Marker | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          'raster-tiles': {
            type: 'raster',
            tiles: ['https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png'],
            tileSize: 256,
            attribution: '&copy; OpenStreetMap &copy; CARTO'
          }
        },
        layers: [{ id: 'simple-tiles', type: 'raster', source: 'raster-tiles', minzoom: 0, maxzoom: 20 }]
      },
      center: [ward.lng, ward.lat],
      zoom: 14,
      attributionControl: false
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-left');
    mapRef.current = map;

    // Handle container resizing
    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(mapContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Update Ward Marker
    if (wardMarkerRef.current) wardMarkerRef.current.remove();
    const wardEl = document.createElement('div');
    wardEl.className = 'w-6 h-6 bg-emerald-500 border-4 border-white rounded-full shadow-lg transition-transform hover:scale-110';
    wardMarkerRef.current = new maplibregl.Marker(wardEl)
      .setLngLat([ward.lng, ward.lat])
      .addTo(map);

    map.flyTo({ center: [ward.lng, ward.lat], essential: true, zoom: 14, speed: 0.8 });

    // Update Tanker Marker
    if (tankerMarkerRef.current) tankerMarkerRef.current.remove();
    if (tanker) {
      const tankerEl = document.createElement('div');
      tankerEl.className = 'flex items-center justify-center w-10 h-10 bg-blue-600 border-4 border-white rounded-2xl shadow-xl animate-bounce cursor-pointer';
      tankerEl.innerHTML = `<svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.628.285a2 2 0 01-1.963 0l-.628-.285a6 6 0 00-3.86-.517l-2.387.477a2 2 0 00-1.022.547V18a2 2 0 002 2h11a2 2 0 002-2v-2.572z" /></svg>`;
      
      tankerMarkerRef.current = new maplibregl.Marker(tankerEl)
        .setLngLat([tanker.location.lng, tanker.location.lat])
        .setPopup(new maplibregl.Popup({ offset: 25 }).setHTML(`
          <div class="p-1">
            <h4 class="font-bold text-blue-600 text-xs uppercase mb-1">Live Delivery</h4>
            <p class="text-sm font-black text-slate-800">${tanker.vehicleNo}</p>
            <p class="text-[10px] text-slate-500 mt-1">Driver: ${tanker.driverName}</p>
          </div>
        `))
        .addTo(map);
    }
  }, [ward, tanker]);

  return (
    <div className="relative w-full h-96 bg-slate-100 border border-slate-200 rounded-3xl overflow-hidden shadow-inner group">
      <div ref={mapContainerRef} className="w-full h-full" />
      <div className="absolute top-4 left-4 z-10">
        <div className="bg-white/95 backdrop-blur-md px-4 py-2 rounded-2xl shadow-xl border border-white/50 flex items-center gap-2 transform transition-all group-hover:scale-105">
          <div className={`w-2 h-2 rounded-full ${tanker ? 'bg-blue-600 animate-pulse' : 'bg-slate-300'}`} />
          <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
            {tanker ? 'Live Tracking Active' : 'Ward Geography View'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MapView;
