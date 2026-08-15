import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { Header } from './components/Header';
import { RoleSelector } from './components/RoleSelector';
import { DirectorStudio } from './components/DirectorStudio';
import { ImageStudio } from './components/ImageStudio';
import { MusicStudio } from './components/MusicStudio';
import { VideoStudio } from './components/VideoStudio';
import { IdeaChatbot } from './components/IdeaChatbot';
import { LiveVoiceStudio } from './components/LiveVoiceStudio';
import { LocationScoutingStudio } from './components/LocationScoutingStudio';
import { WorkspaceAssetsStudio } from './components/WorkspaceAssetsStudio';
import { ProducerControlRoom } from './components/ProducerControlRoom';
import { StudioHeadGovernance } from './components/StudioHeadGovernance';
import { SubmissionHub } from './components/SubmissionHub';
import { AgentLiveConsole } from './components/AgentLiveConsole';
import { NewProjectModal } from './components/NewProjectModal';

import { sampleProjects } from './data/sampleProjects';
import { ProductionProject, AgentRole, AgentLogEntry } from './types';
import { subscribeToAuthChanges, signInWithGoogle, signOutUser } from './lib/firebase';

export default function App() {
  const [projects, setProjects] = useState<ProductionProject[]>(sampleProjects);
  const [currentProjectId, setCurrentProjectId] = useState<string>(sampleProjects[0].id);
  const [activeRole, setActiveRole] = useState<AgentRole>('idea_chatbot');
  const [user, setUser] = useState<User | null>(null);

  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);

  const [logs, setLogs] = useState<AgentLogEntry[]>([
    {
      id: 'log-0',
      timestamp: new Date().toLocaleTimeString(),
      agentName: 'CineFlow AI Engine',
      type: 'info',
      message: 'CineFlow AI Production Studio initialized. Standing by for scene visualization.',
    },
    {
      id: 'log-1',
      timestamp: new Date().toLocaleTimeString(),
      agentName: 'Google Workspace & Firestore',
      type: 'mcp_response',
      message: 'Google Drive & Google Docs OAuth2 connectors active. Real-time Firestore sync connected.',
    },
    {
      id: 'log-2',
      timestamp: new Date().toLocaleTimeString(),
      agentName: 'Google Maps Scouting',
      type: 'info',
      message: 'Location scouting & solar azimuth calculation engine ready.',
    },
  ]);

  // Subscribe to Firebase Auth State
  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((u) => {
      setUser(u);
      if (u) {
        handleLog('Firebase Auth', 'success', `Authenticated as ${u.displayName || u.email}`);
      }
    });
    return () => unsubscribe();
  }, []);

  const currentProject = projects.find((p) => p.id === currentProjectId) || projects[0];

  const handleLog = (
    agentName: string,
    type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success',
    message: string,
    payload?: any
  ) => {
    const newLog: AgentLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString(),
      agentName,
      type,
      message,
      payload,
    };
    setLogs((prev) => [newLog, ...prev.slice(0, 49)]); // Keep last 50 logs
  };

  const handleUpdateProject = (updated: ProductionProject) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleCreateProject = (newProj: ProductionProject) => {
    setProjects((prev) => [newProj, ...prev]);
    setCurrentProjectId(newProj.id);
    handleLog('Director Agent', 'info', `New film production created: "${newProj.title}"`);
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err: any) {
      handleLog('Firebase Auth', 'error', 'Google Sign-In cancelled or failed');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    handleLog('Firebase Auth', 'info', 'Signed out from CineFlow AI Studio');
  };

  const handleQuickExportDocs = () => {
    setActiveRole('workspace_assets');
    handleLog('Google Workspace Agent', 'info', 'Navigated to Workspace Assets for Google Docs screenplay export.');
  };

  const handleQuickExportDrive = () => {
    setActiveRole('workspace_assets');
    handleLog('Google Workspace Agent', 'info', 'Navigated to Workspace Assets for Google Drive cloud sync.');
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col font-sans selection:bg-cyan-400 selection:text-black relative overflow-x-hidden">
      {/* Background Cinematic Glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Studio Header */}
        <Header
          currentProject={currentProject}
          projects={projects}
          user={user}
          onSelectProject={(p) => setCurrentProjectId(p.id)}
          onNewProjectClick={() => setIsNewProjectModalOpen(true)}
          onOpenDevpostHub={() => setActiveRole('hackathon_hub')}
          onToggleConsole={() => setIsConsoleOpen(!isConsoleOpen)}
          isConsoleOpen={isConsoleOpen}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onExportToDocs={handleQuickExportDocs}
          onExportToDrive={handleQuickExportDrive}
        />

        {/* Navigation Drawer Tabs */}
        <RoleSelector activeRole={activeRole} onSelectRole={setActiveRole} />

        {/* Main View Area */}
        <main className="flex-1 pb-24">
          {activeRole === 'idea_chatbot' && (
            <IdeaChatbot user={user} onLog={handleLog} />
          )}

          {activeRole === 'live_voice' && (
            <LiveVoiceStudio user={user} onLog={handleLog} />
          )}

          {activeRole === 'director' && (
            <DirectorStudio
              project={currentProject}
              onUpdateProject={handleUpdateProject}
              onLog={handleLog}
            />
          )}

          {activeRole === 'video_lab' && (
            <VideoStudio user={user} onLog={handleLog} />
          )}

          {activeRole === 'location_scouting' && (
            <LocationScoutingStudio
              project={currentProject}
              onUpdateProject={handleUpdateProject}
              onLog={handleLog}
            />
          )}

          {activeRole === 'workspace_assets' && (
            <WorkspaceAssetsStudio
              project={currentProject}
              onUpdateProject={handleUpdateProject}
              onLog={handleLog}
            />
          )}

          {activeRole === 'image_lab' && (
            <ImageStudio user={user} onLog={handleLog} />
          )}

          {activeRole === 'music_lab' && (
            <MusicStudio user={user} onLog={handleLog} />
          )}

          {activeRole === 'producer' && (
            <ProducerControlRoom
              project={currentProject}
              onUpdateProject={handleUpdateProject}
              onLog={handleLog}
            />
          )}

          {activeRole === 'studio_head' && (
            <StudioHeadGovernance
              project={currentProject}
              onUpdateProject={handleUpdateProject}
              onLog={handleLog}
            />
          )}

          {activeRole === 'hackathon_hub' && (
            <SubmissionHub project={currentProject} onLog={handleLog} />
          )}
        </main>

        {/* Studio Immersive Footer */}
        <footer className="h-16 border-t border-slate-800/80 bg-[#0B0F17]/90 backdrop-blur-md flex items-center px-6 md:px-10 justify-between text-[10px] uppercase tracking-[0.2em] text-slate-400 font-mono mt-auto">
          <div className="flex gap-8">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              CineFlow AI Engine
            </span>
            <span className="hidden sm:inline text-slate-400">Google Cloud + Gemini Enterprise</span>
          </div>
          <div className="flex gap-4 items-center">
            <span className="text-amber-400 font-bold">Google Maps & Workspace Integrated</span>
            <span className="text-slate-400">&copy; 2026 CineFlow AI Studio</span>
          </div>
        </footer>

        {/* Live Agent Console Drawer */}
        <AgentLiveConsole
          logs={logs}
          isOpen={isConsoleOpen}
          onClose={() => setIsConsoleOpen(false)}
          onClearLogs={() => setLogs([])}
        />

        {/* Modal for Creating New Film */}
        <NewProjectModal
          isOpen={isNewProjectModalOpen}
          onClose={() => setIsNewProjectModalOpen(false)}
          onCreateProject={handleCreateProject}
        />
      </div>
    </div>
  );
}

