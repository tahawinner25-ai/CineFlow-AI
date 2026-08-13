import React, { useState } from 'react';
import { Sparkles, Music, Upload, Play, Pause, Save, Check, Loader2, Volume2, Disc, Radio, Download } from 'lucide-react';
import { User } from 'firebase/auth';
import { saveCreationToFirestore } from '../lib/firebase';

interface MusicStudioProps {
  user: User | null;
  onLog: (agentName: string, type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success', message: string, payload?: any) => void;
}

export const MusicStudio: React.FC<MusicStudioProps> = ({ user, onLog }) => {
  const [prompt, setPrompt] = useState('Upbeat energetic YouTube intro hook with chill synth pads, crisp acoustic percussion, and catchy saxophone leads');
  const [isFullTrack, setIsFullTrack] = useState(false); // false = Lyria 3 Clip (30s), true = Lyria 3 Pro
  const [referenceImage, setReferenceImage] = useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [musicNotes, setMusicNotes] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const [isSaved, setIsSaved] = useState(false);

  const presets = [
    { label: 'YouTube Intro Lofi', prompt: 'Chill lofi hip hop beat for YouTube background music, warm vinyl crackle, mellow electric piano, soft drums' },
    { label: 'Cinematic Orchestral', prompt: 'Epic blockbuster movie trailer music build-up, massive brass, driving strings, thunderous cinematic percussion' },
    { label: 'Cyberpunk Synthwave', prompt: 'Heavy energetic synthwave track for gaming channel, pulsating bassline, 80s arpeggiated synths, driving beat' },
    { label: 'Acoustic Indie Pop', prompt: 'Upbeat acoustic guitar strumming with cheerful ukulele, light handclaps, feel-good vlog background music' },
    { label: 'Trap Music Hook', prompt: 'Modern trap beat for music video, heavy 808 sub bass, fast hi-hats, ambient moody pads, catchy melody' },
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result as string);
        onLog('Music Studio', 'info', `Uploaded mood reference image: ${file.name}`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateMusic = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setAudioUrl(null);
    setMusicNotes('');
    setIsSaved(false);
    const modelName = isFullTrack ? 'Lyria 3 Pro' : 'Lyria 3 Clip (30s)';
    onLog(modelName, 'tool_call', `Generating audio track: "${prompt}"`);

    try {
      const res = await fetch('/api/generate-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          referenceImage,
          isFullTrack,
        }),
      });

