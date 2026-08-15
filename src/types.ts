export type AgentRole =
  | 'idea_chatbot'
  | 'live_voice'
  | 'director'
  | 'video_lab'
  | 'location_scouting'
  | 'workspace_assets'
  | 'image_lab'
  | 'music_lab'
  | 'producer'
  | 'studio_head'
  | 'hackathon_hub';

export type PartnerTrack = 'ibm';

export interface LocationPin {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  sceneId?: string;
  permitStatus: 'Approved' | 'Pending' | 'Not Required' | 'Action Needed';
  goldenHourInfo?: {
    sunrise: string;
    sunset: string;
    morningGoldenHour: string;
    eveningGoldenHour: string;
    optimalAzimuthAngle: string;
  };
  nearbyAmenities?: {
    equipmentRental: string;
    parkingCapacity: string;
    permitOffice: string;
    talentLodging: string;
  };
  streetViewAvailable?: boolean;
  notes?: string;
}

export interface ShotMetadata {
  shotType: 'Wide Shot' | 'Close-Up' | 'Drone Aerial' | 'Dutch Angle' | 'Medium Shot' | 'Over-the-Shoulder' | 'POV';
  lightingStyle: 'Golden Hour' | 'Cyberpunk Neon' | 'Natural Soft' | 'Dramatic Film Noir' | 'Studio High Key';
  focalLength: '24mm' | '35mm' | '50mm' | '85mm Anamorphic' | '200mm Telephoto';
  characterTags?: string[];
  cameraMotion?: 'Static' | 'Pan Left-Right' | 'Crane Zoom' | 'Handheld Tracking' | 'Drone Flythrough';
}

export interface IBMDialogueAnalysis {
  overallSentiment: string;
  overallScore: number;
  intensityPct: number;
  modelUsed: string;
  lineAnalysis: {
    character: string;
    line: string;
    emotion: string;
    score: number;
    deliveryNote: string;
  }[];
  directorialRecommendation: string;
}

export interface Scene {
  id: string;
  sceneNumber: number;
  location: string;
  timeOfDay: string;
  description: string;
  dialogue: { character: string; line: string; voice?: string }[];
  visualPrompt: string;
  aspectRatio: '16:9' | '1:1' | '9:16' | '4:3' | '21:9';
  resolution: '1K' | '2K' | '4K';
  shotMetadata?: ShotMetadata;
  locationPinId?: string;
  generatedImageUrl?: string;
  generatedAudioUrl?: string; // TTS character read
  generatedMusicUrl?: string; // Lyria track
  generatedVideoOp?: string;  // Veo operation name
  generatedVideoUrl?: string;
  watsonxAnalysis?: IBMDialogueAnalysis;
  status: 'draft' | 'rendered' | 'generating';
}

export interface PartnerMCPStatus {
  id: PartnerTrack;
  name: string;
  vendor: string;
  status: 'connected' | 'syncing' | 'error' | 'idle';
  latencyMs: number;
  lastSync: string;
  details: string;
}

export interface IBMAuditReport {
  score: number; // 0-100
  iamCompliant: boolean;
  dataPrivacyVerified: boolean;
  redactedPiiCount: number;
  governanceLogs: string[];
}

export interface ProductionProject {
  id: string;
  title: string;
  genre: string;
  logline: string;
  targetAudience: string;
  estimatedBudget: string;
  partnerTrack: PartnerTrack;
  status: 'concept' | 'in_production' | 'governance_audit' | 'greenlit';
  directorNotes: string;
  scenes: Scene[];
  locationPins?: LocationPin[];
  googleDocsUrl?: string;
  googleDriveFolderUrl?: string;
  lastSyncedToCloud?: string;
  ibmAudit: IBMAuditReport;
  devpostDossier?: {
    projectTitle: string;
    partnerTrack: PartnerTrack;
    summary: string;
    architectureDescription: string;
    trailerScript: string;
    openSourceLicenseDetected: boolean;
  };
}

export interface AgentLogEntry {
  id: string;
  timestamp: string;
  agentName: string; // e.g. "Director Agent (Gemini 3.6)", "Google Maps Scouting Agent", etc.
  type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success';
  message: string;
  payload?: any;
}

