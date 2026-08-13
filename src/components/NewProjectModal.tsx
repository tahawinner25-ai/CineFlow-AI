import React, { useState } from 'react';
import { X, Film, Plus, Sparkles, ShieldCheck, Activity, Search, Database, Cpu } from 'lucide-react';
import { ProductionProject, PartnerTrack } from '../types';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (project: ProductionProject) => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  onCreateProject,
}) => {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('Sci-Fi Thriller');
  const [logline, setLogline] = useState('');
  const [targetAudience, setTargetAudience] = useState('Global Cinema Audience (18-35)');
  const [partnerTrack, setPartnerTrack] = useState<PartnerTrack>('grafana');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newProj: ProductionProject = {
      id: `proj-${Date.now()}`,
      title,
      genre,
      logline: logline || 'An autonomous Gemini multi-agent production.',
      targetAudience,
      estimatedBudget: '$35,000,000',
      partnerTrack,
      status: 'concept',
      directorNotes: 'Initial production blueprint generated.',
      scenes: [
        {
          id: `sc-init-1`,
          sceneNumber: 1,
          location: 'Neo-Tokyo Skylink Studio',
          timeOfDay: 'Dusk',
          description: 'Initial scene establishing shots.',
          dialogue: [
            { character: 'Director Agent', line: 'Initiate scene setup and verify Partner MCP connection.', voice: 'Zephyr' },
          ],
          visualPrompt: 'Cinematic wide shot of a futuristic studio lot under dramatic twilight sky.',
          aspectRatio: '16:9',
          resolution: '2K',
          status: 'draft',
        },
      ],
      ibmAudit: {
        score: 95,
        iamCompliant: true,
        dataPrivacyVerified: true,
        redactedPiiCount: 4,
        governanceLogs: ['[WatsonX] Initial IAM security check passed.'],
      },
      grafanaTelemetry: {
        averageLatencyMs: 120,
        p99LatencyMs: 240,
        activeAgentNodes: 6,
        tokensPerSecond: 3000,
        errorRate: 0.01,
        flameGraphNodes: [
          { name: 'Gemini 3.6 Flash Orchestrator', durationMs: 40, status: 'ok' },
        ],
      },
      parallelIntel: {
        trendScore: 90,
        audienceSentiment: 'Positive excitement for agentic cinema',
        competitorFilms: [{ title: 'The Matrix', gross: '$467M', similarity: 0.85 }],
        marketKeywords: ['AI Studio', 'Gemini Enterprise'],
        recommendedScriptTweaks: ['Focus on partner track highlights'],
      },
      clickhouseMetrics: {
        projectedRevenue: 55000000,
        viewerRetentionRate: 89.5,
        streamingPps: 10500,
        telemetryRowsProcessed: 3200000,
        hourlyEngagement: [{ hour: '00:00', viewers: 10000, dropoff: 1.5 }],
      },
      replitSandbox: {
        scriptName: 'post_render_pipeline.py',
        language: 'python',
        executionTimeMs: 510,
        exitCode: 0,
        outputLog: ['[Replit Sandbox] Container ready.'],
      },
    };

    onCreateProject(newProj);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-black border border-white/10 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Film className="w-5 h-5 text-yellow-400" />
            <h3 className="text-lg font-black text-white uppercase tracking-tight">Create New Film Production</h3>
          </div>
          <button onClick={onClose} className="p-1 text-white/50 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest font-mono text-white/50 mb-1">Film Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Cyberpunk Horizon 2099"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-yellow-400 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest font-mono text-white/50 mb-1">Genre</label>
              <input
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full bg-black border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest font-mono text-white/50 mb-1">Partner Track</label>
              <select
                value={partnerTrack}
                onChange={(e) => setPartnerTrack(e.target.value as PartnerTrack)}
                className="w-full bg-black border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
              >
                <option value="ibm">IBM WatsonX Governance</option>
                <option value="grafana">Grafana Telemetry</option>
                <option value="parallel">Parallel Market Intel</option>
                <option value="clickhouse">ClickHouse Realtime SQL</option>
                <option value="replit">Replit Sandbox</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest font-mono text-white/50 mb-1">Logline / Core Premise</label>
            <textarea
              rows={3}
              placeholder="Describe the film premise..."
              value={logline}
              onChange={(e) => setLogline(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:border-yellow-400 font-mono"
            />
          </div>

          <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white/50 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-white hover:bg-yellow-400 text-black font-bold text-xs uppercase tracking-widest shadow-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span>Launch Production</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
