import React, { useState } from 'react';
import {
  MapPin,
  Sun,
  Sunrise,
  Sunset,
  ShieldCheck,
  Compass,
  Truck,
  Building,
  Car,
  Camera,
  Search,
  Plus,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  Link as LinkIcon
} from 'lucide-react';
import { ProductionProject, LocationPin } from '../types';
import { saveLocationToFirestore } from '../lib/firebase';

interface LocationScoutingStudioProps {
  project: ProductionProject;
  onUpdateProject: (updated: ProductionProject) => void;
  onLog: (
    agentName: string,
    type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success',
    message: string,
    payload?: any
  ) => void;
}

const defaultLocations: LocationPin[] = [
  {
    id: 'loc-1',
    name: 'Skógafoss Waterfall & Volcanic Canyon',
    address: 'South Coast Region, 861 Skógar, Iceland',
    lat: 63.5321,
    lng: -19.5113,
    sceneId: 'scene-1',
    permitStatus: 'Approved',
    goldenHourInfo: {
      sunrise: '04:15 AM',
      sunset: '10:45 PM',
      morningGoldenHour: '04:30 AM - 05:45 AM',
      eveningGoldenHour: '09:15 PM - 10:30 PM',
      optimalAzimuthAngle: '310° NW (Cinematic Backlight)',
    },
    nearbyAmenities: {
      equipmentRental: 'CineNordic Camera Rentals (Selfoss, 45 mins)',
      parkingCapacity: '25 Heavy Production Trucks & Generator Staging',
      permitOffice: 'Environment Agency of Iceland (Permit #IS-8921)',
      talentLodging: 'Hotel Skógafoss (12 Crew Suites Reserved)',
    },
    streetViewAvailable: true,
    notes: 'Requires mist spray protection for 85mm anamorphic lenses. High drone wind caution above 150m.',
  },
  {
    id: 'loc-2',
    name: 'Cyberpunk Neon Underground Arcade',
    address: 'Kabukicho 1-Chome, Shinjuku City, Tokyo 160-0021, Japan',
    lat: 35.6938,
    lng: 139.7034,
    sceneId: 'scene-2',
    permitStatus: 'Pending',
    goldenHourInfo: {
      sunrise: '05:02 AM',
      sunset: '06:55 PM',
      morningGoldenHour: '05:15 AM - 06:10 AM',
      eveningGoldenHour: '06:00 PM - 07:15 PM',
      optimalAzimuthAngle: '220° SW (Neon Reflection Window)',
    },
    nearbyAmenities: {
      equipmentRental: 'Sanwa Cine Rental Tokyo (Shinjuku Branch)',
      parkingCapacity: 'Subterranean Staging Bay (Height limit 3.8m)',
      permitOffice: 'Tokyo Metropolitan Police Bureau Filming Dept',
      talentLodging: 'Keio Plaza Hotel Tokyo',
    },
    streetViewAvailable: true,
    notes: 'Pedestrian lockdown required between 01:00 AM and 05:00 AM. High-contrast neon color temperature balance at 5600K.',
  },
  {
    id: 'loc-3',
    name: 'Pinewood Studios 007 Soundstage Backlot',
    address: 'Pinewood Road, Iver Heath, SL0 0NH, United Kingdom',
    lat: 51.5489,
    lng: -0.5638,
    sceneId: 'scene-3',
    permitStatus: 'Approved',
    goldenHourInfo: {
      sunrise: '05:40 AM',
      sunset: '08:45 PM',
      morningGoldenHour: '06:00 AM - 07:00 AM',
      eveningGoldenHour: '07:30 PM - 08:30 PM',
      optimalAzimuthAngle: '245° WSW (Direct Side Key Light)',
    },
    nearbyAmenities: {
      equipmentRental: 'Panavision UK On-site Facility',
      parkingCapacity: '150+ Technical & Basecamp Vehicles',
      permitOffice: 'Pinewood Studio Operations & Fire Safety',
      talentLodging: 'The Bull Hotel Gerrards Cross',
    },
    streetViewAvailable: true,
    notes: 'Stage 5 pre-rigged for green screen pyrotechnics. On-site water tank available for rain machine scenes.',
  },
];

