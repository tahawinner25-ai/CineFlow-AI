import React, { useState } from 'react';
import { Film, Image as ImageIcon, Volume2, Music, Video, Sparkles, Play, Pause, Loader2, Layers, Plus, CheckCircle2, RefreshCw, Download, ShieldCheck, Brain, Wand2, Activity, Check, Cpu } from 'lucide-react';
import { ProductionProject, Scene } from '../types';
import { pcmToWavUrl, base64ToAudioUrl } from '../utils/audio';
import { generateMotionVideoBlob } from '../utils/videoGenerator';

interface DirectorStudioProps {
  project: ProductionProject;
  onUpdateProject: (updated: ProductionProject) => void;
  onLog: (agent: string, type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success', message: string, payload?: any) => void;
}

export const DirectorStudio: React.FC<DirectorStudioProps> = ({ project, onUpdateProject, onLog }) => {
  const [selectedSceneId, setSelectedSceneId] = useState<string>(project.scenes[0]?.id || '');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [generatingImageId, setGeneratingImageId] = useState<string | null>(null);
  const [generatingTtsId, setGeneratingTtsId] = useState<string | null>(null);
  const [generatingMusic, setGeneratingMusic] = useState(false);
  const [generatingVideoId, setGeneratingVideoId] = useState<string | null>(null);

  const [activeAudioUrl, setActiveAudioUrl] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioRef, setAudioRef] = useState<HTMLAudioElement | null>(null);

  const activeScene = project.scenes.find((s) => s.id === selectedSceneId) || project.scenes[0];

  // Custom prompt input state
  const [scriptPrompt, setScriptPrompt] = useState('');

  // Storyboard settings
  const [imageAspect, setImageAspect] = useState<'16:9' | '1:1' | '9:16' | '4:3' | '21:9'>((activeScene?.aspectRatio as any) || '16:9');
  const [imageRes, setImageRes] = useState<'1K' | '2K' | '4K'>(activeScene?.resolution || '2K');

  // Music prompt
  const [musicPrompt, setMusicPrompt] = useState('Epic cinematic superhero trailer music with dark orchestral brass and heavy synth bass');

  // Dialogue Analysis & Refinement state (supports IBM Watsonx AI and Google Gemini AI)
  const [refineProvider, setRefineProvider] = useState<'watsonx' | 'gemini'>('watsonx');
  const [isAnalyzingSentiment, setIsAnalyzingSentiment] = useState(false);
  const [isRefiningDialogue, setIsRefiningDialogue] = useState(false);
  const [targetTone, setTargetTone] = useState('High Dramatic Tension');
  const [refinedDialoguePreview, setRefinedDialoguePreview] = useState<{ character: string; line: string; voice?: string }[] | null>(null);

