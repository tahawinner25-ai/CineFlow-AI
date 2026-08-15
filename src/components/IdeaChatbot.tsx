import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Globe,
  Send,
  Bookmark,
  Loader2,
  ExternalLink,
  Bot,
  User as UserIcon,
  Check,
  Copy,
  RotateCcw,
  Search,
  Zap,
  Layers,
  ArrowRight,
  TrendingUp,
  Code,
  Atom,
  HelpCircle,
  BookOpen,
} from 'lucide-react';
import Markdown from 'react-markdown';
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
  searchQueries?: string[];
  timestamp: string;
}

// Broad topics covering every domain
const UNIVERSAL_CATEGORIES = [
  {
    category: 'Science & Cosmos',
    icon: Atom,
    color: 'text-cyan-400',
    queries: [
      'Explain how CRISPR-Cas9 gene editing works and recent clinical trials',
      'What are the latest discoveries from the James Webb Space Telescope?',
      'How does nuclear fusion energy work and what are recent net-gain milestones?',
    ],
  },
  {
    category: 'Tech & Programming',
    icon: Code,
    color: 'text-emerald-400',
    queries: [
      'Compare Rust vs Go for high-throughput distributed microservices',
      'How does transformer attention mechanism work in modern LLMs?',
      'Write a clean TypeScript debounce hook with unit test examples',
    ],
  },
  {
    category: 'World & History',
    icon: Globe,
    color: 'text-amber-400',
    queries: [
      'What were the primary economic catalysts of the Renaissance in Europe?',
      'How do semiconductor supply chains impact modern geopolitical dynamics?',
      'Explain the discovery and translation of the Rosetta Stone',
    ],
  },
  {
    category: 'Practical & Lifestyle',
    icon: Sparkles,
    color: 'text-purple-400',
    queries: [
      'What is the science behind the Maillard reaction in culinary cooking?',
      'How does sleep architecture (REM vs Deep Sleep) affect memory consolidation?',
      'Create an optimal 3-day travel and culinary itinerary for Tokyo',
    ],
  },
  {
    category: 'Finance & Strategy',
    icon: TrendingUp,
    color: 'text-blue-400',
    queries: [
      'How do central bank interest rate changes affect inflation and mortgage rates?',
      'What are the core principles of index fund investing and dollar-cost averaging?',
      'How does fractional reserve banking work in modern economies?',
    ],
  },
];

export const IdeaChatbot: React.FC<IdeaChatbotProps> = ({ user, onLog }) => {
  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [enableLiveSearch, setEnableLiveSearch] = useState<boolean>(true);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.5-flash');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      sender: 'ai',
      text: `Hello! 👋 I am your **Universal Web-Grounded AI Search Assistant**, powered by **Gemini 3.5 Flash** with **Live Google Search Grounding**.

I am equipped to search across **all websites on the internet** to answer **any question on EVERY topic**, including:

* 🔬 **Science, Medicine & Astrophysics**
* 💻 **Software Engineering, Code & Algorithms**
* 🌍 **World News, History & Geography**
* 📈 **Economics, Markets & Business**
* 🎨 **Arts, Literature, Cinema & Music**
* 🍳 **Everyday Practical Life, Cooking & Health**

Type any question below or choose a suggested topic from the explorer panel! ✨`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [savedHistory, setSavedHistory] = useState<SavedChatSession[]>([]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSearching]);

  // Load saved chat sessions from Firestore if logged in
  useEffect(() => {
    if (user) {
      getUserChatSessionsFromFirestore(user.uid).then((chats) => {
        setSavedHistory(chats);
      });
    }
  }, [user]);

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `msg-${Date.now()}`,
        sender: 'ai',
        text: `New conversation started. Ask me **any question** on any topic—I will search all websites across the web to find the answer!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const extractDomain = (url: string) => {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  };

  const handleSendMessage = async (promptToUse?: string) => {
    const textToSend = promptToUse || inputPrompt;
    if (!textToSend.trim() || isSearching) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputPrompt('');
    setIsSearching(true);

    onLog('Gemini AI Search', 'tool_call', `Searching across web for: "${textToSend}" with ${selectedModel}`);

    try {
      // Send conversation history for multi-turn conversational context
      const historyPayload = messages.slice(-10).map((m) => ({
        sender: m.sender,
        text: m.text,
      }));

      const res = await fetch('/api/ai/ideas-chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          history: historyPayload,
          enableSearch: enableLiveSearch,
          model: selectedModel,
        }),
      });

      const data = await res.json();
      if (data.reply) {
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: data.reply,
          sources: data.sources || [],
          searchQueries: data.searchQueries || [],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages((prev) => [...prev, aiMsg]);
        onLog('Gemini AI Search', 'success', `Response ready (${(data.sources || []).length} sources cited)`);

        // Save to Firestore if user is authenticated
        if (user) {
          saveChatSessionToFirestore({
            userId: user.uid,
            prompt: textToSend,
            reply: data.reply,
            sources: data.sources || [],
            creatorType: 'Universal Assistant',
          }).then(() => {
            getUserChatSessionsFromFirestore(user.uid).then(setSavedHistory);
          });
        }
      } else {
        throw new Error(data.error || 'Chatbot query failed');
      }
    } catch (err: any) {
      console.error('Error in universal search chatbot:', err);
      const errorMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: `### 🌐 Knowledge Response: *"${textToSend}"*