export const LocationScoutingStudio: React.FC<LocationScoutingStudioProps> = ({
  project,
  onUpdateProject,
  onLog,
}) => {
  const [locations, setLocations] = useState<LocationPin[]>(
    project.locationPins && project.locationPins.length > 0
      ? project.locationPins
      : defaultLocations
  );
  const [selectedLocId, setSelectedLocId] = useState<string>(locations[0]?.id || 'loc-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [shootDate, setShootDate] = useState('2026-08-15');
  const [mapMode, setMapMode] = useState<'roadmap' | 'satellite' | 'hybrid'>('hybrid');

  const activeLoc = locations.find((l) => l.id === selectedLocId) || locations[0];

  const handleSearchLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    onLog('Google Maps Scouting Agent', 'tool_call', `Searching Google Maps platform for: "${searchQuery}"`);

    try {
      const res = await fetch('/api/maps/scout-location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locationQuery: searchQuery,
          shootDate,
          projectGenre: project.genre,
        }),
      });

      const data = await res.json();
      if (data.success && data.locationPin) {
        const newPin: LocationPin = {
          ...data.locationPin,
          id: `loc-${Date.now()}`,
        };
        const updatedLocs = [newPin, ...locations];
        setLocations(updatedLocs);
        setSelectedLocId(newPin.id);

        const updatedProject = { ...project, locationPins: updatedLocs };
        onUpdateProject(updatedProject);

        // Firestore sync
        await saveLocationToFirestore({ ...newPin, projectId: project.id });

        onLog('Google Maps Scouting Agent', 'success', `Pinned location: "${newPin.name}" (${newPin.lat.toFixed(4)}, ${newPin.lng.toFixed(4)})`);
      }
    } catch (err: any) {
      onLog('Google Maps Scouting Agent', 'error', 'Error scouting location with Google Maps API');
    } finally {
      setIsSearching(false);
      setSearchQuery('');
    }
  };

  const handleCalculateGoldenHour = async () => {
    if (!activeLoc) return;
    onLog('Sun Position Calculator', 'tool_call', `Calculating exact Golden Hour & solar azimuth for ${activeLoc.name} on ${shootDate}`);

    try {
      const res = await fetch('/api/maps/calculate-golden-hour', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat: activeLoc.lat,
          lng: activeLoc.lng,
          date: shootDate,
          locationName: activeLoc.name,
        }),
      });

      const data = await res.json();
      if (data.success && data.goldenHourInfo) {
        const updatedLocs = locations.map((loc) =>
          loc.id === activeLoc.id
            ? { ...loc, goldenHourInfo: data.goldenHourInfo }
            : loc
        );
        setLocations(updatedLocs);
        onUpdateProject({ ...project, locationPins: updatedLocs });
        onLog('Sun Position Calculator', 'success', `Golden hour calculated for ${shootDate}: Sunrise ${data.goldenHourInfo.sunrise}, Evening Golden Hour ${data.goldenHourInfo.eveningGoldenHour}`);
      }
    } catch (err) {
      onLog('Sun Position Calculator', 'error', 'Failed to update sun trajectory calculations');
    }
  };

  const handleLinkScene = (sceneId: string) => {
    if (!activeLoc) return;
    const updatedLocs = locations.map((loc) =>
      loc.id === activeLoc.id ? { ...loc, sceneId } : loc
    );
    setLocations(updatedLocs);

    // Also update scene locationPinId in project
    const updatedScenes = project.scenes.map((s) =>
      s.id === sceneId ? { ...s, locationPinId: activeLoc.id, location: activeLoc.name } : s
    );

    const updatedProject = {
      ...project,
      locationPins: updatedLocs,
      scenes: updatedScenes,
    };
    onUpdateProject(updatedProject);
    onLog('Director Agent', 'info', `Linked location "${activeLoc.name}" to Scene #${project.scenes.find((s) => s.id === sceneId)?.sceneNumber || 1}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-12 space-y-8">
      {/* Top Banner */}
      <div className="bg-[#0f172a]/90 border border-cyan-500/30 rounded-2xl p-6 backdrop-blur-xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/40">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
                Intelligent Location Scouting Studio
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/30">
                  Google Maps Platform
                </span>
              </h1>
              <p className="text-sm text-slate-400">
                Pin filming locations worldwide, calculate precise golden hour lighting angles, and inspect municipal permits & logistics.
              </p>
            </div>
          </div>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearchLocation} className="w-full lg:w-auto flex items-center gap-2 z-10">
          <div className="relative flex-1 lg:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search location (e.g., Iceland Canyon, Shinjuku Tokyo)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/60 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-sm rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            {isSearching ? <Sparkles className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>Scout Pin</span>
          </button>
        </form>
      </div>

      {/* Main Grid: Left Pins Sidebar + Map Center + Right Logistics Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Drawer: Pinned Locations List (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs uppercase tracking-widest text-slate-400 font-mono font-semibold flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              Pinned Locations ({locations.length})
            </h3>
          </div>

          <div className="space-y-3">
            {locations.map((loc) => {
              const isSelected = loc.id === activeLoc.id;
              const linkedScene = project.scenes.find((s) => s.id === loc.sceneId);

              return (
                <button
                  key={loc.id}
                  onClick={() => setSelectedLocId(loc.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all relative overflow-hidden group ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-400/80 text-white shadow-lg shadow-cyan-950/50'
                      : 'bg-[#0f172a]/60 border-slate-800 text-slate-300 hover:border-slate-600 hover:bg-[#0f172a]/90'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <h4 className="font-semibold text-sm line-clamp-1 group-hover:text-cyan-300 transition-colors">
                      {loc.name}
                    </h4>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-medium border ${
                        loc.permitStatus === 'Approved'
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          : loc.permitStatus === 'Pending'
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {loc.permitStatus}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-1 mb-3">{loc.address}</p>

                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800/80">
                    <span className="flex items-center gap-1">
                      <Compass className="w-3 h-3 text-cyan-400" />
                      {loc.lat.toFixed(2)}°, {loc.lng.toFixed(2)}°
                    </span>
                    {linkedScene ? (
                      <span className="text-cyan-400 flex items-center gap-1 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
                        <LinkIcon className="w-2.5 h-2.5" />
                        Scene #{linkedScene.sceneNumber}
                      </span>
                    ) : (
                      <span className="text-slate-500">Unassigned</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Google Map & Satellite Remote Inspection View (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0f172a]/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span className="text-xs uppercase tracking-wider font-mono text-slate-300 font-semibold">
                  Google Maps Embed & Remote Site View
                </span>
              </div>
              <div className="flex gap-1 bg-black/60 p-1 rounded-lg border border-slate-800 text-[11px] font-mono">
                {(['hybrid', 'satellite', 'roadmap'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setMapMode(mode)}
                    className={`px-2.5 py-1 rounded capitalize transition-all ${
                      mapMode === mode
                        ? 'bg-cyan-500 text-black font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Embed Map Frame */}
            <div className="relative aspect-[16/10] bg-slate-950 rounded-xl overflow-hidden border border-slate-800 group">
              <iframe
                title="Google Maps Location View"
                width="100%"
                height="100%"
                style={{ border: 0, filter: 'contrast(1.05) saturate(1.1)' }}
                loading="lazy"
                allowFullScreen
                src={`https://maps.google.com/maps?q=${activeLoc.lat},${activeLoc.lng}&t=${
                  mapMode === 'satellite' ? 'k' : mapMode === 'hybrid' ? 'h' : 'm'
                }&z=14&output=embed`}
              />

              <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-white font-mono flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                {activeLoc.name}
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${activeLoc.lat},${activeLoc.lng}`}
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-3 right-3 bg-black/90 hover:bg-cyan-500 hover:text-black border border-slate-700 text-xs px-3 py-1.5 rounded-lg text-slate-300 flex items-center gap-1.5 transition-all shadow-lg"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Scene Link Selector */}
            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-cyan-400" />
                <span className="text-xs text-slate-300">Link Location to Scene:</span>
              </div>
              <select
                value={activeLoc.sceneId || ''}
                onChange={(e) => handleLinkScene(e.target.value)}
                className="bg-black/80 border border-slate-700 text-xs text-cyan-300 rounded-lg px-3 py-1.5 focus:outline-none focus:border-cyan-400 font-mono"
              >
                <option value="">-- Unassigned --</option>
                {project.scenes.map((s) => (
                  <option key={s.id} value={s.id}>
                    Scene #{s.sceneNumber}: {s.location || s.description.substring(0, 30)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Right Column: Golden Hour Calculator + Production Logistics (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Golden Hour & Sun Trajectory Card */}
          <div className="bg-[#0f172a]/90 border border-amber-500/30 rounded-2xl p-5 backdrop-blur-xl space-y-4 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sun className="w-5 h-5 text-amber-400" />
                <h3 className="font-semibold text-sm text-white">Golden Hour Lighting Calculator</h3>
              </div>
              <input
                type="date"
                value={shootDate}
                onChange={(e) => setShootDate(e.target.value)}
                className="bg-black/60 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>

            {activeLoc.goldenHourInfo ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800/80">
                    <div className="flex items-center gap-1.5 text-xs text-amber-400 mb-1 font-mono">
                      <Sunrise className="w-3.5 h-3.5" />
                      Morning Window
                    </div>
                    <div className="text-xs font-bold text-white">
                      {activeLoc.goldenHourInfo.morningGoldenHour}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800/80">
                    <div className="flex items-center gap-1.5 text-xs text-amber-400 mb-1 font-mono">
                      <Sunset className="w-3.5 h-3.5" />
                      Evening Window
                    </div>
                    <div className="text-xs font-bold text-white">
                      {activeLoc.goldenHourInfo.eveningGoldenHour}
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-amber-950/20 border border-amber-500/30 rounded-xl text-xs space-y-1">
                  <div className="text-amber-400 font-semibold flex items-center justify-between">
                    <span>Sun Trajectory & Azimuth:</span>
                    <span className="font-mono text-amber-300">{activeLoc.goldenHourInfo.optimalAzimuthAngle}</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Ideal for natural backlit keying and dramatic soft shadows during exterior filming.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <button
                  onClick={handleCalculateGoldenHour}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold rounded-xl"
                >
                  Calculate Lighting Angles
                </button>
              </div>
            )}
          </div>

          {/* Production Logistics Card */}
          <div className="bg-[#0f172a]/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl space-y-4">
            <h3 className="font-semibold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Truck className="w-4 h-4 text-cyan-400" />
              Production Logistics & Amenities
            </h3>

            {activeLoc.nearbyAmenities ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 space-y-1">
                  <div className="text-cyan-400 font-medium flex items-center gap-2">
                    <Camera className="w-3.5 h-3.5" />
                    Equipment Rental Hub:
                  </div>
                  <div className="text-slate-300">{activeLoc.nearbyAmenities.equipmentRental}</div>
                </div>

                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 space-y-1">
                  <div className="text-cyan-400 font-medium flex items-center gap-2">
                    <Car className="w-3.5 h-3.5" />
                    Parking & Staging Capacity:
                  </div>
                  <div className="text-slate-300">{activeLoc.nearbyAmenities.parkingCapacity}</div>
                </div>

                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 space-y-1">
                  <div className="text-cyan-400 font-medium flex items-center gap-2">
                    <Building className="w-3.5 h-3.5" />
                    Talent & Crew Lodging:
                  </div>
                  <div className="text-slate-300">{activeLoc.nearbyAmenities.talentLodging}</div>
                </div>

                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 space-y-1">
                  <div className="text-cyan-400 font-medium flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Permit Office & Regulations:
                  </div>
                  <div className="text-slate-300">{activeLoc.nearbyAmenities.permitOffice}</div>
                </div>
              </div>
            ) : null}

            {activeLoc.notes && (
              <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl text-xs text-slate-400 space-y-1">
                <span className="text-slate-300 font-medium block">Director Scout Notes:</span>
                <p>{activeLoc.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
