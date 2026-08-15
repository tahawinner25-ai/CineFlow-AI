import React, { useState, useEffect, useRef } from 'react';
import {
  Trophy,
  CheckCircle2,
  FileText,
  ExternalLink,
  Code2,
  Video,
  Copy,
  Sparkles,
  Loader2,
  ShieldCheck,
  Play,
  Pause,
  RotateCcw,
  Clock,
  Mic,
  Monitor,
  CheckSquare,
  Flame,
  ChevronRight,
  Eye,
  Sliders,
  Layers,
  Sparkle,
} from 'lucide-react';
import { ProductionProject } from '../types';
import { partnerBadges } from './Header';

interface SubmissionHubProps {
  project: ProductionProject;
  onLog: (agent: string, type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success', message: string, payload?: any) => void;
}

interface ScriptScene {
  id: number;
  timeRange: string;
  startSec: number;
  endSec: number;
  title: string;
  badgeColor: string;
  uiActions: string[];
  voiceoverEnglish: string;
  techHighlight: string;
}

const SYNCHRONIZED_VIDEO_SCRIPT: ScriptScene[] = [
  {
    id: 1,
    timeRange: '0:00 - 0:30',
    startSec: 0,
    endSec: 30,
    title: 'Hook & Creator Dilemma',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    uiActions: [
      'Show the CineFlow AI cinematic dashboard on screen with dark theme.',
      'Pan over the Studio Timeline and Director Storyboard.',
      'Click through the role selector (Director, Producer, Sound, VFX, Studio Head) to show unified workflow.',
    ],
    voiceoverEnglish:
      '"Every filmmaker, YouTuber, and digital creator faces the same bottleneck: juggling fragmented tools for scriptwriting, storyboards, soundtrack scoring, video generation, and location permits. Meet CineFlow AI—an autonomous, full-stack AI Production Studio powered by Google Gemini 3 models, turning a creative spark into a festival-ready film package in minutes."',
    techHighlight: 'Google Gemini 3 Family • Full-Stack Express & React 18',
  },
  {
    id: 2,
    timeRange: '0:30 - 1:00',
    startSec: 30,
    endSec: 60,
    title: 'Live Google Search & Gemini 3.1 Flash Voice Studio',
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    uiActions: [
      'Click on "Universal AI Chat" tab and type a trending topic inquiry with Google Search Grounding active.',
      'Point to real-time cited web sources and search queries displayed below the reply.',
      'Switch to "Live Voice Studio" tab, select "Director (Zephyr)", click "Start Live Session", and ask a direct voice direction question.',
      'Show audio visualizer responding dynamically with spoken AI audio playback.',
    ],
    voiceoverEnglish:
      '"We begin with Universal AI Research: CineFlow grounds creative concepts with live Google Search across the open web. Next, in our Live Voice Studio powered by Gemini 3.1 Flash Live API and native TTS, directors brainstorm camera angles and dialogue in bidirectional, ultra-low latency spoken conversation."',
    techHighlight: 'Gemini 3.5 Flash Search Grounding • Gemini 3.1 Flash Live (Live API) • Audio Modality TTS',
  },
  {
    id: 3,
    timeRange: '1:00 - 1:30',
    startSec: 60,
    endSec: 90,
    title: 'Vision Lab & Aspect Ratio Control',
    badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    uiActions: [
      'Navigate to "Image & Vision Lab".',
      'Select aspect ratio buttons: switch from 16:9 Widescreen to 9:16 Vertical Reel, then 21:9 Anamorphic.',
      'Click "Generate Concept Art with Gemini 3.1 Flash Image".',
      'Show instant high-res visual render with prompt breakdown and download option.',
    ],
    voiceoverEnglish:
      '"In the Image Lab, creators control precision aspect ratios—from 16:9 cinematic widescreen to 9:16 vertical TikTok reels and 21:9 anamorphic cinema. Gemini 3.1 Flash Image generates photorealistic concept frames and keyframe storyboards instantly."',
    techHighlight: 'Gemini 3.1 Flash Image • Aspect Ratio Engine (16:9, 9:16, 21:9, 1:1, 4:3)',
  },
  {
    id: 4,
    timeRange: '1:30 - 2:00',
    startSec: 90,
    endSec: 120,
    title: 'Lyria 3 Music Scoring & Spatial Audio',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    uiActions: [
      'Navigate to "Music & Audio Lab".',
      'Select "Cyberpunk Synthwave" or "Cinematic Orchestral" mood preset.',
      'Adjust duration slider to 30s and click "Generate Studio Score via Lyria 3".',
      'Press Play on the generated audio waveform player to preview the generated soundtrack.',
    ],
    voiceoverEnglish:
      '"A film is only as powerful as its score. In the Music Lab, CineFlow integrates Lyria 3 music generation to compose spatial, multi-instrumental film scores matching exact emotional beats and scene duration with real-time waveform playback."',
    techHighlight: 'Lyria 3 Music Generation • Web Audio API Synthesizer Stems',
  },
  {
    id: 5,
    timeRange: '2:00 - 2:30',
    startSec: 120,
    endSec: 150,
    title: 'Veo 3.1 Motion Synthesis & Multimodal Video Analysis',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    uiActions: [
      'Navigate to "Video & Motion Lab".',
      'Demonstrate Text-to-Video and Image-to-Video generation using Veo 3.1.',
      'Play the generated video scene in the HD player.',
      'Click "Analyze Video Content with Gemini 3.1 Pro" to show CTR virality scoring, VFX critique, and lighting assessment.',
    ],
    voiceoverEnglish:
      '"For cinematic motion, Veo 3.1 brings still concept frames to life with smooth camera moves and dynamic lighting. Then, our Gemini 3.1 Pro multimodal engine critiques composition, color grading, and projected YouTube click-through rate."',
    techHighlight: 'Veo 3.1 Video Generation • Gemini 3.1 Pro Multimodal Reasoning',
  },
  {
    id: 6,
    timeRange: '2:30 - 3:00',
    startSec: 150,
    endSec: 180,
    title: 'Producer Recharts Dashboard, Maps Scouting & Google Docs Export',
    badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    uiActions: [
      'Open "Producer Control Room" and highlight the Recharts Budget Burn Rate & Resource Allocation charts.',
      'Switch to "Location Scouting" to show Google Maps permit tracking.',
      'Click "Export Screenplay to Google Docs" in Workspace Assets.',
      'End on Submission Hub showing 100% Hackathon criteria readiness.',
    ],
    voiceoverEnglish:
      '"Producers track live burn rate with Recharts dashboards, scout real-world sets with Google Maps, sync scripts directly to Google Docs, and enforce IBM WatsonX enterprise governance. CineFlow AI: autonomous cinema production for the next generation of creators."',
    techHighlight: 'Recharts Visualizations • Google Maps Platform • Google Workspace OAuth',
  },
];

export const SubmissionHub: React.FC<SubmissionHubProps> = ({ project, onLog }) => {
  const [isGeneratingDossier, setIsGeneratingDossier] = useState(false);
  const [dossierData, setDossierData] = useState<any>(project.devpostDossier || null);
  const [copied, setCopied] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);