      const data = await res.json();
      if (data.success && data.audioBase64) {
        // Convert base64 audio to Blob URL for web playback
        const binary = atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
        const url = URL.createObjectURL(blob);

        setAudioUrl(url);
        setMusicNotes(data.notes || 'Lyria 3 music stream synthesized successfully.');
        onLog(modelName, 'success', 'Music generated and converted to playable audio stream!');
      } else {
        throw new Error(data.error || 'Failed to generate music');
      }
    } catch (err: any) {
      console.error('Error generating music:', err);
      onLog('Music Studio', 'error', err.message || 'Music generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePlayback = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSaveToFirestore = async () => {
    if (!audioUrl || !user) return;
    try {
      await saveCreationToFirestore({
        userId: user.uid,
        type: 'music',
        title: prompt.substring(0, 40) + '...',
        prompt,
        mediaUrl: audioUrl,
      });
      setIsSaved(true);
      onLog('Firestore Database', 'success', 'Saved music track to Firestore user media library!');
    } catch (err: any) {
      console.error('Save to Firestore error:', err);
      onLog('Firestore Database', 'error', 'Failed to save to Firestore');
    }
  };

  return (
    <div id="music-studio-view" className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Banner Header */}
      <div className="bg-black/60 border border-white/10 rounded-2xl p-6 md:p-8 relative overflow-hidden backdrop-blur-md shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-red-500/20 text-red-300 border border-red-500/30 text-[10px] font-bold rounded uppercase tracking-tighter">
                Lyria 3 Clip & Lyria 3 Pro
              </span>
              <div className="h-px w-8 bg-white/20"></div>
              <span className="text-yellow-400 text-[10px] font-bold uppercase tracking-widest font-mono">
                AI Music & Soundtrack Synthesizer
              </span>
            </div>
            <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-white mt-2">
              Creator Music & Audio Lab
            </h1>
            <p className="text-xs md:text-sm text-white/70 max-w-2xl mt-1 leading-relaxed">
              Generate copyright-free background music, video intro hooks, sound effects, and full tracks for YouTube videos, podcasts, and music releases.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-black/60 border border-white/10 rounded-2xl p-6 shadow-xl space-y-5 backdrop-blur-md">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50 font-mono flex items-center gap-2">
              <Music className="w-4 h-4 text-red-400" />
              Music Composition Controls
            </h2>

            {/* Track Type Selector */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest font-mono text-white/60 mb-1.5">
                Model Duration Choice
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setIsFullTrack(false)}
                  className={`p-3 rounded-xl border text-left transition ${
                    !isFullTrack
                      ? 'bg-red-500 text-white border-red-500 font-bold'
                      : 'bg-black border-white/10 text-white/60 hover:bg-white/5'
                  }`}
                >
                  <div className="text-xs font-mono font-bold uppercase">Lyria 3 Clip</div>
                  <div className="text-[10px] opacity-80">30s Intro / Hook / Sound Effect</div>
                </button>
                <button
                  onClick={() => setIsFullTrack(true)}
                  className={`p-3 rounded-xl border text-left transition ${
                    isFullTrack
                      ? 'bg-red-500 text-white border-red-500 font-bold'
                      : 'bg-black border-white/10 text-white/60 hover:bg-white/5'
                  }`}
                >
                  <div className="text-xs font-mono font-bold uppercase">Lyria 3 Pro</div>
                  <div className="text-[10px] opacity-80">Full-Length Track</div>
                </button>
              </div>
            </div>

            {/* Prompt Input */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest font-mono text-white/60 mb-1.5">
                Music Prompt / Genre & Instruments
              </label>
              <textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Cinematic orchestral track with heavy brass and strings..."
                className="w-full bg-black border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:border-yellow-400 font-mono leading-relaxed"
              />
            </div>

            {/* Presets Chips */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest font-mono text-white/40 mb-1.5">
                Genre Presets
              </label>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((ps) => (
                  <button
                    key={ps.label}
                    onClick={() => setPrompt(ps.prompt)}
                    className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition"
                  >
                    {ps.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mood Image Reference Upload */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest font-mono text-white/60 flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-yellow-400" />
                  Mood Image Reference (Image-to-Music)
                </label>
                {referenceImage && (
                  <button onClick={() => setReferenceImage(null)} className="text-[10px] text-red-400 font-mono hover:underline">
                    Clear Image
                  </button>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="block w-full text-xs text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-white/10 file:text-white hover:file:bg-white/20 file:cursor-pointer"
              />
            </div>

            {/* Generate Action Button */}
            <button
              onClick={handleGenerateMusic}
              disabled={isGenerating || !prompt.trim()}
              className="w-full bg-white text-black py-3.5 rounded-full font-extrabold text-xs uppercase tracking-widest hover:bg-yellow-400 transition-colors shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-black" />
                  <span>Synthesizing Audio Stream...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-black" />
                  <span>Synthesize {isFullTrack ? 'Full Track' : '30s Clip'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Audio Player & Waveform Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-black/60 border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50 font-mono flex items-center gap-2">
                <Radio className="w-4 h-4 text-red-400" />
                Lyria Audio Output Player
              </h2>
              {audioUrl && user && (
                <button
                  onClick={handleSaveToFirestore}
                  disabled={isSaved}
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-xl bg-red-600/20 border border-red-500/40 text-red-300 hover:bg-red-600/30 transition disabled:opacity-50"
                >
                  {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{isSaved ? 'Saved to Library' : 'Save to Firestore'}</span>
                </button>
              )}
            </div>

            {/* Audio Wave Visualizer Box */}
            <div className="p-8 bg-black border border-white/10 rounded-xl flex flex-col items-center justify-center space-y-5 text-center">
              {audioUrl ? (
                <>
                  <audio
                    ref={audioRef}
                    src={audioUrl}
                    onEnded={() => setIsPlaying(false)}
                    className="hidden"
                  />
                  <div className="w-20 h-20 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center shadow-2xl">
                    <button
                      onClick={togglePlayback}
                      className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center hover:bg-yellow-400 transition"
                    >
                      {isPlaying ? <Pause className="w-6 h-6 fill-black" /> : <Play className="w-6 h-6 fill-black ml-0.5" />}
                    </button>
                  </div>

                  {/* Simulated Equalizer Wave */}
                  <div className="flex items-end justify-center gap-1 h-10 w-full max-w-md pt-2">
                    {[40, 70, 30, 90, 60, 100, 45, 80, 50, 95, 35, 75, 65, 85, 40].map((h, idx) => (
                      <div
                        key={idx}
                        style={{ height: isPlaying ? `${Math.max(15, Math.floor(h * Math.random()))}%` : '20%' }}
                        className={`w-2 rounded-t transition-all duration-150 ${isPlaying ? 'bg-red-500' : 'bg-white/20'}`}
                      />
                    ))}
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-bold font-mono text-white max-w-md line-clamp-1">
                      {prompt}
                    </div>
                    <div className="text-[10px] text-white/50 font-mono">
                      Format: WAV Audio Stream • Powered by Lyria 3
                    </div>
                  </div>

                  <a
                    href={audioUrl}
                    download="lyria-soundtrack.wav"
                    className="px-5 py-2.5 bg-white text-black hover:bg-yellow-400 font-extrabold text-xs font-mono uppercase tracking-wider rounded-xl transition shadow-lg flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download WAV Track</span>
                  </a>
                </>
              ) : (
                <div className="space-y-3 py-6">
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-white/40">
                    <Volume2 className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-white/50 font-mono">
                    Synthesize audio to listen to your custom Lyria soundtrack here.
                  </p>
                </div>
              )}
            </div>

            {musicNotes && (
              <div className="bg-red-950/20 border border-red-500/30 rounded-xl p-4 text-xs font-mono text-red-200 space-y-1">
                <span className="font-bold uppercase tracking-wider text-red-400 block">Synthesizer Output Notes:</span>
                <p className="leading-relaxed opacity-90">{musicNotes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
