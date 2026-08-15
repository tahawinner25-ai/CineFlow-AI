import React from 'react';
import { Film, Cpu, ShieldCheck, Trophy, Image, Music, Video, Search, MapPin, HardDrive, MessageSquare, Palette, Mic } from 'lucide-react';
import { AgentRole } from '../types';

interface RoleSelectorProps {
  activeRole: AgentRole;
  onSelectRole: (role: AgentRole) => void;
}

export const RoleSelector: React.FC<RoleSelectorProps> = ({ activeRole, onSelectRole }) => {
  const roles: { id: AgentRole; label: string; sublabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
    {
      id: 'idea_chatbot',
      label: 'Universal AI Chat',
      sublabel: 'Any Question • Live Search',
      icon: MessageSquare,
    },
    {
      id: 'live_voice',
      label: 'Live Voice Studio',
      sublabel: 'Gemini 3.1 Flash Live (Live API)',
      icon: Mic,
    },
    {
      id: 'director',
      label: 'Storyboard Studio',
      sublabel: 'Shot List & Scene Visuals',
      icon: Palette,
    },
    {
      id: 'image_lab',
      label: 'Image & Vision Lab',
      sublabel: 'Aspect Ratios, FX & Analysis',
      icon: Image,
    },
    {
      id: 'music_lab',
      label: 'Music & Audio Lab',
      sublabel: 'Lyria 3 Soundtracks & Voice',
      icon: Music,
    },
    {
      id: 'video_lab',
      label: 'Video & Motion Lab',
      sublabel: 'Veo 3.1 & Keyframe Extract',
      icon: Video,
    },
    {
      id: 'location_scouting',
      label: 'Location Scouting',
      sublabel: 'Google Maps & Golden Hour',
      icon: MapPin,
    },
    {
      id: 'workspace_assets',
      label: 'Workspace Assets',
      sublabel: 'Google Drive & Docs Manager',
      icon: HardDrive,
    },
    {
      id: 'producer',
      label: 'Producer Control',
      sublabel: 'Partner MCP Control Room',
      icon: Cpu,
    },
  ];

  return (
    <nav id="role-selector-nav" className="bg-[#0B0F17]/95 border-b border-slate-800/80 px-4 py-2.5 backdrop-blur-xl sticky top-[71px] z-30">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2.5">
          {roles.map((r) => {
            const Icon = r.icon;
            const isActive = activeRole === r.id;
            return (
              <button
                key={r.id}
                id={`role-btn-${r.id}`}
                onClick={() => onSelectRole(r.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-left transition-all shrink-0 ${
                  isActive
                    ? 'bg-cyan-950/40 border-cyan-400 text-white shadow-lg shadow-cyan-950/50'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg ${
                    isActive ? 'bg-gradient-to-br from-cyan-400 to-blue-500 text-black font-bold shadow-sm' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className={`text-xs font-bold uppercase tracking-wider ${isActive ? 'text-cyan-300' : 'text-slate-200'}`}>
                    {r.label}
                  </div>
                  <div className="text-[9px] text-slate-500 uppercase tracking-wider font-mono hidden xl:block">
                    {r.sublabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

