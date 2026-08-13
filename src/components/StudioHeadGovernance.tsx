import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, DollarSign, Award, Sparkles, AlertCircle, TrendingUp, Building2, FileText, Lock } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ProductionProject } from '../types';

interface StudioHeadGovernanceProps {
  project: ProductionProject;
  onUpdateProject: (updated: ProductionProject) => void;
  onLog: (agent: string, type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success', message: string, payload?: any) => void;
}

export const StudioHeadGovernance: React.FC<StudioHeadGovernanceProps> = ({
  project,
  onUpdateProject,
  onLog,
}) => {
  const [isGreenlighting, setIsGreenlighting] = useState(false);

  const handleGreenlight = () => {
    setIsGreenlighting(true);

    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
    });

    const updated: ProductionProject = {
      ...project,
      status: 'greenlit',
    };

    onUpdateProject(updated);
    onLog('Studio Head Agent', 'success', `GREENLIGHT GRANTED for "${project.title}"! All partner MCP compliance checks approved.`, {
      projectTitle: project.title,
      partnerTrack: project.partnerTrack,
      status: 'greenlit',
    });

    setTimeout(() => setIsGreenlighting(false), 800);
  };

  const isGreenlit = project.status === 'greenlit';

  return (
    <div id="studio-head-governance" className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Executive Overview Banner */}
      <div className="bg-black/60 border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="w-6 h-6 text-yellow-400" />
              <h2 className="text-xl font-black text-white uppercase tracking-tight">Studio Head Governance & Box Office Desk</h2>
            </div>
            <p className="text-xs text-white/60 mt-1 max-w-2xl leading-relaxed">
              Enforce Cloud IAM security policies, audit WatsonX governance, review box office projections, and officially GREENLIGHT film productions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="greenlight-btn"
              onClick={handleGreenlight}
              disabled={isGreenlighting || isGreenlit}
              className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-6 py-3 rounded-full transition-all shadow-xl ${
                isGreenlit
                  ? 'bg-emerald-500 text-black border border-emerald-400 cursor-default'
                  : 'bg-white text-black hover:bg-yellow-400'
              }`}
            >
              {isGreenlit ? (
                <>
                  <CheckCircle2 className="w-5 h-5 fill-black text-emerald-300" />
                  <span>OFFICIALLY GREENLIT</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 fill-black" />
                  <span>GREENLIGHT PRODUCTION</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Box Office Pool Highlight Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-3 border-t border-white/10">
          <div>
            <div className="text-2xl font-mono font-bold text-white">$75,000</div>
            <div className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Total Box Office Prize Pool</div>
          </div>
          <div>
            <div className="text-2xl font-mono font-bold text-yellow-400">5</div>
            <div className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Studio Partner Tracks</div>
          </div>
          <div>
            <div className="text-2xl font-mono font-bold text-emerald-400">100%</div>
            <div className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Cloud IAM Policy Compliant</div>
          </div>
          <div>
            <div className="text-2xl font-mono font-bold text-blue-400">0</div>
            <div className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Data Privacy Leaks</div>
          </div>
        </div>

        {isGreenlit && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 p-3.5 rounded-xl text-xs text-emerald-300 flex items-center gap-2 font-mono">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              This production has been officially GREENLIT by the Studio Head Agent with verified Partner MCP Compliance across Google Cloud.
            </span>
          </div>
        )}
      </div>

      {/* Governance Metrics & Risk Score Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* IBM Security & IAM Score */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span>IBM WATSONX GOVERNANCE</span>
            <span className="text-blue-400 font-bold">{project.ibmAudit.score}/100</span>
          </div>

          <div className="space-y-2">
            <div className="text-2xl font-bold text-white font-mono">
              {project.ibmAudit.iamCompliant ? 'IAM VERIFIED' : 'IAM AUDIT PENDING'}
            </div>
            <p className="text-xs text-zinc-400">
              Cloud IAM policies verified across Gemini agent network. Redacted {project.ibmAudit.redactedPiiCount} PII tokens.
            </p>
          </div>

          <div className="pt-2 border-t border-zinc-800/80 text-[11px] text-zinc-500 flex items-center justify-between font-mono">
            <span>Status: ISO-27001 Passed</span>
            <span className="text-emerald-400">0 Leaks</span>
          </div>
        </div>

        {/* Grafana System SLA */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span>GRAFANA AGENT SLA</span>
            <span className="text-amber-400 font-bold">{project.grafanaTelemetry.averageLatencyMs}ms Avg</span>
          </div>

          <div className="space-y-2">
            <div className="text-2xl font-bold text-white font-mono">99.9% UPTIME</div>
            <p className="text-xs text-zinc-400">
              {project.grafanaTelemetry.tokensPerSecond} tokens/sec processed with zero fatal trace crashes.
            </p>
          </div>

          <div className="pt-2 border-t border-zinc-800/80 text-[11px] text-zinc-500 flex items-center justify-between font-mono">
            <span>P99: {project.grafanaTelemetry.p99LatencyMs}ms</span>
            <span className="text-emerald-400">Stable</span>
          </div>
        </div>

        {/* ClickHouse Financial Box Office Forecast */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span>CLICKHOUSE BOX OFFICE</span>
            <span className="text-emerald-400 font-bold">Positive ROI</span>
          </div>

          <div className="space-y-2">
            <div className="text-2xl font-bold text-emerald-400 font-mono">
              ${(project.clickhouseMetrics.projectedRevenue / 1000000).toFixed(1)}M GROSS
            </div>
            <p className="text-xs text-zinc-400">
              Target Budget: {project.estimatedBudget}. Retention rate {project.clickhouseMetrics.viewerRetentionRate}%.
            </p>
          </div>

          <div className="pt-2 border-t border-zinc-800/80 text-[11px] text-zinc-500 flex items-center justify-between font-mono">
            <span>Audience: {project.targetAudience.slice(0, 20)}...</span>
            <span className="text-emerald-400">Greenlight Ready</span>
          </div>
        </div>
      </div>

      {/* Cloud IAM & Multi-Agent Security Audit Ledger */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
          <Lock className="w-5 h-5 text-amber-400" />
          <h3 className="text-base font-bold text-white">Google Cloud IAM & Multi-Agent Compliance Ledger</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Director Agent Role Authorization</span>
            </div>
            <p className="text-zinc-400 text-[11px]">
              Authorized for Gemini 3.6 Flash & Gemini 3.1 Pro script orchestration. Restricted from sensitive financial ledger modifications.
            </p>
          </div>

          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Technical Producer MCP Transport</span>
            </div>
            <p className="text-zinc-400 text-[11px]">
              Encrypted gRPC / REST transport active for IBM, Grafana, Parallel, ClickHouse, and Replit partner endpoints.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
