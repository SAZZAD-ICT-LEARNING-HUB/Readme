import React from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

// Placeholder coordinates for Joypurhat, Bangladesh
const DEFAULT_CENTER = { lat: 25.1057, lng: 89.0150 };

export default function LocationMap() {
  if (!hasValidKey) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
        <div className="max-w-md space-y-4">
          <h3 className="text-lg font-black text-white">Google Maps API Key Required</h3>
          <p className="text-sm text-slate-400"><strong>Step 1:</strong> <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener" className="text-cyan-400 hover:underline">Get an API Key</a></p>
          <p className="text-sm text-slate-400"><strong>Step 2:</strong> Add your key as a secret in AI Studio: Settings ⚙️ → Secrets → Type <code>GOOGLE_MAPS_PLATFORM_KEY</code></p>
          <p className="text-xs text-slate-500 italic">The app rebuilds automatically after you add the secret.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[400px] rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={15}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <AdvancedMarker position={DEFAULT_CENTER} title="Sazzad ICT Learning HUB">
            <Pin background="#06b6d4" glyphColor="#fff" borderColor="#0891b2" />
          </AdvancedMarker>
        </Map>
      </APIProvider>
    </div>
  );
}
