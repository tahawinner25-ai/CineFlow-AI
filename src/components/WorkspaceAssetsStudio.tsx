import React, { useState } from 'react';
import {
  FileText,
  Folder,
  FolderPlus,
  UploadCloud,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Download,
  FileCode,
  HardDrive,
  RefreshCw,
  Image,
  Video,
  Music,
  Share2
} from 'lucide-react';
import { ProductionProject } from '../types';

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

  const [activeDocs, setActiveDocs] = useState<Array<{ name: string; url: string; date: string; type: string }>>([
    {
      name: `${project.title} - Official Screenplay & Scene Treatments.docx`,
      url: project.googleDocsUrl || `https://docs.google.com/document/d/1CineFlow_${project.id}_Script/edit`,
      date: new Date().toLocaleDateString(),
      type: 'Google Doc Screenplay',
    },
    {
      name: `${project.title} - Camera Shot List & Call Sheets.docx`,
      url: `https://docs.google.com/document/d/1CineFlow_${project.id}_ShotList/edit`,
      date: new Date().toLocaleDateString(),
      type: 'Camera Shot List',
    },
  ]);

  const [driveFiles, setDriveFiles] = useState([
    {
      id: 'f-1',
      name: 'Scene_1_Skogafoss_Anamorphic_4K.png',
      folder: 'Storyboards',
      size: '4.8 MB',
      type: 'image',
      updated: '10 mins ago',
    },
    {
      id: 'f-2',
      name: 'Cyberpunk_Teaser_Veo_Render_16x9.mp4',
      folder: 'Videos',
      size: '28.4 MB',
      type: 'video',
      updated: '25 mins ago',
    },
    {
      id: 'f-3',
      name: 'Orchestral_Film_Score_Lyria3.wav',
      folder: 'Audio',
      size: '12.1 MB',
      type: 'audio',
      updated: '1 hour ago',
    },
  ]);

  const handleExportToGoogleDocs = async () => {
    setIsExportingDoc(true);
    onLog('Google Workspace Agent', 'tool_call', `Exporting ${docType} to Google Docs via OAuth2 API...`);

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
          name: `${project.title} - ${docType.toUpperCase()} Document.docx`,
          url: data.documentUrl,
          date: new Date().toLocaleDateString(),
          type: `Google Doc (${docType})`,
        };
        setActiveDocs([newDoc, ...activeDocs]);

        const updatedProj = { ...project, googleDocsUrl: data.documentUrl };
        onUpdateProject(updatedProj);

        onLog('Google Workspace Agent', 'success', `Created Google Doc: ${newDoc.name}`);
      }
    } catch (err) {
      onLog('Google Workspace Agent', 'error', 'Failed to export document to Google Docs');
    } finally {
      setIsExportingDoc(false);
    }
  };

  const handleSyncDriveFolder = async () => {
    setIsSyncingDrive(true);
    onLog('Google Workspace Agent', 'tool_call', `Syncing media files to Google Drive folder: /CineFlow Projects/${project.title}/`);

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
        onLog('Google Workspace Agent', 'success', `Synced ${data.syncedCount || 3} assets to Google Drive folder.`);
      }
    } catch (err) {
      onLog('Google Workspace Agent', 'error', 'Error syncing files with Google Drive');
    } finally {
      setIsSyncingDrive(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-12 space-y-8">
      {/* Top Banner */}
      <div className="bg-[#0f172a]/90 border border-blue-500/30 rounded-2xl p-6 backdrop-blur-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-500/40">
              <HardDrive className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
                Google Workspace Assets & Cloud Backup
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-mono border border-blue-500/30">
                  Drive & Docs Connected
                </span>
              </h1>
              <p className="text-sm text-slate-400">
                Direct integration with Google Docs for scripts & shotlists, and Google Drive for automated media backups.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 z-10">
          <button
            onClick={handleSyncDriveFolder}
            disabled={isSyncingDrive}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl flex items-center gap-2 transition-all shadow-lg disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-400 ${isSyncingDrive ? 'animate-spin' : ''}`} />
            <span>Sync Google Drive</span>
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
                <h3 className="font-semibold text-sm text-white">Export Script & Dossier to Google Docs</h3>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Generate formatted Hollywood-standard screenplay Markdown, camera shot lists, call sheets, or pitch decks and publish them directly to your Google Docs account.
            </p>

            <div className="space-y-3">
              <label className="text-xs text-slate-300 font-medium block">Select Document Format:</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'screenplay', label: 'Screenplay Script' },
                  { id: 'shotlist', label: 'Camera Shot List' },
                  { id: 'callsheet', label: 'Production Call Sheet' },
                  { id: 'pitchdeck', label: 'Film Pitch Deck' },
                ].map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setDocType(type.id as any)}
                    className={`p-3 rounded-xl border text-left text-xs transition-all font-mono ${
                      docType === type.id
                        ? 'bg-blue-950/60 border-blue-400 text-blue-300 font-semibold shadow-md'
                        : 'bg-black/40 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleExportToGoogleDocs}
              disabled={isExportingDoc}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-black font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              {isExportingDoc ? <Sparkles className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
              <span>Export {docType.toUpperCase()} to Google Docs</span>
            </button>

            {/* Created Docs List */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <h4 className="text-xs uppercase tracking-widest text-slate-400 font-mono font-semibold">
                Exported Google Docs ({activeDocs.length})
              </h4>

              <div className="space-y-2">
                {activeDocs.map((doc, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-900/80 rounded-xl border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileCode className="w-4 h-4 text-blue-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">{doc.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{doc.type} • {doc.date}</div>
                      </div>
                    </div>

                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg font-mono text-[11px] flex items-center gap-1 shrink-0 transition-colors"
                    >
                      <span>Open Doc</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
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
                <Folder className="w-5 h-5 text-blue-400" />
                <h3 className="font-semibold text-sm text-white">Google Drive Folder Structure</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                /CineFlow Projects/{project.title}/
              </span>
            </div>

            {/* Folder Tabs */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { name: 'Storyboards', count: 4, icon: Image },
                { name: 'Videos', count: 2, icon: Video },
                { name: 'Audio', count: 3, icon: Music },
                { name: 'Scripts', count: 2, icon: FileText },
              ].map((f, i) => (
                <div
                  key={i}
                  className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-center space-y-1"
                >
                  <f.icon className="w-4 h-4 text-blue-400 mx-auto" />
                  <div className="text-xs font-semibold text-white">{f.name}</div>
                  <div className="text-[10px] text-slate-500 font-mono">{f.count} items</div>
                </div>
              ))}
            </div>

            {/* File List Table */}
            <div className="space-y-3">
              <h4 className="text-xs uppercase tracking-widest text-slate-400 font-mono font-semibold">
                Synced Media Assets
              </h4>

              <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl overflow-hidden bg-black/40 text-xs">
                {driveFiles.map((file) => (
                  <div key={file.id} className="p-3 flex items-center justify-between gap-4 hover:bg-slate-900/50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      {file.type === 'image' && <Image className="w-4 h-4 text-amber-400 shrink-0" />}
                      {file.type === 'video' && <Video className="w-4 h-4 text-cyan-400 shrink-0" />}
                      {file.type === 'audio' && <Music className="w-4 h-4 text-emerald-400 shrink-0" />}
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
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* External Drive Link */}
            {project.googleDriveFolderUrl && (
              <div className="p-3 bg-blue-950/30 border border-blue-500/30 rounded-xl flex items-center justify-between text-xs">
                <span className="text-blue-300">Google Drive Storage Active</span>
                <a
                  href={project.googleDriveFolderUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-400 hover:underline font-mono flex items-center gap-1"
                >
                  View Folder in Google Drive
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
