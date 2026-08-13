import React from 'react';
import { Terminal, X, Trash2, Copy, Sparkles, CheckCircle2, AlertCircle, Cpu, Zap } from 'lucide-react';
import { AgentLogEntry } from '../types';

interface AgentLiveConsoleProps {
  logs: AgentLogEntry[];
  isOpen: boolean;
  onClose: () => void;
  onClearLogs: () => void;
}

export const AgentLiveConsole: React.FC<AgentLiveConsoleProps> = ({
  logs,
  isOpen,
  onClose,
  onClearLogs,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="agent-live-console-drawer"
      className="fixed bottom-0 left-0 right-0 z-50 bg-black/95 border-t border-white/10 shadow-2xl backdrop-blur-lg max-h-[320px] flex flex-col transition-all"
    >
      {/* Console Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-black/80 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-yellow-400" />
          <span className="text-xs font-bold text-white font-mono uppercase tracking-wider">
            GEMINI ENTERPRISE LIVE LOGS ({logs.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onClearLogs}
            className="p-1 rounded hover:bg-white/10 text-white/50 hover:text-white transition"
            title="Clear Logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-white/10 text-white/50 hover:text-white transition"
            title="Close Drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Log Output Stream */}
      <div className="p-4 overflow-y-auto space-y-2 font-mono text-xs flex-1 no-scrollbar">
        {logs.length === 0 ? (
          <div className="text-zinc-600 text-center py-6">
            No agent activity logged yet. Perform an action in Director or Producer view to see live logs.
          </div>
        ) : (
          logs.map((log) => {
            const isError = log.type === 'error';
            const isSuccess = log.type === 'success';
            const isTool = log.type === 'tool_call';

            return (
              <div
                key={log.id}
                className="flex items-start gap-2.5 p-2 rounded bg-zinc-900/60 border border-zinc-800/60"
              >
                <span className="text-[10px] text-zinc-500 shrink-0">{log.timestamp}</span>

                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                    isError
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : isSuccess
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : isTool
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-zinc-800 text-zinc-300'
                  }`}
                >
                  {log.agentName}
                </span>

                <span className="text-zinc-300 break-all">{log.message}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
