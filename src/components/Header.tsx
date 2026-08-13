import React, { useState } from 'react';
import {
  Film,
  Sparkles,
  Server,
  Trophy,
  Terminal,
  Plus,
  ShieldCheck,
  Activity,
  Database,
  Cpu,
  Search,
  LogIn,
  LogOut,
  User as UserIcon,
  CloudCheck,
  FileText,
  Folder,
  Download,
  Share2,
  CheckCircle2
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ProductionProject, PartnerTrack } from '../types';

interface HeaderProps {
  currentProject: ProductionProject;
  projects: ProductionProject[];
  user: User | null;
  onSelectProject: (project: ProductionProject) => void;
  onNewProjectClick: () => void;
  onOpenDevpostHub: () => void;
  onToggleConsole: () => void;
  isConsoleOpen: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onExportToDocs?: () => void;
  onExportToDrive?: () => void;
}

export const partnerBadges: Record<PartnerTrack, { name: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  ibm: { name: 'IBM WatsonX', color: 'border-blue-500/50 text-blue-400 bg-blue-500/10', icon: ShieldCheck },
  grafana: { name: 'Grafana Telemetry', color: 'border-amber-500/50 text-amber-400 bg-amber-500/10', icon: Activity },
  parallel: { name: 'Parallel Intel', color: 'border-purple-500/50 text-purple-400 bg-purple-500/10', icon: Search },
  clickhouse: { name: 'ClickHouse Realtime', color: 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10', icon: Database },
  replit: { name: 'Replit Sandbox', color: 'border-cyan-500/50 text-cyan-400 bg-cyan-500/10', icon: Cpu },
};

export const Header: React.FC<HeaderProps> = ({
  currentProject,
  projects,
  user,
  onSelectProject,
  onNewProjectClick,
  onOpenDevpostHub,
  onToggleConsole,
  isConsoleOpen,
  onSignIn,
  onSignOut,
  onExportToDocs,
  onExportToDrive,
}) => {
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const activeBadge = partnerBadges[currentProject.partnerTrack] || partnerBadges.ibm;
  const BadgeIcon = activeBadge.icon;

  return (
    <header id="studio-header" className="sticky top-0 z-40 bg-[#0B0F17]/90 backdrop-blur-xl border-b border-slate-800 px-4 md:px-8 py-3.5 shadow-2xl">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand & Tagline */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-cyan-500 via-blue-600 to-amber-400 rounded-xl flex items-center justify-center font-black text-xl text-black shadow-lg shadow-cyan-500/20 border border-cyan-400/30">
              <Film className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-white font-sans bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-cyan-300">
                  CineFlow AI
                </span>
                <span className="text-[10px] font-mono font-semibold tracking-widest uppercase px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  STUDIO
                </span>
              </div>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider hidden sm:block font-mono">
                AI Production & Pre-Visualization Platform
              </p>
            </div>
          </div>

          <button
            id="mobile-new-project-btn"
            onClick={onNewProjectClick}
            className="md:hidden p-2 rounded-lg bg-slate-900 border border-slate-700 text-white hover:border-cyan-400"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Project Selector + Firebase Cloud Sync Indicator */}
        <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-xl p-1.5 px-3">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Project:</span>
            <select
              id="project-selector"
              value={currentProject.id}
              onChange={(e) => {
                const found = projects.find((p) => p.id === e.target.value);
                if (found) onSelectProject(found);
              }}
              className="bg-transparent text-xs font-bold uppercase tracking-wider text-cyan-300 outline-none cursor-pointer pr-2 font-mono"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-950 text-white">
                  {p.title} ({p.genre})
                </option>
              ))}
            </select>
          </div>

          <button
            id="new-project-btn"
            onClick={onNewProjectClick}
            className="hidden md:flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            New Film
          </button>

          {/* Firebase Sync Indicator */}
          <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-3 py-2 rounded-xl text-xs font-mono text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="hidden sm:inline">Firestore Synced</span>
          </div>
        </div>

        {/* Right Tools & Google Workspace Quick Export */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          {/* Quick Export Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              className="px-3.5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-xs rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-cyan-500/20"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Quick Export</span>
            </button>

            {isExportMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 text-xs space-y-1">
                <button
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    if (onExportToDocs) onExportToDocs();
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-800 rounded-lg text-slate-200 flex items-center gap-2 transition-colors font-mono"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-400" />
                  <span>Export to Google Docs</span>
                </button>
                <button
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    if (onExportToDrive) onExportToDrive();
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-800 rounded-lg text-slate-200 flex items-center gap-2 transition-colors font-mono"
                >
                  <Folder className="w-3.5 h-3.5 text-amber-400" />
                  <span>Save to Google Drive</span>
                </button>
              </div>
            )}
          </div>

          {/* Firebase Authentication User Profile / Login */}
          {user ? (
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-xl">
              {user.photoURL ? (
                <img src={user.photoURL} alt="User" className="w-6 h-6 rounded-full border border-cyan-400" />
              ) : (
                <UserIcon className="w-4 h-4 text-cyan-400" />
              )}
              <span className="text-xs font-mono font-bold text-slate-200 hidden lg:inline max-w-[100px] truncate">
                {user.displayName || user.email}
              </span>
              <button
                onClick={onSignOut}
                title="Sign Out"
                className="p-1 hover:text-red-400 text-slate-400 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onSignIn}
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-xl bg-amber-400 text-black hover:bg-amber-300 transition-all shadow-md"
            >
              <LogIn className="w-3.5 h-3.5 fill-black" />
              <span>Sign In</span>
            </button>
          )}

          {/* Terminal Console Toggle */}
          <button
            id="toggle-console-btn"
            onClick={onToggleConsole}
            className={`p-2 px-3 rounded-xl border text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-1.5 ${
              isConsoleOpen
                ? 'bg-cyan-400 text-black border-cyan-400 font-semibold'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
            }`}
            title="Toggle Agent Realtime Live Logs"
          >
            <Terminal className="w-4 h-4" />
            <span className="hidden sm:inline font-mono text-[11px]">Logs</span>
          </button>
        </div>
      </div>
    </header>
  );
};
