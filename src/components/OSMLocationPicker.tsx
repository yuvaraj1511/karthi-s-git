import React, { useState } from 'react';
import { Crosshair, MapPin, Search } from 'lucide-react';
import { GeoLocation } from '../types';

const CITY_PRESETS: GeoLocation[] = [
  { lat: 12.9716, lng: 77.5946, label: 'Bengaluru Central' },
  { lat: 19.076, lng: 72.8777, label: 'Mumbai' },
  { lat: 28.6139, lng: 77.209, label: 'New Delhi' },
  { lat: 17.385, lng: 78.4867, label: 'Hyderabad' },
  { lat: 13.0827, lng: 80.2707, label: 'Chennai' },
  { lat: 18.5204, lng: 73.8567, label: 'Pune' },
];

interface OSMLocationPickerProps {
  value: GeoLocation;
  onChange: (loc: GeoLocation) => void;
  onAddressSuggest?: (address: string, city: string) => void;
}

export const OSMLocationPicker: React.FC<OSMLocationPickerProps> = ({
  value,
  onChange,
  onAddressSuggest,
}) => {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const delta = 0.018;
  const bbox = `${value.lng - delta},${value.lat - delta},${value.lng + delta},${value.lat + delta}`;
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    bbox
  )}&layer=mapnik&marker=${value.lat},${value.lng}`;

  const handleSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearching(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(trimmed)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (!res.ok) throw new Error('Geocoding unavailable');
      const results = (await res.json()) as Array<{
        lat: string;
        lon: string;
        display_name: string;
      }>;
      if (results.length > 0) {
        const hit = results[0];
        const lat = parseFloat(hit.lat);
        const lng = parseFloat(hit.lon);
        const shortLabel = hit.display_name.split(',').slice(0, 2).join(', ');
        onChange({ lat, lng, label: shortLabel });
        if (onAddressSuggest) {
          const parts = hit.display_name.split(',').map((s) => s.trim());
          onAddressSuggest(parts.slice(0, 3).join(', '), parts[1] || parts[0] || '');
        }
      } else {
        setErrorMsg('No matching area found on OpenStreetMap.');
      }
    } catch {
      setErrorMsg('Map search offline — pick a city preset or enter coordinates.');
    } finally {
      setSearching(false);
    }
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setErrorMsg('GPS geolocation is not supported on this device.');
      return;
    }
    setErrorMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
          label: 'Current GPS Pin',
        });
      },
      () => {
        setErrorMsg('Location permission denied. Select a city preset below.');
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <MapPin className="h-3.5 w-3.5 text-sky-700" />
          <span>OpenStreetMap Service Pin</span>
        </div>
        <button
          type="button"
          onClick={handleUseGPS}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
        >
          <Crosshair className="h-3.5 w-3.5 text-sky-700" />
          Use GPS
        </button>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSearch();
            }
          }}
          placeholder="Search locality or pincode on OpenStreetMap..."
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleSearch}
          disabled={searching}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Search className="h-3.5 w-3.5" />
          {searching ? 'Locating' : 'Pin'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {CITY_PRESETS.map((preset) => {
          const active = Math.abs(preset.lat - value.lat) < 0.01 && Math.abs(preset.lng - value.lng) < 0.01;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange(preset)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-sky-700 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {errorMsg && <p className="text-xs text-amber-700">{errorMsg}</p>}

      <div className="relative h-44 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-200">
        <iframe
          title="OpenStreetMap Location Preview"
          src={mapSrc}
          className="h-full w-full border-0"
          loading="lazy"
        />
        <div className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-mono-tabular text-slate-800 shadow-sm border border-slate-200">
          {value.label} · {value.lat.toFixed(4)}, {value.lng.toFixed(4)}
        </div>
      </div>
    </div>
  );
};