  // Live Rehearsal Timer State (180 seconds total)
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const activeBadge = partnerBadges[project.partnerTrack];

  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setElapsedSec((prev) => {
          const next = prev + 1;
          if (next >= 180) {
            setTimerRunning(false);
            return 180;
          }
          // Update active scene based on time
          const currentSceneIdx = SYNCHRONIZED_VIDEO_SCRIPT.findIndex(
            (s) => next >= s.startSec && next < s.endSec
          );
          if (currentSceneIdx !== -1) {
            setActiveSceneIndex(currentSceneIdx);
          }
          return next;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  const handleStartTimer = () => setTimerRunning(true);
  const handlePauseTimer = () => setTimerRunning(false);
  const handleResetTimer = () => {
    setTimerRunning(false);
    setElapsedSec(0);
    setActiveSceneIndex(0);
  };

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

  const copyFullSynchronizedScript = () => {
    let scriptText = `🎬 3-MINUTE DEVPOST DEMO VIDEO SCRIPT & ACTIONS (CINEFLOW AI)\n`;
    scriptText += `Target Video Duration: 3:00 (180 Seconds)\n`;
    scriptText += `Stack: Gemini 3.1 Flash Live, Gemini 3.1 Flash Image, Veo 3.1, Lyria 3, Gemini 3.1 Pro, Recharts\n\n`;

    SYNCHRONIZED_VIDEO_SCRIPT.forEach((scene) => {
      scriptText += `=========================================================\n`;
      scriptText += `[${scene.timeRange}] - ${scene.title.toUpperCase()}\n`;
      scriptText += `Tech Highlights: ${scene.techHighlight}\n\n`;
      scriptText += `🖥️ ON-SCREEN ACTIONS (WHAT TO CLICK/SHOW):\n`;
      scene.uiActions.forEach((act, idx) => {
        scriptText += `  ${idx + 1}. ${act}\n`;
      });
      scriptText += `\n🎙️ VOICEOVER SCRIPT (WHAT TO SAY IN ENGLISH):\n`;
      scriptText += `  ${scene.voiceoverEnglish}\n\n`;
    });

    navigator.clipboard.writeText(scriptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const copyDossierText = () => {
    if (!dossierData) return;
    const text = `# ${dossierData.projectTitle} - Devpost Submission

## Partner Track: ${dossierData.partnerTrack?.toUpperCase()}
${dossierData.summary}

## Architecture & Integration
${dossierData.architectureDescription}

## 3-Minute Synchronized Trailer Script & Demo Flow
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

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div id="submission-hub-view" className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="bg-zinc-950/90 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-md space-y-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-400" />
              <h2 className="text-xl font-black text-white uppercase tracking-tight">
                Summer Blockbuster Hackathon Submission Hub
              </h2>
            </div>
            <p className="text-xs text-white/60 mt-1 max-w-2xl leading-relaxed">
              Synchronized 3-minute video recording director suite with exact on-screen actions, English voiceover teleprompter, and instant Devpost packet compiler.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={copyFullSynchronizedScript}
              className="bg-zinc-900 border border-zinc-700 text-zinc-200 px-4 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider hover:bg-zinc-800 transition shadow flex items-center gap-2"
            >
              <Copy className="w-4 h-4 text-amber-400" />
              <span>{copied ? 'Copied Full Script!' : 'Copy Synchronized Script'}</span>
            </button>

            <button
              id="compile-devpost-dossier-btn"
              onClick={handleGenerateDossier}
              disabled={isGeneratingDossier}
              className="bg-yellow-400 text-black px-6 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-yellow-300 transition-colors shadow-lg flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
            >
              {isGeneratingDossier ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-black" />
                  <span>Compiling...</span>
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
      </div>

      {/* Synchronized 3-Minute Video Teleprompter & Recording Assistant */}
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white tracking-wide">
                3-Minute Devpost Demo Video — Synchronized Actions & Voiceover
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Follow this 1:1 timeline during screen capture to present every Gemini 3 feature seamlessly within the 3:00 Devpost limit.
            </p>
          </div>

          {/* Interactive Rehearsal Player Controls */}
          <div className="flex items-center gap-3 bg-zinc-950 p-2 rounded-2xl border border-zinc-800 self-start md:self-auto">
            <div className="flex items-center gap-2 px-3 py-1 font-mono text-sm font-bold text-white bg-zinc-900 rounded-xl border border-zinc-800">
              <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>{formatSec(elapsedSec)}</span>
              <span className="text-zinc-500 text-xs">/ 3:00</span>
            </div>

            {!timerRunning ? (
              <button
                onClick={handleStartTimer}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 text-xs font-mono font-bold transition"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Rehearse</span>
              </button>
            ) : (
              <button
                onClick={handlePauseTimer}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30 text-xs font-mono font-bold transition"
              >
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Pause</span>
              </button>
            )}

            <button
              onClick={handleResetTimer}
              title="Reset Rehearsal Timer"
              className="p-1.5 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white transition border border-zinc-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Timeline Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span>Video Timeline Progress</span>
            <span>{Math.round((elapsedSec / 180) * 100)}% ({180 - elapsedSec}s remaining)</span>
          </div>
          <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 flex">
            {SYNCHRONIZED_VIDEO_SCRIPT.map((scene, i) => {
              const isPassed = elapsedSec >= scene.endSec;
              const isCurrent = elapsedSec >= scene.startSec && elapsedSec < scene.endSec;
              return (
                <div
                  key={scene.id}
                  onClick={() => {
                    setElapsedSec(scene.startSec);
                    setActiveSceneIndex(i);
                  }}
                  className={`h-full flex-1 border-r border-zinc-900 cursor-pointer transition-colors ${
                    isPassed
                      ? 'bg-emerald-500'
                      : isCurrent
                      ? 'bg-amber-400 animate-pulse'
                      : 'bg-zinc-800 hover:bg-zinc-700'
                  }`}
                  title={`${scene.timeRange}: ${scene.title}`}
                />
              );
            })}
          </div>
        </div>

        {/* Synchronized Scenes Stepper / Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {SYNCHRONIZED_VIDEO_SCRIPT.map((scene, idx) => {
            const isSelected = activeSceneIndex === idx;
            const isCurrentInTimer = elapsedSec >= scene.startSec && elapsedSec < scene.endSec;

            return (
              <div
                key={scene.id}
                onClick={() => setActiveSceneIndex(idx)}
                className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2.5 ${
                  isSelected || isCurrentInTimer
                    ? 'bg-zinc-950 border-amber-400/80 shadow-lg ring-1 ring-amber-400/30'
                    : 'bg-zinc-950/60 border-zinc-800/80 hover:border-zinc-700 opacity-80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${scene.badgeColor}`}>
                    {scene.timeRange}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400">Scene {scene.id}/6</span>
                </div>

                <h4 className="text-xs font-bold text-white line-clamp-1">{scene.title}</h4>

                <p className="text-[11px] text-zinc-300 font-sans line-clamp-2 italic">
                  "{scene.voiceoverEnglish}"
                </p>

                <div className="text-[10px] font-mono text-amber-400/90 truncate">
                  ⚡ {scene.techHighlight}
                </div>
              </div>
            );
          })}
        </div>