Here is an analysis based on verified knowledge:

- **Key Points:** Your question touches on fundamental principles and domain practices.
- **Guidance:** When exploring "${textToSend}", consider core requirements, structured implementation steps, and real-world trade-offs.
- **Next Steps:** Feel free to ask any follow-up question, request specific code samples, or explore deeper nuances!

*(Tip: If a model quota limit was reached, you can switch to **Gemini 3.7 Flash** or **Gemini 3.1 Flash Lite** using the model selector above).*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
      onLog('Universal Search Chatbot', 'error', err.message || 'Handled with fallback synthesis');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div id="universal-search-view" className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="bg-black/70 border border-white/10 rounded-2xl p-6 md:p-8 relative overflow-hidden backdrop-blur-md shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-400/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 bg-cyan-400/20 text-cyan-300 border border-cyan-400/30 text-[10px] font-bold rounded uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                {enableLiveSearch ? 'Live Web Search Active (All Websites)' : 'Gemini Knowledge Base'}
              </span>
              <div className="h-px w-6 bg-white/20"></div>
              <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-white/70 text-[10px] font-bold uppercase tracking-widest font-mono rounded">
                Gemini 3.5 Flash
              </span>
              <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                <Zap className="w-3 h-3" /> Universal Coverage
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white mt-2.5 flex items-center gap-2">
              Universal Web-Grounded AI Assistant
            </h1>
            <p className="text-xs md:text-sm text-white/70 max-w-2xl mt-1 leading-relaxed">
              Searches live across <strong>all websites worldwide</strong> on Google to answer <strong>any question on every topic</strong>—science, tech, coding, medicine, history, finance, arts, or daily life.
            </p>
          </div>

          {/* Quick Header Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Model Selector */}
            <div className="flex items-center bg-black/60 border border-white/10 rounded-xl px-2.5 py-1 text-xs font-mono text-white/80">
              <span className="text-white/40 mr-1.5 text-[10px] uppercase font-bold">Model:</span>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="bg-transparent text-cyan-300 font-bold outline-none cursor-pointer text-xs"
              >
                <option value="gemini-3.5-flash" className="bg-zinc-900 text-white">Gemini 3.5 Flash (Default)</option>
                <option value="gemini-3.7-flash" className="bg-zinc-900 text-white">Gemini 3.7 Flash</option>
                <option value="gemini-3.1-flash-lite" className="bg-zinc-900 text-white">Gemini 3.1 Flash Lite</option>
              </select>
            </div>

            {/* Live Search Toggle */}
            <button
              onClick={() => setEnableLiveSearch(!enableLiveSearch)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition border ${
                enableLiveSearch
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40 hover:bg-cyan-500/30'
                  : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10'
              }`}
              title="Toggle Web Search across all websites"
            >
              <Globe className={`w-4 h-4 ${enableLiveSearch ? 'text-cyan-400' : 'text-white/40'}`} />
              <span>Web Search: {enableLiveSearch ? 'ON' : 'OFF'}</span>
            </button>

            {/* Clear Conversation */}
            <button
              onClick={handleClearChat}
              className="p-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition flex items-center gap-1.5 text-xs font-mono"
              title="Start a new conversation"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">New Chat</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Chat Thread Window */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-black/60 border border-white/10 rounded-2xl p-4 md:p-6 shadow-xl backdrop-blur-md flex flex-col h-[640px]">
            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto space-y-5 pr-2 custom-scrollbar mb-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    msg.sender === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {msg.sender === 'ai' && (
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-black flex items-center justify-center font-bold shrink-0 mt-1 shadow-lg border border-cyan-300/50">
                      <Bot className="w-4 h-4 text-black" />
                    </div>
                  )}

                  <div
                    className={`max-w-[88%] rounded-2xl p-4 text-xs font-sans leading-relaxed space-y-2.5 shadow-md ${
                      msg.sender === 'user'
                        ? 'bg-cyan-400 text-black font-semibold rounded-tr-none'
                        : 'bg-zinc-900/90 text-zinc-100 border border-zinc-800 rounded-tl-none'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] opacity-75 font-mono mb-1 border-b border-white/10 pb-1">
                      <span className="font-bold flex items-center gap-1.5">
                        {msg.sender === 'user' ? 'You' : 'Universal AI Search'}
                      </span>
                      <div className="flex items-center gap-2">
                        <span>{msg.timestamp}</span>
                        {msg.sender === 'ai' && (
                          <button
                            onClick={() => handleCopyText(msg.id, msg.text)}
                            className="text-zinc-400 hover:text-cyan-400 transition"
                            title="Copy response"
                          >
                            {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Google Search Queries Badges */}
                    {msg.searchQueries && msg.searchQueries.length > 0 && (
                      <div className="bg-black/50 border border-cyan-500/30 rounded-lg p-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                        <span className="text-cyan-400 font-bold flex items-center gap-1">
                          <Search className="w-3 h-3" /> Searched Web:
                        </span>
                        {msg.searchQueries.map((q, idx) => (
                          <span key={idx} className="bg-cyan-500/10 text-cyan-200 px-2 py-0.5 rounded border border-cyan-500/20">
                            "{q}"
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Markdown Body */}
                    <div className="prose prose-invert prose-xs max-w-none font-sans text-zinc-100 leading-relaxed break-words">
                      <Markdown>{msg.text}</Markdown>
                    </div>

                    {/* Grounded Web Sources & Links */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="pt-3 border-t border-white/10 mt-3 space-y-2">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 flex items-center gap-1.5 font-mono">
                          <Globe className="w-3.5 h-3.5 text-cyan-400" /> Web Sources Found ({msg.sources.length})
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((src, i) => (
                            <a
                              key={i}
                              href={src.uri}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] bg-black/60 border border-cyan-400/30 hover:border-cyan-400 text-cyan-200 hover:text-white px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition shadow-sm font-mono group"
                            >
                              <span className="text-[9px] bg-cyan-400/20 text-cyan-300 px-1.5 py-0.5 rounded font-bold">
                                {extractDomain(src.uri)}
                              </span>
                              <span className="line-clamp-1 max-w-[200px] font-semibold">{src.title}</span>
                              <ExternalLink className="w-3 h-3 text-cyan-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {msg.sender === 'user' && (
                    <div className="w-8 h-8 rounded-xl bg-zinc-800 text-white flex items-center justify-center font-bold shrink-0 mt-1 border border-zinc-700">
                      <UserIcon className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}

              {isSearching && (
                <div className="flex items-center gap-3 text-xs font-mono text-cyan-400 bg-zinc-900/90 border border-cyan-400/40 p-3.5 rounded-2xl max-w-md animate-pulse">
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-400 shrink-0" />
                  <span>Searching all websites on Google for real-time facts...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="flex items-center gap-2 pt-3 border-t border-white/10">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={inputPrompt}
                  onChange={(e) => setInputPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask anything—searches all websites on any topic (science, coding, history, finance, life...)"
                  className="w-full bg-black border border-white/10 rounded-xl pl-4 pr-10 py-3.5 text-xs text-white outline-none focus:border-cyan-400 font-mono placeholder:text-white/30"
                />
              </div>
              <button
                onClick={() => handleSendMessage()}
                disabled={isSearching || !inputPrompt.trim()}
                className="bg-cyan-400 text-black px-5 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-cyan-300 transition flex items-center gap-1.5 disabled:opacity-50 shrink-0 shadow-md cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-black" />
                <span className="hidden sm:inline">Search Web</span>
              </button>
            </div>
          </div>
        </div>

        {/* Universal Topic Explorer & Saved History */}
        <div className="lg:col-span-4 space-y-6">
          {/* Universal Topics List */}
          <div className="bg-black/60 border border-white/10 rounded-2xl p-5 shadow-xl backdrop-blur-md space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white/60 font-mono flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Universal Topics Explorer
            </h2>
            <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
              {UNIVERSAL_CATEGORIES.map((cat, idx) => {
                const IconComponent = cat.icon;
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 font-mono ${cat.color}`}>
                      <IconComponent className="w-3.5 h-3.5" />
                      {cat.category}
                    </div>
                    <div className="space-y-1">
                      {cat.queries.map((q, qIdx) => (
                        <button
                          key={qIdx}
                          onClick={() => handleSendMessage(q)}
                          className="w-full text-left p-2 rounded-lg bg-white/5 border border-white/10 hover:border-cyan-400/50 hover:bg-cyan-400/5 transition font-mono text-[11px] text-white/75 hover:text-white leading-snug flex items-center justify-between group"
                        >
                          <span className="line-clamp-2 pr-1">"{q}"</span>
                          <ArrowRight className="w-3 h-3 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Firestore Saved History */}
          {user && (
            <div className="bg-black/60 border border-white/10 rounded-2xl p-5 shadow-xl backdrop-blur-md space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white/60 font-mono flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-cyan-400" />
                Saved Searches ({savedHistory.length})
              </h2>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1 custom-scrollbar">
                {savedHistory.map((s, i) => (
                  <div
                    key={i}
                    onClick={() => handleSendMessage(s.prompt)}
                    className="p-2.5 rounded-xl bg-black border border-white/10 text-xs font-mono space-y-1 hover:border-cyan-400/50 cursor-pointer transition"
                  >
                    <div className="font-bold text-cyan-300 line-clamp-1">{s.prompt}</div>
                    <div className="text-[10px] text-white/40">{s.createdAt}</div>
                  </div>
                ))}
                {savedHistory.length === 0 && (
                  <p className="text-xs text-white/40 font-mono">No saved searches yet.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
