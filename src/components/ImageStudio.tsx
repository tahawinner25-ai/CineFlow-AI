import React, { useState } from 'react';
import { Sparkles, Image as ImageIcon, Sliders, Upload, Eye, Save, Check, Loader2, RefreshCw, Download } from 'lucide-react';
import { User } from 'firebase/auth';
import { saveCreationToFirestore } from '../lib/firebase';

interface ImageStudioProps {
  user: User | null;
  onLog: (agentName: string, type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success', message: string, payload?: any) => void;
}

export const ImageStudio: React.FC<ImageStudioProps> = ({ user, onLog }) => {
  const [prompt, setPrompt] = useState('Epic futuristic cyber-guitarist on a rain-slicked stage, high visual effects glow, dynamic camera angle');
  const [aspectRatio, setAspectRatio] = useState<string>('16:9');
  const [resolution, setResolution] = useState<string>('2K');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [imageDescription, setImageDescription] = useState<string>('');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  const [isSaved, setIsSaved] = useState(false);

  // Handle file upload for editing existing image or analyzing
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result as string);
        onLog('Image Studio', 'info', `Uploaded image asset: ${file.name}`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setAnalysisResult(null);
    setIsSaved(false);
    onLog('Gemini 3.1 Flash Image', 'tool_call', `Generating/Editing image: "${prompt}" [${aspectRatio}, ${resolution}]`);

    try {
      const res = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          aspectRatio,
          resolution,
          referenceImage,
        }),
      });

      const data = await res.json();
      if (data.success && data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        setImageDescription(data.description || '');
        onLog('Gemini 3.1 Flash Image', 'success', 'Image generated successfully!');
      } else {
        throw new Error(data.error || 'Failed to generate image');
      }
    } catch (err: any) {
      console.error('Error generating image:', err);
      onLog('Image Studio', 'error', err.message || 'Image generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnalyze = async () => {
    const targetMedia = generatedImage || referenceImage;
    if (!targetMedia) return;

    setIsAnalyzing(true);
    onLog('Gemini 3.1 Pro', 'tool_call', 'Analyzing visual effects, lighting, and YouTube thumbnail layout');

    try {
      const res = await fetch('/api/ai/analyze-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaBase64: targetMedia,
          prompt: 'Analyze this thumbnail / scene image. Provide a breakdown on visual effects quality, color balance, lighting contrast, and YouTube CTR hook strength.',
        }),
      });

      const data = await res.json();
      if (data.success) {
        setAnalysisResult(data.analysis);
        onLog('Gemini 3.1 Pro', 'success', 'Visual & CTR Analysis completed');
      } else {
        throw new Error(data.error || 'Analysis failed');
      }
    } catch (err: any) {
      console.error('Error analyzing image:', err);
      onLog('Image Studio', 'error', err.message || 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveToFirestore = async () => {
    if (!generatedImage || !user) return;
    try {
      await saveCreationToFirestore({
        userId: user.uid,
        type: 'image',
        title: prompt.substring(0, 40) + '...',
        prompt,
        mediaUrl: generatedImage,
        aspectRatio,
        resolution,
      });
      setIsSaved(true);
      onLog('Firestore Database', 'success', 'Saved image creation to Firestore user library!');
    } catch (err: any) {
      console.error('Save to Firestore error:', err);
      onLog('Firestore Database', 'error', 'Failed to save to Firestore');
    }
  };

  return (
    <div id="image-studio-view" className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Banner Header */}
      <div className="bg-black/60 border border-white/10 rounded-2xl p-6 md:p-8 relative overflow-hidden backdrop-blur-md shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-bold rounded uppercase tracking-tighter">
                Gemini 3.1 Flash Image & Pro
              </span>
              <div className="h-px w-8 bg-white/20"></div>
              <span className="text-yellow-400 text-[10px] font-bold uppercase tracking-widest font-mono">
                Studio-Quality Image Creator
              </span>
            </div>
            <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-white mt-2">
              Visual Effects & Thumbnail Generator
            </h1>
            <p className="text-xs md:text-sm text-white/70 max-w-2xl mt-1 leading-relaxed">
              Design YouTube thumbnails, album covers, channel art, and visual effects assets. Edit existing images or generate new studio stills in 1K, 2K, or 4K resolution.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-black/60 border border-white/10 rounded-2xl p-6 shadow-xl space-y-5 backdrop-blur-md">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50 font-mono flex items-center gap-2">
              <Sliders className="w-4 h-4 text-yellow-400" />
              Generation & Editing Parameters
            </h2>

            {/* Prompt Input */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest font-mono text-white/60 mb-1.5">
                Creative Prompt / Effect Description
              </label>
              <textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Glowing neon visual effects over a YouTube gaming thumbnail..."
                className="w-full bg-black border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:border-yellow-400 font-mono leading-relaxed"
              />
            </div>

            {/* Reference Image Upload for Editing */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest font-mono text-white/60 flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-yellow-400" />
                  Reference Photo (For Image Editing)
                </label>
                {referenceImage && (
                  <button
                    onClick={() => setReferenceImage(null)}
                    className="text-[10px] text-red-400 font-mono hover:underline"
                  >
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
              {referenceImage && (
                <div className="mt-3 relative rounded-xl overflow-hidden border border-white/20 max-h-32">
                  <img src={referenceImage} alt="Reference" className="w-full h-32 object-cover" />
                  <div className="absolute bottom-1 right-1 bg-black/80 px-2 py-0.5 rounded text-[10px] font-mono text-yellow-400">
                    Image Source Loaded
                  </div>
                </div>
              )}
            </div>

            {/* Aspect Ratio Selector */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest font-mono text-white/60 mb-1.5">
                Aspect Ratio (YouTube / Reels / Banners)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: '16:9', label: '16:9', desc: 'YouTube / Movie' },
                  { id: '9:16', label: '9:16', desc: 'Shorts / TikTok' },
                  { id: '1:1', label: '1:1', desc: 'Album / Cover' },
                  { id: '21:9', label: '21:9', desc: 'Ultrawide Cinema' },
                  { id: '4:3', label: '4:3', desc: 'Classic TV' },
                  { id: '3:4', label: '3:4', desc: 'Portrait Frame' },
                  { id: '3:2', label: '3:2', desc: 'Photo Stills' },
                  { id: '2:3', label: '2:3', desc: 'Poster Art' },
                ].map((ar) => (
                  <button
                    key={ar.id}
                    onClick={() => setAspectRatio(ar.id)}
                    className={`p-2 rounded-xl border text-center transition ${
                      aspectRatio === ar.id
                        ? 'bg-yellow-400 text-black border-yellow-400 font-bold'
                        : 'bg-black border-white/10 text-white/70 hover:bg-white/5'
                    }`}
                  >
                    <div className="text-xs font-mono">{ar.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Resolution Affordance */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest font-mono text-white/60 mb-1.5">
                Resolution Quality
              </label>
              <div className="grid grid-cols-3 gap-3">
                {['1K', '2K', '4K'].map((res) => (
                  <button
                    key={res}
                    onClick={() => setResolution(res)}
                    className={`py-2 rounded-xl border font-mono text-xs uppercase tracking-wider transition ${
                      resolution === res
                        ? 'bg-white text-black font-extrabold border-white'
                        : 'bg-black border-white/10 text-white/60 hover:bg-white/5'
                    }`}
                  >
                    {res} {res === '4K' ? 'Ultra HD' : ''}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Action Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="w-full bg-white text-black py-3.5 rounded-full font-extrabold text-xs uppercase tracking-widest hover:bg-yellow-400 transition-colors shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-black" />
                  <span>Generating Artwork...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-black" />
                  <span>{referenceImage ? 'Apply Visual FX / Edit' : 'Generate Studio Artwork'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Display Canvas & Analysis Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-black/60 border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50 font-mono flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-purple-400" />
                Rendered Canvas ({aspectRatio} • {resolution})
              </h2>
              {generatedImage && user && (
                <button
                  onClick={handleSaveToFirestore}
                  disabled={isSaved}
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-300 hover:bg-purple-600/30 transition disabled:opacity-50"
                >
                  {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{isSaved ? 'Saved to Firestore' : 'Save to Firestore'}</span>
                </button>
              )}
            </div>

            {/* Generated Image Preview Frame */}
            <div className="relative min-h-[340px] bg-black border border-white/10 rounded-xl flex items-center justify-center overflow-hidden">
              {generatedImage ? (
                <div className="relative w-full h-full flex flex-col items-center justify-center bg-black/90 p-4 space-y-4">
                  <img
                    src={generatedImage}
                    alt="Generated creation"
                    className="max-h-[460px] w-auto object-contain rounded-lg shadow-2xl"
                  />
                  <div className="flex items-center gap-3">
                    <a
                      href={generatedImage}
                      download="studio-artwork.png"
                      className="bg-white text-black hover:bg-yellow-400 px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition shadow-lg flex items-center gap-2"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PNG</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="text-center p-8 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-white/40">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-white/50 font-mono">
                    Enter prompt or upload photo to render high-resolution artwork here.
                  </p>
                </div>
              )}
            </div>

            {/* Action Bar for Multimodal Analysis */}
            {(generatedImage || referenceImage) && (
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10">
                <span className="text-[11px] text-white/50 font-mono">
                  Have Gemini 3.1 Pro critique visual composition & CTR
                </span>
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition"
                >
                  {isAnalyzing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-yellow-400" />
                  )}
                  <span>Analyze CTR & Visual FX</span>
                </button>
              </div>
            )}

            {/* Analysis Result Box */}
            {analysisResult && (
              <div className="bg-purple-950/30 border border-purple-500/30 rounded-xl p-4 space-y-2 text-xs font-mono text-purple-200">
                <div className="flex items-center gap-2 text-purple-400 font-bold uppercase tracking-wider text-[11px]">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Gemini 3.1 Pro Visual Analysis
                </div>
                <div className="whitespace-pre-wrap leading-relaxed opacity-90 text-[11px]">
                  {analysisResult}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
