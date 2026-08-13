import React, { useState } from 'react';
import { Cpu, ShieldCheck, Activity, Search, Database, Terminal, RefreshCw, CheckCircle2, AlertTriangle, Play, Zap, ArrowRight, Layers } from 'lucide-react';
import { ProductionProject, PartnerTrack } from '../types';
import { partnerBadges } from './Header';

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
  const [selectedTrack, setSelectedTrack] = useState<PartnerTrack>(project.partnerTrack);
  const [isExecuting, setIsExecuting] = useState(false);
  const [sqlQuery, setSqlQuery] = useState('SELECT hour, viewers, dropoff FROM clickhouse.viewer_telemetry WHERE project_id = \'proj-01\'');

  // Handle Track Selection
  const handleSelectTrack = (track: PartnerTrack) => {
    setSelectedTrack(track);
    onUpdateProject({ ...project, partnerTrack: track });
    onLog('Producer Agent', 'info', `Switched active Partner MCP Track to ${partnerBadges[track].name}`);
  };

  // Run MCP Integration Action
  const handleRunMCP = async () => {
    setIsExecuting(true);
    onLog('Technical Producer Agent', 'tool_call', `Executing Partner MCP pipeline call for [${selectedTrack.toUpperCase()}]`);

    try {
      const res = await fetch('/api/orchestrate/partner-mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partnerTrack: selectedTrack,
          projectData: project,
        }),
      });

      const data = await res.json();
      if (data.success) {
        if (selectedTrack === 'ibm' && data.data) {
          onUpdateProject({ ...project, ibmAudit: data.data });
        } else if (selectedTrack === 'grafana' && data.data) {
          onUpdateProject({ ...project, grafanaTelemetry: data.data });
        } else if (selectedTrack === 'parallel' && data.data) {
          onUpdateProject({ ...project, parallelIntel: data.data });
        } else if (selectedTrack === 'clickhouse' && data.data) {
          onUpdateProject({ ...project, clickhouseMetrics: data.data });
        } else if (selectedTrack === 'replit' && data.data) {
          onUpdateProject({ ...project, replitSandbox: data.data });
        }

        onLog('Partner MCP Adapter', 'mcp_response', `Received payload from ${partnerBadges[selectedTrack].name}`, data.data);
      } else {
        throw new Error(data.error || 'MCP Execution failed');
      }
    } catch (err: any) {
      onLog('Partner MCP Adapter', 'error', `MCP Error: ${err.message}`);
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
              <Cpu className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white">Google Cloud Agent Builder Pipeline</h2>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Enterprise Orchestration Topology connecting Gemini Enterprise Agents to Managed Partner MCP Servers.
            </p>
          </div>

          <button
            id="run-mcp-btn"
            onClick={handleRunMCP}
            disabled={isExecuting}
            className="flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 shadow-lg shadow-cyan-500/10 transition disabled:opacity-50 shrink-0"
          >
            {isExecuting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Syncing Pipeline...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Run {partnerBadges[selectedTrack].name} MCP</span>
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
            <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-xs">
              02
            </div>
            <div>
              <div className="text-xs font-bold text-white">MCP Protocol Adapter</div>
              <div className="text-[10px] text-zinc-500 font-mono">Managed Server Transport</div>
            </div>
          </div>

          <div className="bg-zinc-950 border border-cyan-500/30 rounded-xl p-3.5 flex items-center gap-3 bg-cyan-500/5">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 font-bold text-xs">
              03
            </div>
            <div>
              <div className="text-xs font-bold text-cyan-300">{partnerBadges[selectedTrack].name}</div>
              <div className="text-[10px] text-cyan-400/80 font-mono">Active Partner Track</div>
            </div>
          </div>
        </div>
      </div>

      {/* Cast Your Co-Stars / Studio Partner Tracks Bar */}
      <div className="bg-black/60 border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-white/40 font-mono">
            Cast Your Co-Stars • $75K Box Office Pool
          </h2>
          <span className="text-[10px] font-mono text-yellow-400 font-bold uppercase tracking-wider">
            5 Active Studio Tracks
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { id: 'ibm', name: 'IBM WatsonX Track', desc: 'Enterprise Grade AI & IAM Governance', pool: '$15K POOL', bgLogo: 'bg-white text-black italic font-extrabold', textColor: 'text-blue-400' },
            { id: 'grafana', name: 'Grafana Track', desc: 'Real-time Observability Telemetry', pool: '$15K POOL', bgLogo: 'bg-[#F47A20] text-white font-bold', textColor: 'text-red-400' },
            { id: 'parallel', name: 'Parallel Track', desc: 'Search & Market Intelligence', pool: '$15K POOL', bgLogo: 'bg-purple-600 text-white font-bold', textColor: 'text-purple-400' },
            { id: 'clickhouse', name: 'ClickHouse Track', desc: 'Sub-second Realtime Analytics SQL', pool: '$15K POOL', bgLogo: 'bg-yellow-400 text-black font-bold', textColor: 'text-yellow-400' },
            { id: 'replit', name: 'Replit Track', desc: 'Agentic Code Execution Sandbox', pool: '$15K POOL', bgLogo: 'bg-cyan-500 text-black font-bold', textColor: 'text-cyan-400' },
          ].map((track) => {
            const isSelected = selectedTrack === track.id;

            return (
              <div
                key={track.id}
                id={`mcp-track-btn-${track.id}`}
                onClick={() => handleSelectTrack(track.id as PartnerTrack)}
                className={`group flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-white text-black border-white shadow-xl shadow-white/10 scale-[1.02]'
                    : 'bg-black border-white/10 hover:border-white/30 text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs shrink-0 ${track.bgLogo}`}>
                    {track.id.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className={`text-xs font-bold leading-tight ${isSelected ? 'text-black' : 'text-white'}`}>
                      {track.name}
                    </div>
                    <div className={`text-[10px] mt-0.5 line-clamp-1 ${isSelected ? 'text-black/70' : 'text-white/40'}`}>
                      {track.desc}
                    </div>
                  </div>
                </div>
                <div className={`text-[10px] font-bold shrink-0 ml-2 ${isSelected ? 'text-black font-black' : track.textColor}`}>
                  {track.pool}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Partner MCP Detail Display Room */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 shadow-xl">
        {selectedTrack === 'ibm' && (
          <div className="space-y-5">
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
        )}

        {selectedTrack === 'grafana' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Grafana Agent Telemetry & Traces</h3>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Active Nodes: {project.grafanaTelemetry.activeAgentNodes}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-xs text-zinc-400 font-mono">AVG LATENCY</div>
                <div className="text-2xl font-bold text-white font-mono mt-1">{project.grafanaTelemetry.averageLatencyMs} ms</div>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-xs text-zinc-400 font-mono">P99 LATENCY</div>
                <div className="text-2xl font-bold text-amber-400 font-mono mt-1">{project.grafanaTelemetry.p99LatencyMs} ms</div>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-xs text-zinc-400 font-mono">TOKENS / SEC</div>
                <div className="text-2xl font-bold text-cyan-400 font-mono mt-1">{project.grafanaTelemetry.tokensPerSecond}</div>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-xs text-zinc-400 font-mono">ERROR RATE</div>
                <div className="text-2xl font-bold text-emerald-400 font-mono mt-1">{(project.grafanaTelemetry.errorRate * 100).toFixed(2)}%</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-400 font-mono">FLAMEGRAPH AGENT TRACES</div>
              <div className="space-y-2">
                {project.grafanaTelemetry.flameGraphNodes.map((fn, fIdx) => (
                  <div key={fIdx} className="bg-zinc-950 border border-zinc-800 p-3 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-zinc-300">{fn.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-32 bg-zinc-900 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-amber-400 h-full rounded-full"
                          style={{ width: `${Math.min(100, (fn.durationMs / 200) * 100)}%` }}
                        />
                      </div>
                      <span className="font-mono text-amber-400 font-bold">{fn.durationMs}ms</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedTrack === 'parallel' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-bold text-white">Parallel Real-Time Market Intelligence</h3>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30">
                Trend Score: {project.parallelIntel.trendScore}/100
              </span>
            </div>

            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
              <div className="text-xs text-zinc-400 font-mono">AUDIENCE SENTIMENT OVERVIEW</div>
              <p className="text-sm text-zinc-200">{project.parallelIntel.audienceSentiment}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-400 font-mono">MARKET COMPETITOR COMPS</div>
                <div className="space-y-2">
                  {project.parallelIntel.competitorFilms.map((comp, cIdx) => (
                    <div key={cIdx} className="bg-zinc-950 border border-zinc-800 p-3 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-white">{comp.title}</div>
                        <div className="text-[10px] text-zinc-500 font-mono">Similarity: {(comp.similarity * 100).toFixed(0)}%</div>
                      </div>
                      <span className="font-mono text-purple-400 font-bold">{comp.gross}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-400 font-mono">SCRIPT OPTIMIZATION RECOMMENDATIONS</div>
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-2">
                  {project.parallelIntel.recommendedScriptTweaks.map((rec, rIdx) => (
                    <div key={rIdx} className="flex items-start gap-2 text-xs text-zinc-300">
                      <Zap className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedTrack === 'clickhouse' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-yellow-400" />
                <h3 className="text-base font-bold text-white">ClickHouse Box Office Real-Time Telemetry</h3>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/30">
                Retention: {project.clickhouseMetrics.viewerRetentionRate}%
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-xs text-zinc-400 font-mono">PROJECTED GROSS</div>
                <div className="text-xl font-bold text-emerald-400 font-mono mt-1">
                  ${(project.clickhouseMetrics.projectedRevenue / 1000000).toFixed(1)}M
                </div>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-xs text-zinc-400 font-mono">STREAMING PPS</div>
                <div className="text-xl font-bold text-yellow-400 font-mono mt-1">
                  {project.clickhouseMetrics.streamingPps} events/sec
                </div>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-xs text-zinc-400 font-mono">ROWS PROCESSED</div>
                <div className="text-xl font-bold text-cyan-400 font-mono mt-1">
                  {(project.clickhouseMetrics.telemetryRowsProcessed / 1000000).toFixed(2)}M
                </div>
              </div>

              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div className="text-xs text-zinc-400 font-mono">RETENTION</div>
                <div className="text-xl font-bold text-white font-mono mt-1">
                  {project.clickhouseMetrics.viewerRetentionRate}%
                </div>
              </div>
            </div>

            {/* SQL Terminal Simulator */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-400 font-mono">CLICKHOUSE SQL TERMINAL</div>
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-2 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-yellow-400">clickhouse-client&gt;</span>
                  <input
                    type="text"
                    value={sqlQuery}
                    onChange={(e) => setSqlQuery(e.target.value)}
                    className="bg-transparent text-zinc-200 outline-none w-full"
                  />
                  <button
                    onClick={handleRunMCP}
                    className="px-2.5 py-1 rounded bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/30 text-[11px]"
                  >
                    Run SQL
                  </button>
                </div>

                <div className="border-t border-zinc-800/80 pt-2 text-zinc-400 space-y-1">
                  <div className="grid grid-cols-3 text-zinc-500 border-b border-zinc-900 pb-1">
                    <span>TIMESTAMPHOUR</span>
                    <span>ACTIVEVIEWERS</span>
                    <span>DROPOFF_PCT</span>
                  </div>
                  {project.clickhouseMetrics.hourlyEngagement.map((row, rIdx) => (
                    <div key={rIdx} className="grid grid-cols-3 text-zinc-300">
                      <span>{row.hour}:00</span>
                      <span>{row.viewers.toLocaleString()}</span>
                      <span className="text-emerald-400">{row.dropoff}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedTrack === 'replit' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">Replit Autonomous Cloud Execution Sandbox</h3>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                Speed: {project.replitSandbox.executionTimeMs}ms
              </span>
            </div>

            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex items-center justify-between">
              <div>
                <div className="text-xs text-zinc-400 font-mono">ACTIVE SANDBOX SCRIPT</div>
                <div className="text-sm font-bold text-white font-mono mt-0.5">{project.replitSandbox.scriptName}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-zinc-400 font-mono">EXIT CODE</div>
                <div className="text-sm font-bold text-emerald-400 font-mono mt-0.5">{project.replitSandbox.exitCode} (SUCCESS)</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-400 font-mono">REPLIT TERMINAL EXECUTION OUTPUT</div>
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-1.5 font-mono text-xs text-cyan-300/90 max-h-56 overflow-y-auto">
                {project.replitSandbox.outputLog.map((log, lIdx) => (
                  <div key={lIdx}>{log}</div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
