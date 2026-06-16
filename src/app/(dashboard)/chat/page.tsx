'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  BookOpen, 
  Loader2, 
  ChevronRight, 
  ExternalLink,
  Info
} from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: { text: string; pageNumber: number }[];
}

interface DocumentData {
  id: string;
  name: string;
  size: number;
}

export default function Chat() {
  const [docs, setDocs] = useState<DocumentData[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Right pane: Source Viewer state
  const [activeSourceIdx, setActiveSourceIdx] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch docs list
  useEffect(() => {
    async function loadDocs() {
      try {
        const res = await fetch('/api/documents');
        if (res.ok) {
          const data = await res.json();
          setDocs(data);
          if (data.length > 0) {
            setSelectedDocId(data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load documents:', err);
      }
    }
    loadDocs();
  }, []);

  // Scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Send message handler
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selectedDocId || loading) return;

    const userMessageContent = input.trim();
    setInput('');
    setLoading(true);

    const updatedMessages: Message[] = [
      ...messages,
      { role: 'user', content: userMessageContent }
    ];

    setMessages(updatedMessages);
    setActiveSourceIdx(null); // Reset active citation highlight

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentId: selectedDocId,
          messages: updatedMessages
        })
      });

      if (!res.ok) {
        throw new Error('Failed to generate response');
      }

      const data = await res.json();
      
      setMessages(prev => [
        ...prev,
        { 
          role: 'assistant', 
          content: data.response,
          sources: data.sources 
        }
      ]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        { 
          role: 'assistant', 
          content: '⚠️ Sorry, I encountered an error retrieving data from this document. Please check your connection or make sure your Gemini API key is active.' 
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Helper to parse text and inject interactive citation links
  const renderMessageContent = (msg: Message) => {
    if (msg.role === 'user') return msg.content;

    // Regex to match [Source X, Page Y]
    const citationRegex = /\[Source (\d+), Page (\d+)\]/g;
    const parts = msg.content.split(citationRegex);
    
    if (parts.length === 1) return msg.content;

    const elements: React.ReactNode[] = [];
    let partIdx = 0;

    // The split will yield: [textBefore, sourceIdx, pageNum, textAfter, sourceIdx, pageNum...]
    while (partIdx < parts.length) {
      // Add text before citation
      elements.push(parts[partIdx]);
      partIdx++;

      if (partIdx < parts.length) {
        const sourceIdx = parseInt(parts[partIdx], 10) - 1; // 0-based
        const pageNum = parts[partIdx + 1];
        partIdx += 2;

        elements.push(
          <button
            key={partIdx}
            onClick={() => {
              if (msg.sources && msg.sources[sourceIdx]) {
                setActiveSourceIdx(sourceIdx);
              }
            }}
            className={`
              inline-flex items-center gap-0.5 px-2 py-0.5 mx-1 rounded text-[10px] font-bold border transition-colors
              ${activeSourceIdx === sourceIdx 
                ? 'bg-brand-purple text-white border-brand-purple' 
                : 'bg-brand-indigo/10 border-brand-indigo/25 text-brand-indigo hover:bg-brand-indigo/20'
              }
            `}
          >
            Ref: Page {pageNum}
          </button>
        );
      }
    }

    return elements;
  };

  // Get active source text to render on the right pane
  const lastAssistantMsg = [...messages].reverse().find(m => m.role === 'assistant');
  const availableSources = lastAssistantMsg?.sources || [];

  return (
    <div className="space-y-8 animate-fade-in flex flex-col h-[calc(100vh-80px)] max-h-screen">
      {/* Header & Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">AI Chat Room</h2>
          <p className="text-gray-400 mt-1">Converse with your materials using Semantic Search RAG. Verifiable page sources are cited below.</p>
        </div>

        {/* Dropdown Selector */}
        <div className="flex items-center gap-3">
          <label htmlFor="doc-selector" className="text-xs text-gray-400 font-semibold uppercase shrink-0">Active Study Book:</label>
          <select
            id="doc-selector"
            value={selectedDocId}
            onChange={(e) => {
              setSelectedDocId(e.target.value);
              setMessages([]);
              setActiveSourceIdx(null);
            }}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-gray-900 border border-white/10 text-white focus:outline-none focus:border-brand-indigo transition-all max-w-[200px]"
          >
            {docs.length === 0 ? (
              <option value="">No PDFs Uploaded</option>
            ) : (
              docs.map(doc => (
                <option key={doc.id} value={doc.id}>{doc.name}</option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch flex-1 overflow-hidden min-h-[300px]">
        {/* Left Side: Chat Area (7 cols) */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl glass-panel border border-white/5 overflow-hidden">
          {/* Messages Log */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[450px]">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center text-gray-500 py-16">
                <MessageSquare className="w-10 h-10 text-gray-700 mb-3 animate-pulse" />
                <h4 className="font-semibold text-white">Ask your study helper</h4>
                <p className="text-xs max-w-xs mt-1 leading-relaxed">
                  Select a document from the dropdown above and ask definitions, explanations, or formula proofs. Citations appear when matching snippets are found.
                </p>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                return (
                  <div 
                    key={idx} 
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
                  >
                    <div className={`
                      max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed border
                      ${isUser 
                        ? 'bg-gradient-to-r from-brand-indigo to-brand-purple text-white border-brand-indigo/20 rounded-tr-none' 
                        : 'bg-white/5 border-white/5 text-gray-200 rounded-tl-none'
                      }
                    `}>
                      <span className="text-[10px] text-gray-400 font-bold block mb-1.5 uppercase">
                        {isUser ? 'You' : 'AI Assistant'}
                      </span>
                      <div className="whitespace-pre-line text-xs">
                        {renderMessageContent(msg)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/5 border border-white/5 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-brand-purple animate-spin" />
                  <span className="text-xs text-gray-400">Consulting study material...</span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Form Input */}
          <form onSubmit={handleSend} className="p-4 border-t border-white/5 bg-white/[0.01] flex gap-2.5 shrink-0">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={docs.length === 0 ? "Upload materials in Library first..." : "Ask questions from the active document..."}
              disabled={docs.length === 0 || loading}
              className="flex-1 px-4 py-3 text-xs glass-input focus:border-brand-purple disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={docs.length === 0 || loading || !input.trim()}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-brand-indigo to-brand-purple text-white font-bold text-xs hover:scale-102 hover:shadow-lg disabled:opacity-40 transition-all flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </form>
        </div>

        {/* Right Side: Citations/Reference Deck (5 cols) */}
        <div className="lg:col-span-5 flex flex-col rounded-2xl glass-panel border border-white/5 overflow-hidden">
          <div className="p-5 border-b border-white/5 bg-white/[0.01] shrink-0">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <BookOpen className="w-4.5 h-4.5 text-brand-purple" />
              Source Citations Panel
            </h3>
            <p className="text-[10px] text-gray-500 mt-1">Verifiable textbook segments matched with the latest AI response.</p>
          </div>

          <div className="flex-1 p-5 overflow-y-auto max-h-[450px]">
            {availableSources.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center text-gray-500 py-16">
                <Info className="w-8 h-8 text-gray-700 mb-3" />
                <h4 className="font-semibold text-white text-xs">No active citations</h4>
                <p className="text-[10px] max-w-[200px] mt-1 leading-normal">
                  Citations will populate here once the AI retrieves content to answer your queries. Click citation links to highlight.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {availableSources.map((source, idx) => {
                  const isActive = activeSourceIdx === idx;
                  return (
                    <div 
                      key={idx}
                      onClick={() => setActiveSourceIdx(idx)}
                      className={`
                        p-4 rounded-xl border cursor-pointer transition-all flex flex-col gap-2
                        ${isActive 
                          ? 'bg-brand-purple/10 border-brand-purple/40 shadow-md shadow-brand-purple/5' 
                          : 'bg-white/5 border-white/5 hover:border-white/15 hover:bg-white/[0.07]'
                        }
                      `}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                          <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isActive ? 'rotate-90 text-brand-purple' : 'text-gray-500'}`} />
                          Source {idx + 1}
                        </span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold border
                          ${isActive 
                            ? 'text-brand-purple bg-brand-purple/15 border-brand-purple/20' 
                            : 'text-gray-400 bg-gray-900 border-white/10'
                          }
                        `}>
                          Page {source.pageNumber}
                        </span>
                      </div>
                      
                      <p className={`text-xs leading-relaxed transition-colors
                        ${isActive ? 'text-gray-200 font-medium' : 'text-gray-400'}
                      `}>
                        "{source.text}"
                      </p>
                      
                      {isActive && (
                        <span className="text-[9px] text-brand-purple font-semibold flex items-center gap-0.5 mt-1 self-end">
                          Active Highlight <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
