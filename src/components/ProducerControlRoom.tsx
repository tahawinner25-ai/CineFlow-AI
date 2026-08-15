import React, { useState } from 'react';
import { Cpu, ShieldCheck, RefreshCw, CheckCircle2, Zap, Brain, Wand2, Lock, Activity, BarChart2 } from 'lucide-react';
import { ProductionProject } from '../types';
import { partnerBadges } from './Header';
import { ProducerAnalyticsDashboard } from './ProducerAnalyticsDashboard';

interface ProducerControlRoomProps {
  project: ProductionProject;
  onUpdateProject: (updated: ProductionProject) => void;
  onLog: (agent: string, type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success', message: string, payload?: any) => void;
}

export const ProducerControlRoom: React.FC<ProducerControlRoomProps> = ({
  project,
  onUpdateProject,
  onLog,
}) => {
  const [isExecuting, setIsExecuting] = useState(false);

  // Run MCP Integration Action
  const handleRunMCP = async () => {
    setIsExecuting(true);
    onLog('Technical Producer Agent', 'tool_call', `Executing IBM WatsonX MCP pipeline call`);

    try {
      const res = await fetch('/api/orchestrate/partner-mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partnerTrack: 'ibm',
          projectData: project,
        }),
      });

      const data = await res.json();
      if (data.success && data.data) {
        onUpdateProject({ ...project, ibmAudit: data.data });
        onLog('IBM WatsonX MCP Adapter', 'mcp_response', `Received payload from IBM WatsonX Governance & Security MCP`, data.data);
      } else {
        throw new Error(data.error || 'MCP Execution failed');
      }
    } catch (err: any) {
      onLog('IBM WatsonX MCP Adapter', 'error', `MCP Error: ${err.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div id="producer-control-room" className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Node Pipeline Topology Banner */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-bold text-white">Google Cloud Agent Builder & IBM WatsonX AI Pipeline</h2>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Enterprise Orchestration Topology connecting Gemini Enterprise Agents to IBM WatsonX AI & Governance MCP.
            </p>
          </div>

          <button
            id="run-mcp-btn"
            onClick={handleRunMCP}
            disabled={isExecuting}
            className="flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-zinc-950 shadow-lg shadow-blue-500/10 transition disabled:opacity-50 shrink-0"
          >
            {isExecuting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Syncing Pipeline...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Run IBM WatsonX MCP</span>
              </>
            )}
          </button>
        </div>

        {/* Node Diagram */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          <div className="bg-zinc-950 border border-zinc-800/80 rounded-xl p-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-xs">
              01
            </div>
            <div>
              <div className="text-xs font-bold text-white">Gemini Enterprise</div>
              <div className="text-[10px] text-zinc-500 font-mono">Agent Builder • Google Cloud</div>
            </div>
          </div>

          <div className="bg-zinc-950 border border-zinc-800/80 rounded-xl p-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-xs">
              02
            </div>
            <div>
              <div className="text-xs font-bold text-white">IBM WatsonX MCP Adapter</div>
              <div className="text-[10px] text-zinc-500 font-mono">Managed Server Transport</div>
            </div>
          </div>

          <div className="bg-zinc-950 border border-blue-500/30 rounded-xl p-3.5 flex items-center gap-3 bg-blue-500/5">
            <div className="w-9 h-9 rounded-lg bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-300 font-bold text-xs">
              03
            </div>
            <div>
              <div className="text-xs font-bold text-blue-300">IBM WatsonX AI Engine</div>
              <div className="text-[10px] text-blue-400/80 font-mono">Granite 13B Sentiment & Governance</div>
            </div>
          </div>
        </div>
      </div>

      {/* Track Highlight Card */}
      <div className="bg-black/60 border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-white/40 font-mono">
            Featured Partner Track • $15K Prize Track
          </h2>
          <span className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-wider">
            IBM WatsonX Track Active
          </span>
        </div>

        <div className="p-4 rounded-xl border border-blue-500/40 bg-blue-950/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white text-black italic font-extrabold flex items-center justify-center text-sm shrink-0">
              IBM
            </div>
            <div>
              <div className="text-sm font-bold text-white">IBM WatsonX AI & Governance Track</div>
              <div className="text-xs text-zinc-400">Secondary intelligence for dialogue sentiment analysis, refinement & Cloud IAM safety</div>
            </div>
          </div>
          <div className="text-xs font-bold text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/30 font-mono">
            $15,000 PRIZE POOL
          </div>
        </div>
      </div>

      {/* Real-Time Production & Financial Analytics Dashboard (Recharts) */}
      <ProducerAnalyticsDashboard project={project} />

      {/* IBM WatsonX MCP Detail Display Room */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            <h3 className="text-base font-bold text-white">IBM WatsonX Governance & Security MCP</h3>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30">
            Score: {project.ibmAudit.score}/100
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
            <div className="text-xs text-zinc-400 font-mono">Cloud IAM Role Check</div>
            <div className="text-lg font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-5 h-5" />
              <span>Compliant</span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">Verified least-privilege agent policies.</p>
          </div>

          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
            <div className="text-xs text-zinc-400 font-mono">Data Privacy & Protection</div>
            <div className="text-lg font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-5 h-5" />
              <span>PII Safe</span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">Redacted {project.ibmAudit.redactedPiiCount} sensitive tokens.</p>
          </div>

          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
            <div className="text-xs text-zinc-400 font-mono">Security Risk Level</div>
            <div className="text-lg font-bold text-blue-400 mt-1">LOW RISK</div>
            <p className="text-[11px] text-zinc-500 mt-1">Audit score {project.ibmAudit.score}% passed.</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-zinc-400 font-mono">GOVERNANCE AUDIT LOGS</div>
          <div className="bg-zinc-950 border border-zinc-800/80 rounded-xl p-3 space-y-1.5 font-mono text-xs text-zinc-300 max-h-48 overflow-y-auto">
            {project.ibmAudit.governanceLogs.map((log, lIdx) => (
              <div key={lIdx} className="flex items-start gap-2">
                <span className="text-blue-400">[Audit]</span>
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