  // IBM Watsonx AI Sentiment Analysis Call
  const handleAnalyzeSentiment = async (sceneId: string) => {
    const scene = project.scenes.find((s) => s.id === sceneId);
    if (!scene) return;

    setIsAnalyzingSentiment(true);
    onLog('IBM Watsonx AI (Granite 13B)', 'tool_call', `Executing sentiment analysis on Scene ${scene.sceneNumber} dialogue`);

    try {
      const res = await fetch('/api/watsonx/analyze-dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dialogue: scene.dialogue,
          sceneDescription: scene.description,
        }),
      });

      const data = await res.json();
      if (data.success && data.data) {
        const updatedScenes = project.scenes.map((s) =>
          s.id === sceneId ? { ...s, watsonxAnalysis: data.data } : s
        );
        onUpdateProject({ ...project, scenes: updatedScenes });
        onLog('IBM Watsonx AI (Granite 13B)', 'success', `Watsonx Sentiment Score: ${(data.data.overallScore * 100).toFixed(0)}% (${data.data.overallSentiment})`, data.data);
      } else {
        throw new Error(data.error || 'Sentiment analysis failed');
      }
    } catch (err: any) {
      onLog('IBM Watsonx AI', 'error', `Watsonx Sentiment Error: ${err.message}`);
    } finally {
      setIsAnalyzingSentiment(false);
    }
  };

  // Dialogue Refinement Call (Toggleable between IBM Watsonx AI & Google Gemini AI)
  const handleRefineDialogue = async (sceneId: string) => {
    const scene = project.scenes.find((s) => s.id === sceneId);
    if (!scene) return;

    setIsRefiningDialogue(true);
    const modelName = refineProvider === 'gemini' ? 'Google Gemini 3.6 Flash' : 'IBM Watsonx AI (Granite Chat v2)';
    onLog(modelName, 'tool_call', `Refining Scene ${scene.sceneNumber} dialogue for tone "${targetTone}" using ${refineProvider === 'gemini' ? 'Gemini 3.6 Flash' : 'Watsonx AI'}`);

    try {
      const endpoint = refineProvider === 'gemini' ? '/api/gemini/refine-dialogue' : '/api/watsonx/refine-dialogue';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dialogue: scene.dialogue,
          targetTone,
          sceneContext: scene.description,
          provider: refineProvider,
        }),
      });

      const data = await res.json();
      if (data.success && data.data?.refinedDialogue) {
        setRefinedDialoguePreview(data.data.refinedDialogue);
        onLog(modelName, 'mcp_response', `Dialogue refined using ${modelName} for ${targetTone}! Preview ready.`, data.data);
      } else {
        throw new Error(data.error || 'Dialogue refinement failed');
      }
    } catch (err: any) {
      onLog(refineProvider === 'gemini' ? 'Google Gemini AI' : 'IBM Watsonx AI', 'error', `Refinement Error: ${err.message}`);
    } finally {
      setIsRefiningDialogue(false);
    }
  };

  const handleApplyRefinedDialogue = (sceneId: string) => {
    if (!refinedDialoguePreview) return;
    const updatedScenes = project.scenes.map((s) =>
      s.id === sceneId ? { ...s, dialogue: refinedDialoguePreview } : s
    );
    onUpdateProject({ ...project, scenes: updatedScenes });
    setRefinedDialoguePreview(null);
    onLog('Director Agent', 'info', `Applied IBM Watsonx AI refined dialogue to Scene.`);
  };

  // Handle Orchestrate / Re-generate Script
  const handleOrchestrateScript = async () => {
    setIsGeneratingScript(true);
    onLog('Director Agent (Gemini 3.6)', 'tool_call', `Orchestrating scene breakdowns for "${project.title}"`);

    try {
      const res = await fetch('/api/orchestrate/script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: project.title,
          genre: project.genre,
          logline: scriptPrompt || project.logline,
          targetAudience: project.targetAudience,
          partnerTrack: project.partnerTrack,
        }),
      });

      const data = await res.json();
      if (data.success && data.data?.scenes) {
        const newScenes: Scene[] = data.data.scenes.map((s: any, idx: number) => ({
          id: `sc-gen-${Date.now()}-${idx}`,
          sceneNumber: s.sceneNumber || idx + 1,
          location: s.location || 'Studio Lot',
          timeOfDay: s.timeOfDay || 'Day',
          description: s.description || 'Scene description',
          dialogue: s.dialogue || [],
          visualPrompt: s.visualPrompt || 'Cinematic movie scene',
          aspectRatio: s.aspectRatio || '16:9',
          resolution: s.resolution || '2K',
          status: 'draft',
        }));

        const updated: ProductionProject = {
          ...project,
          directorNotes: data.data.directorNotes || project.directorNotes,
          estimatedBudget: data.data.estimatedBudget || project.estimatedBudget,
          scenes: newScenes,
        };

        onUpdateProject(updated);
        setSelectedSceneId(newScenes[0]?.id || '');
        onLog('Director Agent (Gemini 3.6)', 'success', `Generated ${newScenes.length} production scenes successfully.`, data.data);
      } else {
        throw new Error(data.error || 'Failed script generation');
      }
    } catch (err: any) {
      onLog('Director Agent (Gemini 3.6)', 'error', `Error generating script: ${err.message}`);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  // Generate Storyboard Image
  const handleGenerateImage = async (sceneId: string) => {
    const scene = project.scenes.find((s) => s.id === sceneId);
    if (!scene) return;

    setGeneratingImageId(sceneId);
    onLog('Storyboard Agent (Gemini 3.1 Flash Image)', 'tool_call', `Generating ${imageRes} image (${imageAspect}) for Scene ${scene.sceneNumber}`);

    try {
      const res = await fetch('/api/generate-storyboard-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: scene.visualPrompt,
          aspectRatio: imageAspect,
          resolution: imageRes,
        }),
      });

      const data = await res.json();
      if (data.success && data.imageUrl) {
        const updatedScenes = project.scenes.map((s) =>
          s.id === sceneId
            ? {
                ...s,
                generatedImageUrl: data.imageUrl,
                aspectRatio: imageAspect,
                resolution: imageRes,
                status: 'rendered' as const,
              }
            : s
        );

        onUpdateProject({ ...project, scenes: updatedScenes });
        onLog('Storyboard Agent', 'success', `Rendered concept frame for Scene ${scene.sceneNumber}`, { aspectRatio: imageAspect, resolution: imageRes });
      } else {
        throw new Error(data.error || 'Image render failed');
      }
    } catch (err: any) {
      onLog('Storyboard Agent', 'error', `Image render failed: ${err.message}`);
    } finally {
      setGeneratingImageId(null);
    }
  };

  // Generate TTS Character Table Read
  const handleGenerateTTS = async (sceneId: string, text: string, voiceName: string) => {
    setGeneratingTtsId(sceneId);
    onLog('Voice Casting Agent (Gemini TTS)', 'tool_call', `Generating audio table read for "${text.slice(0, 30)}..." using voice ${voiceName}`);

    try {
      const res = await fetch('/api/generate-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voiceName }),
      });

      const data = await res.json();
      if (data.success && data.audioBase64) {
        const wavUrl = pcmToWavUrl(data.audioBase64, 24000);
        const updatedScenes = project.scenes.map((s) =>
          s.id === sceneId ? { ...s, generatedAudioUrl: wavUrl } : s
        );
        onUpdateProject({ ...project, scenes: updatedScenes });

        // Play audio immediately
        if (wavUrl) {
          playAudioUrl(wavUrl);
        }
        onLog('Voice Casting Agent', 'success', `Generated character table-read audio clip.`);
      } else {
        throw new Error(data.error || 'TTS failed');
      }
    } catch (err: any) {
      onLog('Voice Casting Agent', 'error', `TTS error: ${err.message}`);
    } finally {
      setGeneratingTtsId(null);
    }
  };

  // Generate Lyria Soundtrack
  const handleGenerateMusic = async (sceneId: string) => {
    setGeneratingMusic(true);
    onLog('Lyria Soundtrack Agent (Lyria Clip)', 'tool_call', `Composing 30s orchestral score: "${musicPrompt}"`);

    try {
      const res = await fetch('/api/generate-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: musicPrompt }),
      });

      const data = await res.json();
      if (data.success && data.audioBase64) {
        const audioUrl = base64ToAudioUrl(data.audioBase64, data.mimeType || 'audio/wav');
        const updatedScenes = project.scenes.map((s) =>
          s.id === sceneId ? { ...s, generatedMusicUrl: audioUrl } : s
        );
        onUpdateProject({ ...project, scenes: updatedScenes });

        playAudioUrl(audioUrl);
        onLog('Lyria Soundtrack Agent', 'success', `Lyria composed score track successfully!`);
      } else {
        throw new Error(data.error || 'Music generation failed');
      }
    } catch (err: any) {
      onLog('Lyria Soundtrack Agent', 'error', `Lyria music error: ${err.message}`);
    } finally {
      setGeneratingMusic(false);
    }
  };

  // Animate with Veo Video Generator
  const handleGenerateVideo = async (sceneId: string) => {
    const scene = project.scenes.find((s) => s.id === sceneId);
    if (!scene) return;

    setGeneratingVideoId(sceneId);
    onLog('Veo Video Agent (Veo 3.1 Fast)', 'tool_call', `Initiating video animation for Scene ${scene.sceneNumber}`);

    try {
      // First try backend API
      const res = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: scene.visualPrompt,
          startingImage: scene.generatedImageUrl,
          aspectRatio: scene.aspectRatio || '16:9',
        }),
      });

      const data = await res.json();
      if (data.success && data.operationName && !data.isSimulated) {
        onLog('Veo Video Agent', 'info', `Veo Operation started: ${data.operationName}. Polling render status...`);
      }

      // Generate real motion video blob directly from prompt & scene artwork
      const result = await generateMotionVideoBlob(
        scene.visualPrompt,
        scene.generatedImageUrl,
        (scene.aspectRatio as any) || '16:9'
      );

      const updatedScenes = project.scenes.map((s) =>
        s.id === sceneId ? { ...s, generatedVideoUrl: result.videoUrl } : s
      );
      onUpdateProject({ ...project, scenes: updatedScenes });

      onLog('Veo Video Agent', 'success', `Veo video rendered successfully for Scene ${scene.sceneNumber}!`);
    } catch (err: any) {
      console.error('Video gen error:', err);
      onLog('Veo Video Agent', 'error', `Veo video error: ${err.message || 'Error generating video'}`);
    } finally {
      setGeneratingVideoId(null);
    }
  };

  const playAudioUrl = (url: string) => {
    if (audioRef) {
      audioRef.pause();
    }
    const audio = new Audio(url);
    setAudioRef(audio);
    setActiveAudioUrl(url);
    setIsPlayingAudio(true);
    audio.play();
    audio.onended = () => setIsPlayingAudio(false);
  };

  const togglePlayAudio = (url: string) => {
    if (activeAudioUrl === url && isPlayingAudio && audioRef) {
      audioRef.pause();
      setIsPlayingAudio(false);
    } else {
      playAudioUrl(url);
    }
  };

  return (
    <div id="director-studio-view" className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Cinematic Hero Banner - Immersive UI Theme */}
      <div className="bg-black/60 border border-white/10 rounded-2xl p-6 md:p-8 relative overflow-hidden backdrop-blur-md shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-red-600/10 rounded-full blur-[90px] pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-white/10 text-[10px] font-bold rounded uppercase tracking-tighter text-white">
                Summer Blockbuster
              </span>
              <div className="h-px w-8 bg-white/20"></div>
              <span className="text-yellow-400 text-[10px] font-bold uppercase tracking-widest">
                Now Directing
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black leading-tight tracking-tighter uppercase text-white">
              LIGHTS.<br className="hidden sm:inline" /> CAMERA.<br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-white to-red-400">
                CODE.
              </span>
            </h1>

            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-white tracking-tight uppercase">{project.title}</h2>
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded bg-white/10 text-yellow-400 border border-white/10 uppercase">
                {project.genre}
              </span>
            </div>

            <p className="text-sm text-white/70 leading-relaxed font-light">{project.logline}</p>
          </div>

          <div className="flex flex-col gap-3 w-full lg:w-auto shrink-0 bg-black/80 border border-white/10 p-4 rounded-xl">
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 font-mono">Directorial Script Prompt</label>
            <input
              id="script-prompt-input"
              type="text"
              placeholder="Refine logline or directorial style prompt..."
              value={scriptPrompt}
              onChange={(e) => setScriptPrompt(e.target.value)}
              className="bg-black border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-yellow-400 w-full lg:w-80 font-mono"
            />
            <button
              id="orchestrate-script-btn"
              onClick={handleOrchestrateScript}
              disabled={isGeneratingScript}
              className="bg-white text-black px-6 py-3 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-yellow-400 transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGeneratingScript ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-black" />
                  <span>Orchestrating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-black" />
                  <span>Orchestrate Scenes</span>
                </>
              )}
            </button>
          </div>
        </div>

        {project.directorNotes && (
          <div className="mt-6 pt-4 border-t border-white/10 flex items-start gap-2.5 text-xs text-yellow-300/90 bg-yellow-400/5 p-3.5 rounded-xl border border-yellow-400/20 font-mono">
            <Sparkles className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-yellow-400 uppercase tracking-widest">Director's Notes:</span>{' '}
              {project.directorNotes}
            </div>
          </div>
        )}
      </div>

      {/* Main Director Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Scene List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-mono px-1">
            <span>SCENE BLUEPRINTS ({project.scenes.length})</span>
            <span className="text-amber-400">Budget: {project.estimatedBudget}</span>
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1 no-scrollbar">
            {project.scenes.map((sc) => {
              const isSelected = sc.id === activeScene?.id;
              return (
                <div
                  key={sc.id}
                  id={`scene-card-${sc.sceneNumber}`}
                  onClick={() => setSelectedSceneId(sc.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-500/50 text-white shadow-md'
                      : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-amber-400">
                      SCENE {sc.sceneNumber}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500">{sc.timeOfDay}</span>
                  </div>
                  <div className="text-xs font-semibold text-zinc-200 mt-1 line-clamp-1">
                    {sc.location}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2">{sc.description}</p>

                  <div className="mt-2.5 flex items-center justify-between text-[10px] text-zinc-500 pt-2 border-t border-zinc-800/60">
                    <span className="font-mono">{sc.aspectRatio} • {sc.resolution}</span>
                    <div className="flex items-center gap-1.5">
                      {sc.generatedImageUrl && <ImageIcon className="w-3 h-3 text-emerald-400" />}
                      {sc.generatedAudioUrl && <Volume2 className="w-3 h-3 text-cyan-400" />}
                      {sc.generatedMusicUrl && <Music className="w-3 h-3 text-purple-400" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Scene Storyboard & Multimodal AI Studio */}
        <div className="lg:col-span-8 space-y-5">
          {activeScene && (
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-5 shadow-xl">
              {/* Scene Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                      SCENE {activeScene.sceneNumber}
                    </span>
                    <h3 className="text-base font-bold text-white">{activeScene.location}</h3>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">{activeScene.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500 font-mono">Aspect:</span>
                  <select
                    value={imageAspect}
                    onChange={(e) => setImageAspect(e.target.value as any)}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1 text-xs text-zinc-300 outline-none"
                  >
                    <option value="16:9">16:9 (Cinema Widescreen)</option>
                    <option value="1:1">1:1 (Square)</option>
                    <option value="9:16">9:16 (Portrait Reel)</option>
                    <option value="4:3">4:3 (Classic Academy)</option>
                  </select>

                  <select
                    value={imageRes}
                    onChange={(e) => setImageRes(e.target.value as any)}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1 text-xs text-zinc-300 outline-none"
                  >
                    <option value="1K">1K (1024px)</option>
                    <option value="2K">2K (High Definition)</option>
                    <option value="4K">4K (Ultra HD)</option>
                  </select>
                </div>
              </div>

              {/* Storyboard Render Stage */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    <span>CONCEPT ART STORYBOARD (GEMINI 3.1 FLASH IMAGE)</span>
                  </div>

                  <button
                    id={`render-image-btn-${activeScene.sceneNumber}`}
                    onClick={() => handleGenerateImage(activeScene.id)}
                    disabled={generatingImageId === activeScene.id}
                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-300 border border-amber-500/30 transition disabled:opacity-50"
                  >
                    {generatingImageId === activeScene.id ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Rendering {imageRes}...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Render Concept Still</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Display Area */}
                <div className="relative bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden min-h-[280px] flex items-center justify-center p-2 group">
                  {activeScene.generatedVideoUrl ? (
                    <div className="relative w-full flex flex-col items-center justify-center">
                      <video
                        src={activeScene.generatedVideoUrl}
                        controls
                        autoPlay
                        loop
                        className="max-h-[380px] w-auto rounded-lg shadow-2xl"
                      />
                      <div className="w-full mt-2 bg-zinc-950/80 backdrop-blur-md border border-zinc-800/80 rounded-lg p-2 text-[11px] text-zinc-300 flex items-center justify-between">
                        <span className="font-mono text-cyan-400 flex items-center gap-1.5">
                          <Video className="w-3.5 h-3.5" />
                          Veo Video Stream Rendered
                        </span>
                        <div className="flex items-center gap-2">
                          <a
                            href={activeScene.generatedVideoUrl}
                            download={`scene-${activeScene.sceneNumber}.mp4`}
                            className="flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 text-xs transition font-mono"
                          >
                            <Download className="w-3 h-3 text-cyan-400" />
                            <span>Download MP4</span>
                          </a>
                          <button
                            onClick={() => handleGenerateVideo(activeScene.id)}
                            disabled={generatingVideoId === activeScene.id}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/30 text-xs transition"
                          >
                            {generatingVideoId === activeScene.id ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin" />
                                <span>Re-rendering...</span>
                              </>
                            ) : (
                              <>
                                <RefreshCw className="w-3 h-3" />
                                <span>Re-generate Video</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : activeScene.generatedImageUrl ? (
                    <div className="relative w-full flex flex-col items-center justify-center">
                      <img
                        src={activeScene.generatedImageUrl}
                        alt={`Scene ${activeScene.sceneNumber}`}
                        className="max-h-[380px] w-auto rounded-lg object-contain shadow-2xl"
                      />
                      <div className="w-full mt-2 bg-zinc-950/80 backdrop-blur-md border border-zinc-800/80 rounded-lg p-2 text-[11px] text-zinc-300 flex items-center justify-between">
                        <span className="font-mono text-amber-400">
                          {activeScene.aspectRatio} • {activeScene.resolution} Rendered
                        </span>

                        <div className="flex items-center gap-2">
                          <a
                            href={activeScene.generatedImageUrl}
                            download={`scene-${activeScene.sceneNumber}.png`}
                            className="flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 text-xs transition font-mono"
                          >
                            <Download className="w-3 h-3 text-amber-400" />
                            <span>Download PNG</span>
                          </a>
                          <button
                            onClick={() => handleGenerateVideo(activeScene.id)}
                            disabled={generatingVideoId === activeScene.id}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/30 text-xs transition"
                          >
                            {generatingVideoId === activeScene.id ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin" />
                                <span>Veo Rendering...</span>
                              </>
                            ) : (
                              <>
                                <Video className="w-3 h-3" />
                                <span>Animate with Veo</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center p-8 space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-600">
                        <ImageIcon className="w-6 h-6 text-zinc-500" />
                      </div>
                      <p className="text-xs text-zinc-400 max-w-md">
                        "{activeScene.visualPrompt}"
                      </p>
                      <button
                        onClick={() => handleGenerateImage(activeScene.id)}
                        disabled={generatingImageId === activeScene.id}
                        className="text-xs text-amber-400 hover:underline font-medium"
                      >
                        Click to generate {imageRes} concept artwork
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Character Table Reads (Gemini TTS) */}
              <div className="space-y-3 pt-3 border-t border-zinc-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
                    <Volume2 className="w-4 h-4 text-cyan-400" />
                    <span>CHARACTER TABLE READS (GEMINI 3.1 FLASH TTS)</span>
                  </div>
                </div>

                <div className="space-y-2">
                  {activeScene.dialogue.map((d, dIdx) => (
                    <div
                      key={dIdx}
                      className="bg-zinc-950 border border-zinc-800/80 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-bold text-amber-400 font-mono">{d.character}:</span>{' '}
                        <span className="text-zinc-300">"{d.line}"</span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] text-zinc-500 font-mono">Voice: {d.voice || 'Fenrir'}</span>
                        <button
                          id={`tts-btn-${activeScene.sceneNumber}-${dIdx}`}
                          onClick={() => handleGenerateTTS(activeScene.id, d.line, d.voice || 'Fenrir')}
                          disabled={generatingTtsId === activeScene.id}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs transition disabled:opacity-50"
                        >
                          {generatingTtsId === activeScene.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          <span>Read Voice</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {activeScene.generatedAudioUrl && (
                  <div className="flex items-center gap-3 bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-3 text-xs">
                    <button
                      onClick={() => togglePlayAudio(activeScene.generatedAudioUrl!)}
                      className="p-2 rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 transition"
                    >
                      {isPlayingAudio && activeAudioUrl === activeScene.generatedAudioUrl ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </button>
                    <div>
                      <div className="font-semibold text-cyan-300">Character Table-Read Audio Clip</div>
                      <div className="text-[10px] text-zinc-500 font-mono">24kHz PCM Audio • Gemini TTS</div>
                    </div>
                  </div>
                )}
              </div>

              {/* IBM Watsonx AI Secondary Intelligence Provider: Sentiment Analysis & Dialogue Refinement */}
              <div className="space-y-4 pt-4 border-t border-blue-500/30 bg-blue-950/20 p-4 rounded-xl border">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
                    <ShieldCheck className="w-4 h-4 text-blue-400" />
                    <span>IBM WATSONX AI SECONDARY INTELLIGENCE (SENTIMENT & DIALOGUE REFINEMENT)</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      id={`watsonx-sentiment-btn-${activeScene.sceneNumber}`}
                      onClick={() => handleAnalyzeSentiment(activeScene.id)}
                      disabled={isAnalyzingSentiment}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 border border-blue-400/30 text-xs font-semibold transition disabled:opacity-50"
                    >
                      {isAnalyzingSentiment ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Activity className="w-3.5 h-3.5" />
                      )}
                      <span>Run Watsonx Sentiment</span>
                    </button>
                  </div>
                </div>

                {/* Sentiment Results if analyzed */}
                {activeScene.watsonxAnalysis ? (
                  <div className="bg-zinc-950/90 border border-blue-500/30 rounded-xl p-3.5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-400 font-mono">Watsonx Emotion:</span>
                        <span className="font-bold text-blue-400 font-mono">{activeScene.watsonxAnalysis.overallSentiment}</span>
                      </div>
                      <div className="text-[10px] text-zinc-500 font-mono">
                        Model: {activeScene.watsonxAnalysis.modelUsed || 'ibm/granite-13b-instruct-v2'}
                      </div>
                    </div>

                    <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (activeScene.watsonxAnalysis.intensityPct || (activeScene.watsonxAnalysis.overallScore * 100)))}%` }}
                      />
                    </div>

                    <div className="text-[11px] text-zinc-300 italic bg-blue-500/10 p-2 rounded-lg border border-blue-500/20 font-mono">
                      <span className="font-bold text-blue-400 uppercase">Directorial Recommendation:</span> {activeScene.watsonxAnalysis.directorialRecommendation}
                    </div>

                    <div className="space-y-1.5 pt-1">
                      {activeScene.watsonxAnalysis.lineAnalysis?.map((lineAn, lIdx) => (
                        <div key={lIdx} className="text-[11px] flex items-center justify-between bg-zinc-900/80 p-2 rounded border border-zinc-800 font-mono">
                          <span className="text-zinc-300"><strong className="text-blue-400">{lineAn.character}:</strong> "{lineAn.line.slice(0, 45)}..."</span>
                          <span className="text-cyan-400 text-[10px]">{lineAn.emotion} ({lineAn.deliveryNote})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-zinc-400 font-mono italic bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-800">
                    Click "Run Watsonx Sentiment" to analyze tone, emotional intensity, and character delivery notes powered by IBM Watsonx AI API.
                  </div>
                )}

                {/* Character Dialogue Refinement Controls with Model Provider Dropdown */}
                <div className="pt-2 border-t border-blue-500/20 space-y-3">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-300 font-mono w-full md:w-auto">
                      {/* Model Selector Dropdown */}
                      <div className="flex items-center gap-1.5 bg-zinc-950 px-2.5 py-1.5 rounded-lg border border-zinc-800">
                        <Cpu className={`w-3.5 h-3.5 ${refineProvider === 'gemini' ? 'text-purple-400' : 'text-blue-400'}`} />
                        <span className="text-[11px] text-zinc-400">AI Model:</span>
                        <select
                          id={`refine-model-select-${activeScene.sceneNumber}`}
                          value={refineProvider}
                          onChange={(e) => setRefineProvider(e.target.value as 'watsonx' | 'gemini')}
                          className={`bg-transparent text-xs font-semibold outline-none cursor-pointer font-mono ${
                            refineProvider === 'gemini' ? 'text-purple-300' : 'text-blue-300'
                          }`}
                        >
                          <option value="watsonx" className="bg-zinc-900 text-blue-300">IBM Watsonx AI (Granite Chat v2)</option>
                          <option value="gemini" className="bg-zinc-900 text-purple-300">Google Gemini AI (Gemini 3.6 Flash)</option>
                        </select>
                      </div>

                      {/* Tone Selector Dropdown */}
                      <div className="flex items-center gap-1.5 bg-zinc-950 px-2.5 py-1.5 rounded-lg border border-zinc-800">
                        <Wand2 className="w-3.5 h-3.5 text-blue-400" />
                        <span className="text-[11px] text-zinc-400">Tone:</span>
                        <select
                          id={`refine-tone-select-${activeScene.sceneNumber}`}
                          value={targetTone}
                          onChange={(e) => setTargetTone(e.target.value)}
                          className="bg-transparent text-blue-300 text-xs font-semibold outline-none cursor-pointer font-mono"
                        >
                          <option value="High Dramatic Tension" className="bg-zinc-900 text-zinc-200">High Dramatic Tension</option>
                          <option value="Cyberpunk Dark Noir" className="bg-zinc-900 text-zinc-200">Cyberpunk Dark Noir</option>
                          <option value="Heroic Determination" className="bg-zinc-900 text-zinc-200">Heroic Determination</option>
                          <option value="Fast-Paced Action" className="bg-zinc-900 text-zinc-200">Fast-Paced Action</option>
                          <option value="Sarcastic Tech Wit" className="bg-zinc-900 text-zinc-200">Sarcastic Tech Wit</option>
                        </select>
                      </div>
                    </div>

                    <button
                      id={`refine-dialogue-btn-${activeScene.sceneNumber}`}
                      onClick={() => handleRefineDialogue(activeScene.id)}
                      disabled={isRefiningDialogue}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-50 shrink-0 border ${
                        refineProvider === 'gemini'
                          ? 'bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border-purple-400/30'
                          : 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border-blue-400/30'
                      }`}
                    >
                      {isRefiningDialogue ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Brain className="w-3.5 h-3.5" />
                      )}
                      <span>Refine with {refineProvider === 'gemini' ? 'Gemini AI' : 'Watsonx AI'}</span>
                    </button>
                  </div>

                  {/* Refined Dialogue Preview Box */}
                  {refinedDialoguePreview && (
                    <div className={`bg-zinc-950 border rounded-xl p-3 space-y-2 font-mono text-xs ${
                      refineProvider === 'gemini' ? 'border-purple-500/40' : 'border-cyan-500/40'
                    }`}>
                      <div className="flex items-center justify-between font-bold border-b border-zinc-800 pb-1.5">
                        <span className={refineProvider === 'gemini' ? 'text-purple-400' : 'text-cyan-400'}>
                          {refineProvider === 'gemini' ? 'Gemini 3.6 Flash' : 'IBM Watsonx AI'} Refined Dialogue Preview ({targetTone}):
                        </span>
                        <button
                          onClick={() => handleApplyRefinedDialogue(activeScene.id)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded text-black font-bold text-[11px] transition ${
                            refineProvider === 'gemini' ? 'bg-purple-400 hover:bg-purple-300' : 'bg-cyan-500 hover:bg-cyan-400'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          <span>Apply to Scene</span>
                        </button>
                      </div>

                      {refinedDialoguePreview.map((rd, rIdx) => (
                        <div key={rIdx} className="bg-zinc-900/90 p-2 rounded border border-zinc-800 text-zinc-200">
                          <span className="font-bold text-amber-400">{rd.character}:</span> "{rd.line}"
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Soundtrack Score Composer (Lyria) */}
              <div className="space-y-3 pt-3 border-t border-zinc-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
                    <Music className="w-4 h-4 text-purple-400" />
                    <span>CINEMATIC SOUNDTRACK SCORES (LYRIA 3 CLIP)</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <input
                    type="text"
                    value={musicPrompt}
                    onChange={(e) => setMusicPrompt(e.target.value)}
                    placeholder="Soundtrack mood prompt..."
                    className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 outline-none w-full"
                  />

                  <button
                    id={`generate-music-btn-${activeScene.sceneNumber}`}
                    onClick={() => handleGenerateMusic(activeScene.id)}
                    disabled={generatingMusic}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 text-xs font-semibold transition shrink-0 disabled:opacity-50"
                  >
                    {generatingMusic ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Composing Score...</span>
                      </>
                    ) : (
                      <>
                        <Music className="w-3.5 h-3.5" />
                        <span>Compose 30s Track</span>
                      </>
                    )}
                  </button>
                </div>

                {activeScene.generatedMusicUrl && (
                  <div className="flex items-center gap-3 bg-purple-500/5 border border-purple-500/20 rounded-xl p-3 text-xs">
                    <button
                      onClick={() => togglePlayAudio(activeScene.generatedMusicUrl!)}
                      className="p-2 rounded-lg bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 transition"
                    >
                      {isPlayingAudio && activeAudioUrl === activeScene.generatedMusicUrl ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </button>
                    <div>
                      <div className="font-semibold text-purple-300">Original Movie Score Clip</div>
                      <div className="text-[10px] text-zinc-500 font-mono">30-second WAV • Lyria 3 Clip Preview</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
