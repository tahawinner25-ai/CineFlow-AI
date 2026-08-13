import React, { useState, useEffect } from 'react';
import { Search, Sparkles, Globe, Send, Bookmark, Loader2, ExternalLink, Bot, User as UserIcon } from 'lucide-react';
import { User } from 'firebase/auth';
import { saveChatSessionToFirestore, getUserChatSessionsFromFirestore, SavedChatSession } from '../lib/firebase';

interface IdeaChatbotProps {
  user: User | null;
  onLog: (agentName: string, type: 'info' | 'tool_call' | 'mcp_response' | 'error' | 'success', message: string, payload?: any) => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  sources?: { title: string; uri: string }[];
  timestamp: string;
}

export const IdeaChatbot: React.FC<IdeaChatbotProps> = ({ user, onLog }) => {
  const [creatorType, setCreatorType] = useState<string>('YouTuber');
  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-0',
      sender: 'ai',
      text: `Hello! I am your Google Search Grounded Creative Strategist.
I analyze live Google search data for YouTubers, Musicians, Content Creators, and VFX Artists.
Ask me for viral video hooks, trending topics, SEO titles, thumbnail visual ideas, or music release plans!`,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const [savedHistory, setSavedHistory] = useState<SavedChatSession[]>([]);

  // Load saved chat sessions from Firestore if logged in
  useEffect(() => {
    if (user) {
      getUserChatSessionsFromFirestore(user.uid).then((chats) => {
        setSavedHistory(chats);
      });
    }
  }, [user]);

  const presetQueries = [
    'Top trending YouTube video topics for technology and AI in 2026',
    'Viral video hooks & thumbnail ideas for music producers',
    'Best video title SEO techniques to get 1M+ views',
    'How to shoot cinematic visual effects on a budget',
    'Effective music release campaign strategy for independent artists',
  ];

  const handleSendMessage = async (promptToUse?: string) => {
    const textToSend = promptToUse || inputPrompt;
    if (!textToSend.trim() || isSearching) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setIsSearching(true);

    onLog('Gemini 3.5 Flash + Search Grounding', 'tool_call', `Searching Google for creator ideas: "${textToSend}"`);

    try {
      const res = await fetch('/api/ai/ideas-chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          creatorType,
        }),
      });

      const data = await res.json();
      if (data.success && data.reply) {
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: data.reply,
          sources: data.sources || [],
          timestamp: new Date().toLocaleTimeString(),
        };

        setMessages((prev) => [...prev, aiMsg]);
        onLog('Gemini 3.5 Flash + Search Grounding', 'success', `Retrieved grounded results (${(data.sources || []).length} search sources found)`);

        // Save to Firestore if user is authenticated
        if (user) {
          saveChatSessionToFirestore({
            userId: user.uid,
            prompt: textToSend,
            reply: data.reply,
            sources: data.sources || [],
            creatorType,
          }).then(() => {
            getUserChatSessionsFromFirestore(user.uid).then(setSavedHistory);
          });
        }
      } else {
        throw new Error(data.error || 'Search chatbot query failed');
      }
    } catch (err: any) {
      console.error('Error in search chatbot:', err);
      onLog('Idea Chatbot', 'error', err.message || 'Query failed');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div id="idea-chatbot-view" className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Banner Header */}
      <div className="bg-black/60 border border-white/10 rounded-2xl p-6 md:p-8 relative overflow-hidden backdrop-blur-md shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-400/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-yellow-400/20 text-yellow-300 border border-yellow-400/30 text-[10px] font-bold rounded uppercase tracking-tighter flex items-center gap-1">
                <Globe className="w-3 h-3 text-yellow-400" /> Google Search Grounding Active
              </span>
              <div className="h-px w-8 bg-white/20"></div>
              <span className="text-white/60 text-[10px] font-bold uppercase tracking-widest font-mono">
                Gemini 3.5 Flash
              </span>
            </div>
            <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-white mt-2">
              Creator Idea & Trend Strategist
            </h1>
            <p className="text-xs md:text-sm text-white/70 max-w-2xl mt-1 leading-relaxed">
              Use live Google search data to discover viral video hooks, thumbnail ideas, music release strategies, and YouTube SEO recommendations.
            </p>
          </div>

          {/* Creator Type Selector */}
          <div className="flex items-center gap-2 bg-black border border-white/10 p-1.5 rounded-xl">
            <span className="text-[10px] font-mono uppercase text-white/40 pl-2">Role:</span>
            <select
              value={creatorType}
              onChange={(e) => setCreatorType(e.target.value)}
              className="bg-transparent text-xs font-bold font-mono text-yellow-400 outline-none cursor-pointer pr-2"
            >
              <option value="YouTuber" className="bg-zinc-950 text-white">YouTuber</option>
              <option value="Musician" className="bg-zinc-950 text-white">Musician</option>
              <option value="VFX Artist" className="bg-zinc-950 text-white">VFX & Video Creator</option>
              <option value="Filmmaker" className="bg-zinc-950 text-white">Film Director</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Chat Conversation Window */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-black/60 border border-white/10 rounded-2xl p-4 md:p-6 shadow-xl backdrop-blur-md flex flex-col min-h-[500px] max-h-[600px]">
            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar mb-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    msg.sender === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {msg.sender === 'ai' && (
                    <div className="w-8 h-8 rounded-lg bg-yellow-400 text-black flex items-center justify-center font-bold shrink-0 mt-1 shadow-lg">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl p-4 text-xs font-mono leading-relaxed space-y-2 ${
                      msg.sender === 'user'
                        ? 'bg-yellow-400 text-black font-semibold rounded-tr-none'
                        : 'bg-white/10 text-white border border-white/10 rounded-tl-none'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] opacity-60 font-mono mb-1">
                      <span>{msg.sender === 'user' ? 'You' : 'Gemini Trend AI'}</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div className="whitespace-pre-wrap">{msg.text}</div>

                    {/* Rendered Grounded Search Sources */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="pt-3 border-t border-white/10 mt-3 space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-yellow-400 flex items-center gap-1">
                          <Globe className="w-3 h-3" /> Live Google Search Grounding Sources ({msg.sources.length})
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((src, i) => (
                            <a
                              key={i}
                              href={src.uri}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] bg-black/50 border border-white/20 hover:border-yellow-400 text-white/80 hover:text-white px-2 py-1 rounded-lg flex items-center gap-1 transition"
                            >
                              <span className="line-clamp-1 max-w-[200px]">{src.title}</span>
                              <ExternalLink className="w-2.5 h-2.5 text-yellow-400" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {msg.sender === 'user' && (
                    <div className="w-8 h-8 rounded-lg bg-white/20 text-white flex items-center justify-center font-bold shrink-0 mt-1">
                      <UserIcon className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}

              {isSearching && (
                <div className="flex items-center gap-3 text-xs font-mono text-yellow-400 bg-white/5 border border-white/10 p-3 rounded-xl max-w-sm animate-pulse">
                  <Loader2 className="w-4 h-4 animate-spin text-yellow-400" />
                  <span>Searching live Google search data & trends...</span>
                </div>
              )}
            </div>

            {/* Input Box */}
            <div className="flex items-center gap-2 pt-2 border-t border-white/10">
              <input
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={`Ask for ${creatorType} trends, video ideas, or release strategies...`}
                className="flex-1 bg-black border border-white/10 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-yellow-400 font-mono"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={isSearching || !inputPrompt.trim()}
                className="bg-yellow-400 text-black px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-yellow-300 transition flex items-center gap-1.5 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5 fill-black" />
                <span className="hidden sm:inline">Search</span>
              </button>
            </div>
          </div>
        </div>

        {/* Suggested Queries & Saved Chat Sessions */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Ideas Presets */}
          <div className="bg-black/60 border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50 font-mono flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              Quick Trend Queries
            </h2>
            <div className="space-y-2">
              {presetQueries.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className="w-full text-left p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-yellow-400 hover:bg-white/10 text-xs text-white/80 transition font-mono leading-snug"
                >
                  "{q}"
                </button>
              ))}
            </div>
          </div>

          {/* Firestore Saved History */}
          {user && (
            <div className="bg-black/60 border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50 font-mono flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-yellow-400" />
                Firestore Saved Search Sessions ({savedHistory.length})
              </h2>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {savedHistory.map((s, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-black border border-white/10 text-xs font-mono space-y-1">
                    <div className="font-bold text-yellow-400 line-clamp-1">{s.prompt}</div>
                    <div className="text-[10px] text-white/40">{s.createdAt}</div>
                  </div>
                ))}
                {savedHistory.length === 0 && (
                  <p className="text-xs text-white/40 font-mono">No saved sessions yet.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