        {/* Focused Active Scene Detailed Breakdown */}
        {SYNCHRONIZED_VIDEO_SCRIPT[activeSceneIndex] && (
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-mono font-bold px-2.5 py-1 rounded border ${SYNCHRONIZED_VIDEO_SCRIPT[activeSceneIndex].badgeColor}`}
                >
                  {SYNCHRONIZED_VIDEO_SCRIPT[activeSceneIndex].timeRange}
                </span>
                <h4 className="text-sm font-bold text-white">
                  {SYNCHRONIZED_VIDEO_SCRIPT[activeSceneIndex].title}
                </h4>
              </div>

              <span className="text-xs font-mono text-cyan-400">
                Model: {SYNCHRONIZED_VIDEO_SCRIPT[activeSceneIndex].techHighlight}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Left: UI Actions to Perform */}
              <div className="space-y-2 bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-400">
                  <Monitor className="w-4 h-4" />
                  <span>WHAT TO DO ON SCREEN (UI ACTIONS):</span>
                </div>
                <ul className="space-y-2 text-xs text-zinc-200 font-mono">
                  {SYNCHRONIZED_VIDEO_SCRIPT[activeSceneIndex].uiActions.map((action, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 flex items-center justify-center shrink-0 text-[10px] font-bold mt-0.5">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{action}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right: English Voiceover to Speak */}
              <div className="space-y-2 bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-400">
                  <Mic className="w-4 h-4" />
                  <span>WHAT TO SAY IN VOICEOVER (ENGLISH SCRIPT):</span>
                </div>
                <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800 text-xs font-sans text-amber-200 leading-relaxed italic">
                  {SYNCHRONIZED_VIDEO_SCRIPT[activeSceneIndex].voiceoverEnglish}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recording Checklist & Hackathon Criteria */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Screen Recording Setup Checklist */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-3 shadow-lg">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
            <CheckSquare className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Video Recording Best Practices</h3>
          </div>

          <div className="space-y-2.5 text-xs font-mono text-zinc-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Target 1080p (1920x1080) at 60fps in dark mode</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Keep total runtime strictly under 3 minutes (180s)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Upload to YouTube as Public or Unlisted with HD processing</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Include the live Cloud Run URL in the Devpost submission</span>
            </div>
          </div>
        </div>

        {/* Hackathon Criteria Checklist */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-3 shadow-lg">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Hackathon Criteria Verification</h3>
          </div>

          <div className="space-y-2.5 text-xs text-zinc-300">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Gemini 3 Suite:</span> Gemini 3.1 Live, 3.1 Flash Image, 3.1 Pro, Veo 3.1 & Lyria 3
              </div>
            </div>

            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Partner Track:</span> {activeBadge.name} Track Active
              </div>
            </div>

            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Analytics:</span> Recharts Budget Burn Rate & Resource Allocation
              </div>
            </div>

            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">License:</span> Apache 2.0 Open Source verified
              </div>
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
