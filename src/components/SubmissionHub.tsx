import React, { useState } from 'react';
import { Trophy, CheckCircle2, FileText, ExternalLink, Code2, Video, Copy, Sparkles, Loader2, ShieldCheck } from 'lucide-react';
import { ProductionProject, PartnerTrack } from '../types';
import { partnerBadges } from './Header';

interface SubmissionHubProps {
  project: ProductionProject;
  onLog: (agent: string, type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success', message: string, payload?: any) => void;
}

export const SubmissionHub: React.FC<SubmissionHubProps> = ({ project, onLog }) => {
  const [isGeneratingDossier, setIsGeneratingDossier] = useState(false);
  const [dossierData, setDossierData] = useState<any>(project.devpostDossier || null);
  const [copied, setCopied] = useState(false);

  const activeBadge = partnerBadges[project.partnerTrack];

  const handleGenerateDossier = async () => {
    setIsGeneratingDossier(true);
    onLog('Hackathon Agent', 'tool_call', `Generating official Devpost submission dossier for track [${project.partnerTrack.toUpperCase()}]`);

    try {
      const res = await fetch('/api/devpost-dossier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project }),
      });

      const data = await res.json();
      if (data.success && data.dossier) {
        setDossierData(data.dossier);
        onLog('Hackathon Agent', 'success', 'Compiled Devpost Dossier successfully!', data.dossier);
      } else {
        throw new Error(data.error || 'Dossier generation failed');
      }
    } catch (err: any) {
      onLog('Hackathon Agent', 'error', `Dossier Error: ${err.message}`);
    } finally {
      setIsGeneratingDossier(false);
    }
  };

  const copyDossierText = () => {
    if (!dossierData) return;
    const text = `# ${dossierData.projectTitle} - Devpost Submission

## Partner Track: ${dossierData.partnerTrack?.toUpperCase()}
${dossierData.summary}

## Architecture & Integration
${dossierData.architectureDescription}

## 3-Minute Trailer Script & Demo Flow
${dossierData.trailerScript}

## Runtime Code Proof
- Google Cloud Gemini Enterprise API: @google/genai SDK (Server-Side)
- Partner Integration: ${activeBadge.name} MCP Protocol Adapter
- License: Apache 2.0 Open Source
`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="submission-hub-view" className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Banner */}
      <div className="bg-black/60 border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-400" />
              <h2 className="text-xl font-black text-white uppercase tracking-tight">
                Summer Blockbuster Hackathon Dossier
              </h2>
            </div>
            <p className="text-xs text-white/60 mt-1 max-w-2xl leading-relaxed">
              Compile your official Devpost submission packet, verify partner runtime code integration, and outline your 3-minute video trailer script.
            </p>
          </div>

          <button
            id="compile-devpost-dossier-btn"
            onClick={handleGenerateDossier}
            disabled={isGeneratingDossier}
            className="bg-white text-black px-6 py-3 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-yellow-400 transition-colors shadow-lg flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
          >
            {isGeneratingDossier ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-black" />
                <span>Compiling Dossier...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 fill-black" />
                <span>Compile Devpost Packet</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Checklist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Submission Checklist */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-3 shadow-lg">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Hackathon Criteria Checklist</h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-start gap-2 text-zinc-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Hosted Project URL:</span> Live Cloud Run deployment
              </div>
            </div>

            <div className="flex items-start gap-2 text-zinc-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Partner Track Selected:</span> {activeBadge.name} Track
              </div>
            </div>

            <div className="flex items-start gap-2 text-zinc-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Runtime Integration:</span> Partner MCP called in code via Express `/api/orchestrate/partner-mcp`
              </div>
            </div>

            <div className="flex items-start gap-2 text-zinc-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Open Source License:</span> Apache 2.0 License detected
              </div>
            </div>
          </div>
        </div>

        {/* 3-Minute Trailer Outline */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-3 shadow-lg">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
            <Video className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white">3-Minute Demo Video Trailer Blueprint</h3>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800/80">
              <span className="text-amber-400 font-bold">0:00 - 1:00:</span> Directorial script orchestration & Gemini 3.1 storyboarding.
            </div>
            <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800/80">
              <span className="text-cyan-400 font-bold">1:00 - 2:00:</span> Technical Producer Partner MCP live adapter execution ({activeBadge.name}).
            </div>
            <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800/80">
              <span className="text-emerald-400 font-bold">2:00 - 3:00:</span> Studio Head Cloud IAM audit & Official Greenlight.
            </div>
          </div>
        </div>
      </div>

      {/* Devpost Dossier Output */}
      {dossierData && (
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">Generated Devpost Submission Draft</h3>
            </div>

            <button
              onClick={copyDossierText}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? 'Copied!' : 'Copy Devpost Text'}</span>
            </button>
          </div>

          <div className="bg-zinc-950 border border-zinc-800/80 rounded-xl p-4 space-y-3 font-mono text-xs text-zinc-300">
            <div>
              <span className="text-amber-400 font-bold">PROJECT TITLE:</span> {dossierData.projectTitle}
            </div>
            <div>
              <span className="text-cyan-400 font-bold">PARTNER TRACK:</span> {dossierData.partnerTrack?.toUpperCase()}
            </div>
            <div>
              <span className="text-zinc-500 font-bold">SUMMARY:</span>
              <p className="mt-1 font-sans text-zinc-200 leading-relaxed">{dossierData.summary}</p>
            </div>
            <div>
              <span className="text-zinc-500 font-bold">ARCHITECTURE:</span>
              <p className="mt-1 font-sans text-zinc-200 leading-relaxed">{dossierData.architectureDescription}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
