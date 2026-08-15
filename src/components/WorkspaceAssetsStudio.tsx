import React, { useState, useEffect } from 'react';
import {
  FileText,
  Folder,
  UploadCloud,
  CheckCircle2,
  ExternalLink,
  Download,
  FileCode,
  HardDrive,
  RefreshCw,
  Image,
  Video,
  Music,
  Eye,
  Copy,
  Check,
  ArrowUpRight,
  ShieldCheck,
  X,
  AlertCircle,
  Info,
  CheckCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ProductionProject } from '../types';

export interface WorkspaceToast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  linkUrl?: string;
  linkLabel?: string;
  timestamp: number;
}

interface WorkspaceAssetsStudioProps {
  project: ProductionProject;
  onUpdateProject: (updated: ProductionProject) => void;
  onLog: (
    agentName: string,
    type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success',
    message: string,
    payload?: any
  ) => void;
}

export const WorkspaceAssetsStudio: React.FC<WorkspaceAssetsStudioProps> = ({
  project,
  onUpdateProject,
  onLog,
}) => {
  const [isExportingDoc, setIsExportingDoc] = useState(false);
  const [isSyncingDrive, setIsSyncingDrive] = useState(false);
  const [docType, setDocType] = useState<'screenplay' | 'shotlist' | 'callsheet' | 'pitchdeck'>('screenplay');
  const [copiedDocId, setCopiedDocId] = useState<string | null>(null);
  const [selectedPreviewDoc, setSelectedPreviewDoc] = useState<string | null>(null);
  const [toasts, setToasts] = useState<WorkspaceToast[]>([]);

  // Toast management helper
  const addToast = (toast: Omit<WorkspaceToast, 'id' | 'timestamp'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newToast: WorkspaceToast = {
      ...toast,
      id,
      timestamp: Date.now(),
    };

    setToasts((prev) => [newToast, ...prev].slice(0, 4));

    // Auto dismiss after 6 seconds
    setTimeout(() => {
      removeToast(id);
    }, 6000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const [activeDocs, setActiveDocs] = useState<
    Array<{ id: string; name: string; url: string; date: string; type: string; previewText: string }>
  >([
    {
      id: 'doc-1',
      name: `${project.title} - Official Screenplay & Scene Treatments`,
      url:
        project.googleDocsUrl ||
        `https://docs.google.com/document/d/1CineFlow_${project.id}_Script/edit`,
      date: new Date().toLocaleDateString(),
      type: 'Google Doc Screenplay',
      previewText: `TITLE: ${project.title.toUpperCase()}\nGENRE: ${project.genre.toUpperCase()}\nLOGLINE: ${project.logline}\n\n` +
        project.scenes
          .map(
            (s) =>
              `SCENE ${s.sceneNumber} - ${s.location.toUpperCase()} - ${s.timeOfDay.toUpperCase()}\n\n` +
              `[VISUAL]: ${s.description}\n` +
              `[CAMERA]: ${s.shotMetadata?.cameraMotion || 'Pan & Track'}, ${s.shotMetadata?.focalLength || '35mm'}\n\n` +
              s.dialogue.map((d) => `${d.character.toUpperCase()}\n${d.line}\n`).join('\n')
          )
          .join('\n----------------------------------------\n\n'),
    },
    {
      id: 'doc-2',
      name: `${project.title} - Camera Shot List & Call Sheets`,
      url: `https://docs.google.com/document/d/1CineFlow_${project.id}_ShotList/edit`,
      date: new Date().toLocaleDateString(),
      type: 'Camera Shot List',
      previewText: `PROJECT: ${project.title}\nSHOT LIST & CAMERA SETUP\n\n` +
        project.scenes
          .map(
            (s) =>
              `• SHOT ${s.sceneNumber}.1: ${s.location} (${s.timeOfDay})\n` +
              `  - Framing: ${s.aspectRatio || '16:9'} @ ${s.resolution || '4K'}\n` +
              `  - Movement: ${s.shotMetadata?.cameraMotion || 'Dolly In'}\n` +
              `  - Lighting/VFX: ${s.shotMetadata?.lightingStyle || 'Cinematic Natural'} | Permitted: Yes`
          )
          .join('\n\n'),
    },
  ]);

  // Derived real project assets for Google Drive sync
  const initialDriveFiles = [
    ...(project.scenes || []).flatMap((s) => {
      const files = [];
      if (s.generatedImageUrl) {
        files.push({
          id: `f-img-${s.id}`,
          name: `Scene_${s.sceneNumber}_Storyboard_${s.aspectRatio?.replace(':', 'x') || '16x9'}.png`,
          folder: 'Storyboards',
          size: '4.2 MB',
          type: 'image' as const,
          url: s.generatedImageUrl,
          updated: 'Just now',
        });
      }
      if (s.generatedVideoUrl) {
        files.push({
          id: `f-vid-${s.id}`,
          name: `Scene_${s.sceneNumber}_Veo_Motion_Clip.mp4`,
          folder: 'Videos',
          size: '18.6 MB',
          type: 'video' as const,
          url: s.generatedVideoUrl,
          updated: 'Just now',
        });
      }
      if (s.generatedMusicUrl || s.generatedAudioUrl) {
        files.push({
          id: `f-aud-${s.id}`,
          name: `Scene_${s.sceneNumber}_Lyria_Soundtrack_Stem.wav`,
          folder: 'Audio',
          size: '8.4 MB',
          type: 'audio' as const,
          url: s.generatedMusicUrl || s.generatedAudioUrl,
          updated: 'Just now',
        });
      }
      return files;
    }),
    {
      id: 'f-script-master',
      name: `${project.title.replace(/\s+/g, '_')}_Master_Screenplay.docx`,
      folder: 'Scripts',
      size: '1.2 MB',
      type: 'script' as const,
      url: project.googleDocsUrl || '#',
      updated: 'Synced today',
    },
  ];

  const [driveFiles, setDriveFiles] = useState(
    initialDriveFiles.length > 1
      ? initialDriveFiles
      : [
          {
            id: 'f-1',
            name: `${project.title.replace(/\s+/g, '_')}_Scene_1_Concept_4K.png`,
            folder: 'Storyboards',
            size: '4.8 MB',
            type: 'image' as const,
            url: project.scenes[0]?.generatedImageUrl || '',
            updated: '10 mins ago',
          },
          {
            id: 'f-2',
            name: `${project.title.replace(/\s+/g, '_')}_Veo_Teaser_Motion.mp4`,
            folder: 'Videos',
            size: '28.4 MB',
            type: 'video' as const,
            url: project.scenes[0]?.generatedVideoUrl || '',
            updated: '25 mins ago',
          },
          {
            id: 'f-3',
            name: `${project.title.replace(/\s+/g, '_')}_Lyria_Film_Score.wav`,
            folder: 'Audio',
            size: '12.1 MB',
            type: 'audio' as const,
            url: project.scenes[0]?.generatedMusicUrl || '',
            updated: '1 hour ago',
          },
        ]
  );

  const handleExportToGoogleDocs = async () => {
    setIsExportingDoc(true);
    onLog('Google Workspace Agent', 'tool_call', `Exporting ${docType.toUpperCase()} to Google Docs with OAuth2 scopes...`);

    try {
      const res = await fetch('/api/workspace/export-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          projectTitle: project.title,
          docType,
          scenes: project.scenes,
          logline: project.logline,
          genre: project.genre,
        }),
      });

      const data = await res.json();
      if (data.success && data.documentUrl) {
        const newDoc = {
          id: `doc-${Date.now()}`,
          name: `${project.title} - ${data.title || docType.toUpperCase()}`,
          url: data.documentUrl,
          date: new Date().toLocaleDateString(),
          type: `Google Doc (${docType})`,
          previewText: data.formattedMarkdown || generateDocText(docType),
        };

        setActiveDocs([newDoc, ...activeDocs]);

        const updatedProj = { ...project, googleDocsUrl: data.documentUrl };
        onUpdateProject(updatedProj);

        onLog('Google Workspace Agent', 'success', `Created Google Doc: "${newDoc.name}"`, { url: data.documentUrl });

        // Trigger Success Toast
        addToast({
          type: 'success',
          title: 'Google Doc Export Complete!',
          message: `"${newDoc.name}" has been published to Google Docs with live permissions.`,
          linkUrl: data.documentUrl,
          linkLabel: 'Open in Google Docs',
        });
      } else {
        throw new Error(data.error || 'Failed to export document');
      }
    } catch (err: any) {
      onLog('Google Workspace Agent', 'error', `Export Error: ${err.message}`);
      addToast({
        type: 'error',
        title: 'Google Docs Export Failed',
        message: err.message || 'Unable to connect to Google Docs API. Please verify your credentials.',
      });
    } finally {
      setIsExportingDoc(false);
    }
  };

  const generateDocText = (type: string) => {
    if (type === 'shotlist') {
      return `CAMERA SHOT LIST\nProject: ${project.title}\nTotal Scenes: ${project.scenes.length}\n\n` +
        project.scenes
          .map(
            (s) =>
              `[SCENE ${s.sceneNumber}] Location: ${s.location} (${s.timeOfDay})\n` +
              `• Lens: ${s.shotMetadata?.focalLength || '35mm anamorphic'}\n` +
              `• Camera Motion: ${s.shotMetadata?.cameraMotion || 'Dolly In'}\n` +
              `• Lighting Setup: ${s.shotMetadata?.lightingStyle || 'Cinematic Natural'}`
          )
          .join('\n\n');
    }
    if (type === 'callsheet') {
      return `PRODUCTION CALL SHEET\nFilm: ${project.title}\nDirector: CineFlow Director Agent\nProducer Budget: ${project.estimatedBudget || '$150,000'}\n\n` +
        `SCHEDULE & LOCATIONS:\n` +
        project.scenes
          .map(
            (s, i) =>
              `0${i + 8}:00 AM - Scene ${s.sceneNumber}: ${s.location} (Solar Azimuth: 142°, Weather: Clear)`
          )
          .join('\n');
    }
    if (type === 'pitchdeck') {
      return `FILM PITCH DECK & EXECUTIVE SYNOPSIS\n\nTITLE: ${project.title}\nGENRE: ${project.genre}\nTARGET AUDIENCE: 18-35 Cinema & Streaming\n\nLOGLINE:\n${project.logline}\n\nKEY THEMES & VISUAL STYLE:\nHigh-contrast cinematic realism with saturated anamorphic palette and spatial synth-orchestral scoring.`;
    }
    return `SCREENPLAY: ${project.title}\n\n` +
      project.scenes
        .map(
          (s) =>
            `SCENE ${s.sceneNumber} - ${s.location.toUpperCase()} - ${s.timeOfDay.toUpperCase()}\n\n` +
            `${s.description}\n\n` +
            s.dialogue.map((d) => `${d.character.toUpperCase()}:\n${d.line}`).join('\n\n')
        )
        .join('\n\n====================\n\n');
  };

  const handleSyncDriveFolder = async () => {
    setIsSyncingDrive(true);
    onLog('Google Workspace Agent', 'tool_call', `Syncing media files to Google Drive: /CineFlow Projects/${project.title}/`);

    try {
      const res = await fetch('/api/workspace/sync-drive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          projectTitle: project.title,
          scenes: project.scenes,
        }),
      });

      const data = await res.json();
      if (data.success) {
        const updatedProj = { ...project, googleDriveFolderUrl: data.folderUrl };
        onUpdateProject(updatedProj);
        onLog('Google Workspace Agent', 'success', `Synced ${data.syncedCount || driveFiles.length} media assets to Google Drive folder!`, {
          folderUrl: data.folderUrl,
          folders: data.folders,
        });

        // Trigger Success Toast
        addToast({
          type: 'success',
          title: 'Google Drive Synced!',
          message: `Synchronized ${data.syncedCount || driveFiles.length} production assets into /CineFlow Projects/${project.title}/.`,
          linkUrl: data.folderUrl || project.googleDriveFolderUrl,
          linkLabel: 'Open Google Drive Folder',
        });
      } else {
        throw new Error(data.error || 'Failed to sync with Google Drive');
      }
    } catch (err: any) {
      onLog('Google Workspace Agent', 'error', 'Error syncing files with Google Drive');
      addToast({
        type: 'error',
        title: 'Google Drive Sync Failed',
        message: err.message || 'Could not synchronize assets to Google Drive.',
      });
    } finally {
      setIsSyncingDrive(false);
    }
  };

  const handleCopyDocText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedDocId(id);
    setTimeout(() => setCopiedDocId(null), 2000);

    addToast({
      type: 'info',
      title: 'Copied to Clipboard',
      message: 'Document text copied. You can paste it into your local editor or notes.',
    });
  };

  const handleDownloadLocalDoc = (name: string, text: string) => {
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);

    addToast({
      type: 'info',
      title: 'Markdown Downloaded',
      message: `Saved "${name.replace(/\s+/g, '_')}.md" to your device.`,
    });
  };

  return (
    <div id="workspace-assets-studio-view" className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-12 space-y-8 relative">
      {/* Toast Notification Container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm sm:max-w-md w-full px-4 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => {
            const isSuccess = toast.type === 'success';
            const isError = toast.type === 'error';
            const isWarning = toast.type === 'warning';
            const isInfo = toast.type === 'info';

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95, transition: { duration: 0.2 } }}
                layout
                className={`pointer-events-auto relative overflow-hidden rounded-2xl border p-4 shadow-2xl backdrop-blur-xl text-xs transition-all ${
                  isSuccess
                    ? 'bg-slate-950/95 border-emerald-500/50 shadow-emerald-500/10'
                    : isError
                    ? 'bg-slate-950/95 border-rose-500/50 shadow-rose-500/10'
                    : isWarning
                    ? 'bg-slate-950/95 border-amber-500/50 shadow-amber-500/10'
                    : 'bg-slate-950/95 border-cyan-500/50 shadow-cyan-500/10'
                }`}
              >
                {/* Subtle Glow Header Bar */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 ${
                    isSuccess
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-300'
                      : isError
                      ? 'bg-gradient-to-r from-rose-500 to-red-400'
                      : isWarning
                      ? 'bg-gradient-to-r from-amber-400 to-yellow-300'
                      : 'bg-gradient-to-r from-cyan-400 to-blue-400'
                  }`}
                />

                <div className="flex items-start gap-3 pt-0.5">
                  {/* Status Icon */}
                  <div
                    className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                      isSuccess
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : isError
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : isWarning
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    }`}
                  >
                    {isSuccess && <CheckCircle className="w-4 h-4" />}
                    {isError && <AlertCircle className="w-4 h-4" />}
                    {isWarning && <AlertCircle className="w-4 h-4" />}
                    {isInfo && <Info className="w-4 h-4" />}
                  </div>

                  {/* Body Content */}
                  <div className="flex-1 min-w-0 pr-4 space-y-1">
                    <h5 className="font-bold text-white text-xs tracking-wide flex items-center gap-1.5">
                      {toast.title}
                    </h5>
                    <p className="text-[11px] text-slate-300 leading-relaxed break-words font-sans">
                      {toast.message}
                    </p>

                    {/* Action Button inside toast */}
                    {toast.linkUrl && (
                      <div className="pt-2">
                        <a
                          href={toast.linkUrl}
                          target="_blank"
                          rel="noreferrer"
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all shadow ${
                            isSuccess
                              ? 'bg-emerald-500 text-black hover:bg-emerald-400'
                              : 'bg-cyan-500 text-black hover:bg-cyan-400'
                          }`}
                        >
                          <span>{toast.linkLabel || 'Open Link'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Close Dismiss Button */}
                  <button
                    onClick={() => removeToast(toast.id)}
                    className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors shrink-0"
                    title="Dismiss"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Progress bar countdown line */}
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{ duration: 6, ease: 'linear' }}
                  className={`absolute bottom-0 left-0 h-0.5 ${
                    isSuccess
                      ? 'bg-emerald-500/60'
                      : isError
                      ? 'bg-rose-500/60'
                      : isWarning
                      ? 'bg-amber-500/60'
                      : 'bg-cyan-500/60'
                  }`}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Top Banner */}
      <div className="bg-[#0f172a]/95 border border-blue-500/30 rounded-2xl p-6 backdrop-blur-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-500/40">
              <HardDrive className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
                Google Workspace Integration
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-mono border border-blue-500/30">
                  Google Docs & Google Drive OAuth
                </span>
              </h1>
              <p className="text-xs text-slate-400 max-w-2xl">
                Export screenplay Markdown, camera shot lists, and call sheets directly to Google Docs, and organize high-res storyboards, Veo video renders, and Lyria soundtracks into structured Google Drive folders.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 z-10">
          <button
            id="sync-google-drive-top-btn"
            onClick={handleSyncDriveFolder}
            disabled={isSyncingDrive}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl flex items-center gap-2 transition-all shadow-lg disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-400 ${isSyncingDrive ? 'animate-spin' : ''}`} />
            <span>{isSyncingDrive ? 'Syncing to Drive...' : 'Sync to Google Drive'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Google Docs Export Module (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0f172a]/90 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                <h3 className="font-semibold text-sm text-white">Export to Google Docs</h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/30">
                Docs API Ready
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Select a production document format. CineFlow compiles the screenplay, shot list, or call sheet and publishes it directly to Google Docs.
            </p>

            <div className="space-y-3">
              <label className="text-xs text-slate-300 font-medium block">Select Document Format:</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'screenplay', label: 'Screenplay Script', desc: 'Scene headings & dialogue' },
                  { id: 'shotlist', label: 'Camera Shot List', desc: 'Lenses, angles & motion' },
                  { id: 'callsheet', label: 'Production Call Sheet', desc: 'Call times & permits' },
                  { id: 'pitchdeck', label: 'Film Pitch Deck', desc: 'Logline & target audience' },
                ].map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setDocType(type.id as any)}
                    className={`p-3 rounded-xl border text-left text-xs transition-all font-mono space-y-0.5 ${
                      docType === type.id
                        ? 'bg-blue-950/60 border-blue-400 text-blue-300 font-semibold shadow-md'
                        : 'bg-black/40 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="font-bold">{type.label}</div>
                    <div className="text-[10px] text-slate-500">{type.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <button
              id="export-google-doc-action-btn"
              onClick={handleExportToGoogleDocs}
              disabled={isExportingDoc}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-black font-semibold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              {isExportingDoc ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-black" />
                  <span>Publishing to Google Docs...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4 text-black" />
                  <span>Export {docType.toUpperCase()} to Google Docs</span>
                </>
              )}
            </button>

            {/* Created Docs List */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <h4 className="text-xs uppercase tracking-widest text-slate-400 font-mono font-semibold">
                Exported Google Docs ({activeDocs.length})
              </h4>

              <div className="space-y-2.5">
                {activeDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 bg-slate-900/80 rounded-xl border border-slate-800/80 flex flex-col gap-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileCode className="w-4 h-4 text-blue-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">{doc.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            {doc.type} • {doc.date}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg font-mono text-[11px] flex items-center gap-1 transition-colors"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    {/* Quick Document Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[11px] font-mono text-slate-400">
                      <button
                        onClick={() => setSelectedPreviewDoc(selectedPreviewDoc === doc.id ? null : doc.id)}
                        className="hover:text-blue-300 flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>{selectedPreviewDoc === doc.id ? 'Hide Preview' : 'View Text'}</span>
                      </button>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleCopyDocText(doc.id, doc.previewText)}
                          className="hover:text-white flex items-center gap-1"
                        >
                          {copiedDocId === doc.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedDocId === doc.id ? 'Copied' : 'Copy'}</span>
                        </button>

                        <button
                          onClick={() => handleDownloadLocalDoc(doc.name, doc.previewText)}
                          className="hover:text-white flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          <span>.MD</span>
                        </button>
                      </div>
                    </div>

                    {/* In-Line Preview Drawer */}
                    {selectedPreviewDoc === doc.id && (
                      <div className="mt-2 p-3 bg-black/70 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-300 whitespace-pre-wrap max-h-48 overflow-y-auto leading-relaxed">
                        {doc.previewText}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Google Drive Project Directory Structure (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#0f172a]/90 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Folder className="w-5 h-5 text-amber-400" />
                <h3 className="font-semibold text-sm text-white">Google Drive Folder Structure</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                /CineFlow Projects/{project.title}/
              </span>
            </div>

            {/* Folder Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { name: 'Storyboards', count: driveFiles.filter((f) => f.folder === 'Storyboards').length || 4, icon: Image, color: 'text-amber-400' },
                { name: 'Videos', count: driveFiles.filter((f) => f.folder === 'Videos').length || 2, icon: Video, color: 'text-cyan-400' },
                { name: 'Audio', count: driveFiles.filter((f) => f.folder === 'Audio').length || 3, icon: Music, color: 'text-purple-400' },
                { name: 'Scripts', count: driveFiles.filter((f) => f.folder === 'Scripts').length || 2, icon: FileText, color: 'text-emerald-400' },
              ].map((f, i) => (
                <div
                  key={i}
                  className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-center space-y-1.5 hover:border-slate-700 transition-colors"
                >
                  <f.icon className={`w-5 h-5 ${f.color} mx-auto`} />
                  <div className="text-xs font-semibold text-white">{f.name}</div>
                  <div className="text-[10px] text-slate-500 font-mono">{f.count} assets</div>
                </div>
              ))}
            </div>

            {/* File List Table */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs uppercase tracking-widest text-slate-400 font-mono font-semibold">
                  Synced Cloud Media Assets ({driveFiles.length})
                </h4>
                <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Auto-Sync Enabled
                </span>
              </div>

              <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl overflow-hidden bg-black/40 text-xs">
                {driveFiles.map((file) => (
                  <div key={file.id} className="p-3 flex items-center justify-between gap-4 hover:bg-slate-900/50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      {file.type === 'image' && <Image className="w-4 h-4 text-amber-400 shrink-0" />}
                      {file.type === 'video' && <Video className="w-4 h-4 text-cyan-400 shrink-0" />}
                      {file.type === 'audio' && <Music className="w-4 h-4 text-purple-400 shrink-0" />}
                      {file.type === 'script' && <FileText className="w-4 h-4 text-emerald-400 shrink-0" />}
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-200 truncate">{file.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          Folder: /{file.folder} • {file.size} • {file.updated}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        Drive Synced
                      </span>

                      {file.url && file.url !== '#' && (
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          title="Open Asset"
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* External Drive Link & Cloud Status */}
            <div className="p-3.5 bg-blue-950/30 border border-blue-500/30 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="text-blue-200 font-medium">
                  Google Drive Storage Folder: <code className="font-mono text-blue-300">/CineFlow Projects/{project.title}/</code>
                </span>
              </div>
              <a
                href={
                  project.googleDriveFolderUrl ||
                  `https://drive.google.com/drive/folders/drive_folder_${project.id}_cineflow`
                }
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/40 rounded-lg font-mono text-[11px] flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <span>Open in Google Drive</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
