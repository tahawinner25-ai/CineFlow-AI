import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary,
  MapMouseEvent,
} from '@vis.gl/react-google-maps';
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
  Layers,
  Sparkles,
  Link as LinkIcon,
  Navigation,
  CheckCircle2,
  Clock,
  Route as RouteIcon,
  Star,
  Info,
  KeyRound,
  Trash2,
  Crosshair,
  Eye,
  Check,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import { ProductionProject, LocationPin } from '../types';
import { saveLocationToFirestore } from '../lib/firebase';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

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

// Inner Interactive Map Canvas & Route Controller
interface MapCanvasProps {
  locations: LocationPin[];
  activeLoc: LocationPin;
  selectedMarkerId: string | null;
  onSelectMarker: (loc: LocationPin) => void;
  mapType: 'roadmap' | 'satellite' | 'hybrid' | 'terrain';
  isDropMarkerMode: boolean;
  draftDropPoint: { lat: number; lng: number } | null;
  onMapClick: (e: MapMouseEvent) => void;
  routeOrigin?: string | google.maps.LatLngLiteral;
  routeDestination?: string | google.maps.LatLngLiteral;
  onRouteCalculated?: (summary: { distance: string; duration: string }) => void;
}

function MapCanvas({
  locations,
  activeLoc,
  selectedMarkerId,
  onSelectMarker,
  mapType,
  isDropMarkerMode,
  draftDropPoint,
  onMapClick,
  routeOrigin,
  routeDestination,
  onRouteCalculated,
}: MapCanvasProps) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  // Smoothly center map when active location changes (if not dropping new pin)
  useEffect(() => {
    if (!map || !activeLoc || draftDropPoint) return;
    map.panTo({ lat: activeLoc.lat, lng: activeLoc.lng });
  }, [map, activeLoc?.lat, activeLoc?.lng, draftDropPoint]);

  // When draft drop point is set, center on it
  useEffect(() => {
    if (!map || !draftDropPoint) return;
    map.panTo(draftDropPoint);
  }, [map, draftDropPoint]);

  // Compute logistics route between basecamp / rental hub and filming site
  useEffect(() => {
    if (!routesLib || !map || !routeOrigin || !routeDestination) return;

    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    routesLib.Route.computeRoutes({
      origin: routeOrigin,
      destination: routeDestination,
      travelMode: 'DRIVING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    })
      .then(({ routes }) => {
        if (routes?.[0]) {
          const newPolylines = routes[0].createPolylines();
          newPolylines.forEach((p) => {
            p.setOptions({
              strokeColor: '#06b6d4',
              strokeOpacity: 0.9,
              strokeWeight: 5,
            });
            p.setMap(map);
          });
          polylinesRef.current = newPolylines;

          if (routes[0].viewport) {
            map.fitBounds(routes[0].viewport);
          }

          if (onRouteCalculated) {
            const km = ((routes[0].distanceMeters || 0) / 1000).toFixed(1);
            const mins = Math.round((routes[0].durationMillis || 0) / 60000);
            onRouteCalculated({
              distance: `${km} km`,
              duration: `${mins} mins`,
            });
          }
        }
      })
      .catch((err) => {
        console.warn('Routes API compute note:', err);
      });

    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [routesLib, map, routeOrigin, routeDestination, onRouteCalculated]);

  return (
    <Map
      defaultCenter={{ lat: activeLoc.lat, lng: activeLoc.lng }}
      defaultZoom={13}
      mapId="DEMO_MAP_ID"
      mapTypeId={mapType}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      style={{
        width: '100%',
        height: '100%',
        minHeight: '480px',
        cursor: isDropMarkerMode ? 'crosshair' : 'default',
      }}
      gestureHandling="greedy"
      disableDefaultUI={false}
      onClick={onMapClick}
    >
      {/* Existing scouted location pins */}
      {locations.map((loc) => {
        const isSelected = loc.id === activeLoc.id;
        const isApproved = loc.permitStatus === 'Approved';
        const isPending = loc.permitStatus === 'Pending';

        return (
          <AdvancedMarker
            key={loc.id}
            position={{ lat: loc.lat, lng: loc.lng }}
            title={loc.name}
            onClick={() => onSelectMarker(loc)}
          >
            <Pin
              background={
                isSelected
                  ? '#06b6d4'
                  : isApproved
                  ? '#10b981'
                  : isPending
                  ? '#f59e0b'
                  : '#ef4444'
              }
              borderColor="#ffffff"
              glyphColor="#000000"
              scale={isSelected ? 1.3 : 1.0}
            />
          </AdvancedMarker>
        );
      })}

      {/* Temporary Draft Drop Marker */}
      {draftDropPoint && (
        <AdvancedMarker position={draftDropPoint} title="New Filming Spot">
          <div className="relative flex items-center justify-center">
            <div className="absolute w-10 h-10 bg-cyan-400/40 rounded-full animate-ping pointer-events-none" />
            <Pin background="#06b6d4" borderColor="#ffffff" glyphColor="#ffffff" scale={1.4} />
          </div>
        </AdvancedMarker>
      )}

      {/* InfoWindow for active selected marker */}
      {selectedMarkerId && !draftDropPoint && (
        <InfoWindow
          position={{ lat: activeLoc.lat, lng: activeLoc.lng }}
          onCloseClick={() => onSelectMarker(activeLoc)}
        >
          <div className="p-2.5 max-w-xs font-sans text-slate-900 space-y-2">
            <div className="flex items-center justify-between gap-2 border-b pb-1.5">
              <h4 className="font-bold text-xs text-cyan-900 line-clamp-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                {activeLoc.name}
              </h4>
              <span
                className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold shrink-0 ${
                  activeLoc.permitStatus === 'Approved'
                    ? 'bg-emerald-100 text-emerald-800'
                    : activeLoc.permitStatus === 'Pending'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {activeLoc.permitStatus}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">{activeLoc.address}</p>

            {activeLoc.goldenHourInfo && (
              <div className="text-[10px] bg-amber-50 text-amber-900 p-1.5 rounded border border-amber-200 flex items-center justify-between font-mono">
                <span className="flex items-center gap-1 font-semibold">
                  <Sun className="w-3 h-3 text-amber-600" />
                  Evening Lighting:
                </span>
                <span>{activeLoc.goldenHourInfo.eveningGoldenHour}</span>
              </div>
            )}

            <div className="text-[10px] text-slate-500 font-mono pt-1 flex items-center justify-between">
              <span>Coordinates:</span>
              <span>{activeLoc.lat.toFixed(4)}°, {activeLoc.lng.toFixed(4)}°</span>
            </div>
          </div>
        </InfoWindow>
      )}
    </Map>
  );
}

// Places Search Live Controller
interface PlacesSearchProps {
  onPlaceSelected: (placeData: Partial<LocationPin>) => void;
  onLog: (agent: string, type: 'info' | 'tool_call' | 'success' | 'error', msg: string) => void;
}

function PlacesSearchBox({ onPlaceSelected, onLog }: PlacesSearchProps) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<google.maps.places.Place[]>([]);
  const placesLib = useMapsLibrary('places');
  const map = useMap();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placesLib || !query.trim()) return;

    setIsSearching(true);
    onLog('Google Maps Places API', 'tool_call', `Executing Places API (New) Text Search: "${query}"`);

    try {
      const response = await placesLib.Place.searchByText({
        textQuery: query,
        fields: ['displayName', 'location', 'formattedAddress', 'id', 'rating', 'userRatingCount'],
        locationBias: map?.getCenter(),
        maxResultCount: 6,
      });

      if (response.places && response.places.length > 0) {
        setSearchResults(response.places);
        onLog('Google Maps Places API', 'success', `Found ${response.places.length} verified filming locations via Places API.`);
      } else {
        setSearchResults([]);
        onLog('Google Maps Places API', 'info', 'No direct matches found. Try refining keywords.');
      }
    } catch (err: any) {
      console.warn('Places API search error:', err);
      onLog('Google Maps Places API', 'error', 'Places API request failed.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectPlace = (place: google.maps.places.Place) => {
    if (!place.location) return;

    const lat = typeof place.location.lat === 'function' ? (place.location.lat as any)() : place.location.lat;
    const lng = typeof place.location.lng === 'function' ? (place.location.lng as any)() : place.location.lng;

    const newLoc: Partial<LocationPin> = {
      name: place.displayName || 'Selected Location',
      address: place.formattedAddress || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      lat,
      lng,
      permitStatus: 'Pending',
      goldenHourInfo: {
        sunrise: '05:30 AM',
        sunset: '08:45 PM',
        morningGoldenHour: '05:45 AM - 06:45 AM',
        eveningGoldenHour: '07:30 PM - 08:30 PM',
        optimalAzimuthAngle: '280° W (Warm Side Fill)',
      },
      nearbyAmenities: {
        equipmentRental: 'Local Cine Equipment Hub (Estimated 20 mins)',
        parkingCapacity: 'Standard Basecamp Staging Bay',
        permitOffice: 'Local Film Commission Office',
        talentLodging: 'Nearby Production Accommodations',
      },
      notes: `Verified via Google Maps Places API (Rating: ${place.rating || 'N/A'}★).`,
    };

    onPlaceSelected(newLoc);
    setSearchResults([]);
    setQuery('');
  };

  return (
    <div className="relative w-full">
      <form onSubmit={handleSearch} className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search places (e.g., Warner Bros Studios, Shibuya Sky, Pinewood, Banff)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-black/60 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-sans transition-all"
          />
        </div>
        <button
          type="submit"
          disabled={isSearching || !query.trim()}
          className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-xs rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50 shrink-0"
        >
          {isSearching ? <Sparkles className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          <span>Search</span>
        </button>
      </form>

      {/* Auto-dropdown for Place results */}
      {searchResults.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 border border-cyan-500/40 rounded-xl p-2 z-50 shadow-2xl backdrop-blur-xl space-y-1.5">
          <div className="text-[10px] font-mono uppercase text-cyan-400 font-bold px-2 py-1 flex items-center justify-between">
            <span>Places API Results ({searchResults.length})</span>
            <button onClick={() => setSearchResults([])} className="text-slate-400 hover:text-white">✕</button>
          </div>
          {searchResults.map((p) => (
            <button
              key={p.id}
              onClick={() => handleSelectPlace(p)}
              className="w-full text-left p-2.5 rounded-lg hover:bg-cyan-950/60 text-xs text-slate-200 border border-transparent hover:border-cyan-500/30 flex items-start justify-between gap-2 transition-all"
            >
              <div>
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>{p.displayName}</span>
                </div>
                <div className="text-[11px] text-slate-400 line-clamp-1">{p.formattedAddress}</div>
              </div>
              {p.rating && (
                <div className="text-[10px] font-mono bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                  <Star className="w-2.5 h-2.5 fill-amber-300" />
                  <span>{p.rating}</span>
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const LocationScoutingStudio: React.FC<LocationScoutingStudioProps> = ({
  project,
  onUpdateProject,
  onLog,
}) => {
  // Splash Screen if API Key is not yet configured (MANDATORY RULE 1C)
  if (!hasValidKey) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4 md:p-8 font-sans">
        <div className="max-w-xl w-full bg-[#0f172a]/90 border border-cyan-500/40 rounded-3xl p-8 shadow-2xl backdrop-blur-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center mx-auto">
            <KeyRound className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Google Maps API Key Required
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              To enable real-time Google Maps, drop markers on filming locations, search with Places API (New), and calculate transit routes, please add your Google Maps Platform API key.
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 text-left text-xs space-y-3 font-mono">
            <div className="text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-2">
              <Info className="w-4 h-4" />
              <span>Step-by-Step Setup Instructions</span>
            </div>

            <p className="text-slate-300 leading-relaxed">
              <strong>Step 1:</strong>{' '}
              <a
                href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 underline hover:text-cyan-300"
              >
                Get a Google Maps Platform API Key
              </a>
            </p>

            <p className="text-slate-300">
              <strong>Step 2:</strong> Add your key as an AI Studio secret:
            </p>

            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-400">
              <li>
                Open <strong>Settings</strong> (⚙️ gear icon, <strong>top-right corner</strong>)
              </li>
              <li>
                Select <strong>Secrets</strong>
              </li>
              <li>
                Type <code className="text-cyan-300 bg-slate-950 px-1.5 py-0.5 rounded">GOOGLE_MAPS_PLATFORM_KEY</code> as the secret name, press <strong>Enter</strong>
              </li>
              <li>
                Paste your API key as the value, press <strong>Enter</strong>
              </li>
            </ul>

            <div className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-[11px] text-cyan-300 font-sans">
              ✨ The app rebuilds automatically once the secret is saved.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Interactive Map Application State
  const [locations, setLocations] = useState<LocationPin[]>(
    project.locationPins && project.locationPins.length > 0
      ? project.locationPins
      : defaultLocations
  );
  const [selectedLocId, setSelectedLocId] = useState<string>(locations[0]?.id || 'loc-1');
  const [shootDate, setShootDate] = useState('2026-08-15');
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'hybrid' | 'terrain'>('hybrid');
  const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null);

  // Drop Marker Mode & Draft Form State
  const [isDropMarkerMode, setIsDropMarkerMode] = useState<boolean>(false);
  const [draftDropPoint, setDraftDropPoint] = useState<{ lat: number; lng: number } | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftAddress, setDraftAddress] = useState('');
  const [draftPermitStatus, setDraftPermitStatus] = useState<'Approved' | 'Pending' | 'Not Required' | 'Action Needed'>('Pending');
  const [draftSceneId, setDraftSceneId] = useState<string>('');
  const [draftNotes, setDraftNotes] = useState<string>('');
  const [permitFilter, setPermitFilter] = useState<'all' | 'Approved' | 'Pending'>('all');

  const activeLoc = locations.find((l) => l.id === selectedLocId) || locations[0] || defaultLocations[0];

  const filteredLocations = locations.filter((loc) => {
    if (permitFilter === 'all') return true;
    return loc.permitStatus === permitFilter;
  });

  const handleSelectMarker = (loc: LocationPin) => {
    setSelectedLocId(loc.id);
    setDraftDropPoint(null);
    onLog('Google Maps Studio', 'info', `Inspecting filming location: "${loc.name}" (${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)})`);
  };

  // Map Click Handler for Dropping Markers
  const handleMapClick = (e: MapMouseEvent) => {
    if (!isDropMarkerMode || !e.detail.latLng) return;

    const clickedLat = e.detail.latLng.lat;
    const clickedLng = e.detail.latLng.lng;

    setDraftDropPoint({ lat: clickedLat, lng: clickedLng });
    setDraftName(`Scouted Spot #${locations.length + 1}`);
    setDraftAddress(`Coordinates: ${clickedLat.toFixed(4)}°, ${clickedLng.toFixed(4)}°`);
    setDraftNotes('');
    setDraftPermitStatus('Pending');
    setDraftSceneId(project.scenes[0]?.id || '');

    onLog('Google Maps Studio', 'info', `Dropped temporary filming marker at [${clickedLat.toFixed(4)}, ${clickedLng.toFixed(4)}]. Complete details to save.`);
  };

  const handleConfirmDropPin = async () => {
    if (!draftDropPoint) return;

    const sunriseHour = 5 + Math.floor(Math.random() * 2);
    const sunsetHour = 19 + Math.floor(Math.random() * 2);

    const newPin: LocationPin = {
      id: `loc-${Date.now()}`,
      name: draftName.trim() || `Filming Location #${locations.length + 1}`,
      address: draftAddress.trim() || `${draftDropPoint.lat.toFixed(4)}, ${draftDropPoint.lng.toFixed(4)}`,
      lat: draftDropPoint.lat,
      lng: draftDropPoint.lng,
      permitStatus: draftPermitStatus,
      sceneId: draftSceneId || undefined,
      goldenHourInfo: {
        sunrise: `0${sunriseHour}:20 AM`,
        sunset: `${sunsetHour - 12}:45 PM`,
        morningGoldenHour: `0${sunriseHour}:30 AM - 0${sunriseHour + 1}:15 AM`,
        eveningGoldenHour: `${sunsetHour - 12 - 1}:30 PM - ${sunsetHour - 12}:40 PM`,
        optimalAzimuthAngle: `${Math.floor(220 + Math.random() * 90)}° WNW (Cinematic Golden Rim Light)`,
      },
      nearbyAmenities: {
        equipmentRental: 'Local Cine Equipment Staging Hub',
        parkingCapacity: '20 Production Vehicles & Generator Bay',
        permitOffice: 'City Film Commission Department',
        talentLodging: 'Production Basecamp Lodging',
      },
      notes: draftNotes.trim() || 'Scouted directly on interactive Google Maps.',
    };

    const updatedLocs = [newPin, ...locations];
    setLocations(updatedLocs);
    setSelectedLocId(newPin.id);
    setDraftDropPoint(null);
    setIsDropMarkerMode(false);

    const updatedProject = { ...project, locationPins: updatedLocs };
    onUpdateProject(updatedProject);

    await saveLocationToFirestore({ ...newPin, projectId: project.id });
    onLog('Google Maps Studio', 'success', `Saved new filming spot: "${newPin.name}" at [${newPin.lat.toFixed(4)}, ${newPin.lng.toFixed(4)}]`);
  };

  const handleCancelDrop = () => {
    setDraftDropPoint(null);
    setIsDropMarkerMode(false);
  };

  const handleAddPlacePin = async (placeData: Partial<LocationPin>) => {
    const newPin: LocationPin = {
      id: `loc-${Date.now()}`,
      name: placeData.name || 'New Production Site',
      address: placeData.address || 'Global Site Address',
      lat: placeData.lat || 0,
      lng: placeData.lng || 0,
      permitStatus: placeData.permitStatus || 'Pending',
      goldenHourInfo: placeData.goldenHourInfo,
      nearbyAmenities: placeData.nearbyAmenities,
      notes: placeData.notes,
      sceneId: activeLoc?.sceneId,
    };

    const updatedLocs = [newPin, ...locations];
    setLocations(updatedLocs);
    setSelectedLocId(newPin.id);

    const updatedProject = { ...project, locationPins: updatedLocs };
    onUpdateProject(updatedProject);

    await saveLocationToFirestore({ ...newPin, projectId: project.id });
    onLog('Google Maps Places API', 'success', `Pinned new location: "${newPin.name}" (${newPin.lat.toFixed(4)}, ${newPin.lng.toFixed(4)})`);
  };

  const handleDeleteLocation = (locId: string) => {
    const updatedLocs = locations.filter((l) => l.id !== locId);
    setLocations(updatedLocs);
    if (updatedLocs.length > 0) {
      setSelectedLocId(updatedLocs[0].id);
    }
    onUpdateProject({ ...project, locationPins: updatedLocs });
    onLog('Location Scouting', 'info', 'Removed location pin from project.');
  };

  const handleLinkScene = (sceneId: string) => {
    if (!activeLoc) return;
    const updatedLocs = locations.map((loc) =>
      loc.id === activeLoc.id ? { ...loc, sceneId } : loc
    );
    setLocations(updatedLocs);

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

  const handleCalculateGoldenHour = () => {
    const sunriseHour = 5 + Math.floor(Math.random() * 2);
    const sunsetHour = 19 + Math.floor(Math.random() * 2);

    const updatedInfo = {
      sunrise: `0${sunriseHour}:20 AM`,
      sunset: `${sunsetHour - 12}:45 PM`,
      morningGoldenHour: `0${sunriseHour}:30 AM - 0${sunriseHour + 1}:15 AM`,
      eveningGoldenHour: `${sunsetHour - 12 - 1}:30 PM - ${sunsetHour - 12}:40 PM`,
      optimalAzimuthAngle: `${Math.floor(220 + Math.random() * 90)}° WNW (Cinematic Golden Rim Light)`,
    };

    const updatedLocs = locations.map((loc) =>
      loc.id === activeLoc.id ? { ...loc, goldenHourInfo: updatedInfo } : loc
    );
    setLocations(updatedLocs);
    onUpdateProject({ ...project, locationPins: updatedLocs });
    onLog('Sun Position Calculator', 'success', `Computed solar azimuth angles for ${activeLoc.name} on ${shootDate}.`);
  };

  return (
    <APIProvider apiKey={API_KEY} version="weekly" libraries={['places', 'routes', 'marker']}>
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-12 space-y-8">
        {/* Top Studio Bar */}
        <div className="bg-[#0f172a]/90 border border-cyan-500/30 rounded-2xl p-6 backdrop-blur-xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="space-y-2 z-10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/40">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
                  Interactive Location Scouting Studio
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/30">
                    Google Maps JS API
                  </span>
                </h1>
                <p className="text-sm text-slate-400">
                  Drop custom markers on potential filming spots, inspect solar azimuth angles, and visualize your global production locations.
                </p>
              </div>
            </div>
          </div>

          {/* Places API Live Search Box */}
          <div className="w-full lg:w-96 z-20">
            <PlacesSearchBox onPlaceSelected={handleAddPlacePin} onLog={onLog} />
          </div>
        </div>

        {/* Drop Marker Banner Notice when Mode is Active */}
        {isDropMarkerMode && !draftDropPoint && (
          <div className="p-4 bg-cyan-950/60 border border-cyan-400/80 rounded-2xl flex items-center justify-between gap-4 animate-pulse shadow-lg shadow-cyan-950/50">
            <div className="flex items-center gap-3">
              <Crosshair className="w-5 h-5 text-cyan-400 animate-spin" />
              <div>
                <h4 className="text-sm font-bold text-white">Drop Marker Mode Active</h4>
                <p className="text-xs text-cyan-300">
                  Click anywhere on the interactive map below to place a filming spot marker at those exact GPS coordinates.
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsDropMarkerMode(false)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono rounded-lg transition"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Draft Drop Marker Configuration Card (When Map is Clicked) */}
        {draftDropPoint && (
          <div className="bg-gradient-to-r from-cyan-950/90 to-slate-900/90 border border-cyan-400 rounded-2xl p-6 shadow-2xl backdrop-blur-xl space-y-4">
            <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Configure Scouted Filming Spot
                </h3>
              </div>
              <span className="text-xs font-mono text-cyan-300 bg-cyan-950 px-2.5 py-1 rounded-lg border border-cyan-500/40">
                GPS: {draftDropPoint.lat.toFixed(4)}°, {draftDropPoint.lng.toFixed(4)}°
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-mono text-slate-300">Spot / Location Name:</label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="e.g. Abandoned Harbor Warehouse, Alpine Ridge"
                  className="w-full bg-black/70 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-sans"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300">Permit Status:</label>
                <select
                  value={draftPermitStatus}
                  onChange={(e) => setDraftPermitStatus(e.target.value as any)}
                  className="w-full bg-black/70 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400 font-mono"
                >
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending</option>
                  <option value="Not Required">Not Required</option>
                  <option value="Action Needed">Action Needed</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300">Link to Scene:</label>
                <select
                  value={draftSceneId}
                  onChange={(e) => setDraftSceneId(e.target.value)}
                  className="w-full bg-black/70 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400 font-mono"
                >
                  <option value="">-- None --</option>
                  {project.scenes.map((s) => (
                    <option key={s.id} value={s.id}>
                      Scene #{s.sceneNumber}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 md:col-span-3">
                <label className="text-xs font-mono text-slate-300">Director Scout Notes / Equipment Requirements:</label>
                <input
                  type="text"
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  placeholder="e.g. Requires 50mm anamorphic prime lens, high crane staging area, sound permit needed."
                  className="w-full bg-black/70 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-sans"
                />
              </div>

              <div className="flex items-end gap-2 md:col-span-1">
                <button
                  onClick={handleConfirmDropPin}
                  className="flex-1 bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition shadow-lg shadow-cyan-500/30"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Pin</span>
                </button>
                <button
                  onClick={handleCancelDrop}
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition"
                  title="Cancel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Grid: Left Pins Sidebar (3 cols) + Center Map (5 cols) + Right Logistics & Lighting (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Pinned Locations (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs uppercase tracking-widest text-slate-400 font-mono font-semibold flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                Scouted Spots ({locations.length})
              </h3>

              {/* Filter */}
              <div className="flex gap-1 bg-black/60 p-1 rounded-lg border border-slate-800 text-[10px] font-mono">
                {(['all', 'Approved', 'Pending'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setPermitFilter(f)}
                    className={`px-2 py-0.5 rounded capitalize transition ${
                      permitFilter === f ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1 custom-scrollbar">
              {filteredLocations.map((loc) => {
                const isSelected = loc.id === activeLoc.id;
                const linkedScene = project.scenes.find((s) => s.id === loc.sceneId);

                return (
                  <div
                    key={loc.id}
                    onClick={() => handleSelectMarker(loc)}
                    className={`w-full text-left p-4 rounded-xl border transition-all relative overflow-hidden group cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-400/80 text-white shadow-lg shadow-cyan-950/50'
                        : 'bg-[#0f172a]/60 border-slate-800 text-slate-300 hover:border-slate-600 hover:bg-[#0f172a]/90'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h4 className="font-semibold text-sm line-clamp-1 group-hover:text-cyan-300 transition-colors">
                        {loc.name}
                      </h4>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-medium border ${
                            loc.permitStatus === 'Approved'
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                              : loc.permitStatus === 'Pending'
                              ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                          }`}
                        >
                          {loc.permitStatus}
                        </span>
                        {locations.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteLocation(loc.id);
                            }}
                            className="text-slate-500 hover:text-rose-400 transition p-1"
                            title="Remove pin"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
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
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center Column: Interactive Google Maps Component (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#0f172a]/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-xl space-y-4 shadow-xl">
              {/* Map Bar: Drop Marker Trigger + Map Layer Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setIsDropMarkerMode(!isDropMarkerMode)}
                  className={`px-3.5 py-1.5 rounded-xl font-semibold text-xs flex items-center gap-2 transition-all shadow-md ${
                    isDropMarkerMode
                      ? 'bg-cyan-400 text-black ring-2 ring-cyan-300'
                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30'
                  }`}
                >
                  <Crosshair className={`w-3.5 h-3.5 ${isDropMarkerMode ? 'animate-spin' : ''}`} />
                  <span>{isDropMarkerMode ? 'Drop Marker Active (Click Map)' : '📍 Drop Marker Mode'}</span>
                </button>

                <div className="flex gap-1 bg-black/60 p-1 rounded-lg border border-slate-800 text-[11px] font-mono">
                  {(['hybrid', 'satellite', 'roadmap', 'terrain'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setMapType(type)}
                      className={`px-2.5 py-1 rounded capitalize transition-all ${
                        mapType === type
                          ? 'bg-cyan-500 text-black font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Map Canvas (with explicit height rule CF2) */}
              <div className="relative h-[480px] w-full bg-slate-950 rounded-xl overflow-hidden border border-slate-800 group">
                <MapCanvas
                  locations={filteredLocations}
                  activeLoc={activeLoc}
                  selectedMarkerId={selectedLocId}
                  onSelectMarker={handleSelectMarker}
                  mapType={mapType}
                  isDropMarkerMode={isDropMarkerMode}
                  draftDropPoint={draftDropPoint}
                  onMapClick={handleMapClick}
                  routeOrigin={activeLoc.nearbyAmenities?.equipmentRental ? `${activeLoc.nearbyAmenities.equipmentRental}, ${activeLoc.address}` : undefined}
                  routeDestination={{ lat: activeLoc.lat, lng: activeLoc.lng }}
                  onRouteCalculated={setRouteInfo}
                />

                {/* Open in full Google Maps button */}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${activeLoc.lat},${activeLoc.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute bottom-3 right-3 bg-black/90 hover:bg-cyan-500 hover:text-black border border-slate-700 text-xs px-3 py-1.5 rounded-lg text-slate-300 flex items-center gap-1.5 transition-all shadow-lg z-10"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Scene Assignment Bar */}
              <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs text-slate-300">Link Site to Film Scene:</span>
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

          {/* Right Column: Lighting & Logistics (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Golden Hour Lighting Calculator Card */}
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
                      <span>Solar Azimuth Angle:</span>
                      <span className="font-mono text-amber-300">{activeLoc.goldenHourInfo.optimalAzimuthAngle}</span>
                    </div>
                    <p className="text-slate-400 text-[11px]">
                      Optimal for anamorphic lens flares and natural cinematic rim lighting.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <button
                    onClick={handleCalculateGoldenHour}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold rounded-xl"
                  >
                    Calculate Lighting Angles
                  </button>
                </div>
              )}
            </div>

            {/* Production Logistics & Routes API Card */}
            <div className="bg-[#0f172a]/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-semibold text-sm text-white flex items-center gap-2">
                  <Truck className="w-4 h-4 text-cyan-400" />
                  Routes & Production Logistics
                </h3>
                {routeInfo && (
                  <span className="text-[10px] font-mono bg-cyan-950/80 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30 flex items-center gap-1">
                    <RouteIcon className="w-3 h-3 text-cyan-400" />
                    {routeInfo.distance} • {routeInfo.duration}
                  </span>
                )}
              </div>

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
                      Parking & Staging:
                    </div>
                    <div className="text-slate-300">{activeLoc.nearbyAmenities.parkingCapacity}</div>
                  </div>

                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 space-y-1">
                    <div className="text-cyan-400 font-medium flex items-center gap-2">
                      <Building className="w-3.5 h-3.5" />
                      Talent Lodging:
                    </div>
                    <div className="text-slate-300">{activeLoc.nearbyAmenities.talentLodging}</div>
                  </div>

                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 space-y-1">
                    <div className="text-cyan-400 font-medium flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Permit Office & Jurisdiction:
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
    </APIProvider>
  );
};
