'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  Trash2, 
  ChevronRight, 
  Loader2, 
  Sparkles, 
  Bookmark, 
  HelpCircle,
  AlertCircle
} from 'lucide-react';

// Define structures
interface DocumentData {
  id: string;
  name: string;
  size: number;
  createdAt: string;
  summary?: string;
  studyCards?: { front: string; back: string }[];
  keyConcepts?: { concept: string; explanation: string }[];
}

export default function Library() {
  const [docs, setDocs] = useState<DocumentData[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  // Tab states for right pane
  const [activeTab, setActiveTab] = useState<'summary' | 'concepts' | 'flashcards'>('summary');
  const [flippedCardIdx, setFlippedCardIdx] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch documents list
  const fetchDocs = async () => {
    try {
      const res = await fetch('/api/documents');
      if (res.ok) {
        const data = await res.json();
        setDocs(data);
      }
    } catch (err) {
      console.error('Failed to load documents list:', err);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const selectedDoc = docs.find(d => d.id === selectedDocId);

  // Client-side PDF Text parsing
  const parsePDF = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    
    // Import pdfjs-dist dynamically in client environment
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
    
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      
      // Inject page marker
      fullText += `\n[Page ${i}] ${pageText} \f`;
    }
    
    return fullText;
  };

  // Upload handler
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (file.type !== 'application/pdf') {
      setUploadError('Only PDF files are supported.');
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      // 1. Extract text from PDF client-side
      const extractedText = await parsePDF(file);
      
      if (extractedText.trim().length < 50) {
        throw new Error('This PDF has too little extractable text. Scanned images are not supported yet.');
      }

      // 2. Upload parsed text to backend
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          text: extractedText
        })
      });

      if (!res.ok) {
        throw new Error('Backend failed to process document upload.');
      }

      const uploadResult = await res.json();
      await fetchDocs();
      setSelectedDocId(uploadResult.docId);
      setActiveTab('summary');
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || 'Error parsing and uploading document.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Delete handler
  const handleDeleteDoc = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this study material? All quizzes and recommendations associated with it will be removed.')) return;
    
    try {
      const res = await fetch(`/api/documents?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        if (selectedDocId === id) setSelectedDocId(null);
        await fetchDocs();
      }
    } catch (err) {
      console.error('Delete doc failed:', err);
    }
  };

  // Generate summaries/concepts/cards
  const handleGenerateSummary = async () => {
    if (!selectedDocId) return;
    setSummarizing(true);

    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: selectedDocId })
      });

      if (res.ok) {
        const fullData = await res.json();
        // Update cached documents in state
        setDocs(prev => prev.map(d => d.id === selectedDocId ? { ...d, ...fullData } : d));
      }
    } catch (error) {
      console.error('Summarize generation failed:', error);
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">Study Library</h2>
        <p className="text-gray-400 mt-1">Upload learning resources and review interactive summaries, key concepts, and study flashcards.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Document Manager (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Upload Card */}
          <div className="p-6 rounded-2xl glass-panel text-center relative overflow-hidden group">
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf"
              className="hidden"
              id="pdf-uploader-input"
            />
            
            <label 
              htmlFor="pdf-uploader-input"
              className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-xl p-8 hover:border-brand-indigo/40 transition-colors cursor-pointer group-hover:bg-white/[0.01]"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-10 h-10 text-brand-indigo animate-spin mb-4" />
                  <span className="text-sm font-semibold text-white">Parsing PDF client-side...</span>
                  <span className="text-xs text-gray-500 mt-1">Extracting pages and calculating vectors</span>
                </>
              ) : (
                <>
                  <Upload className="w-10 h-10 text-gray-400 group-hover:text-brand-indigo mb-4 transition-colors group-hover:scale-105" />
                  <span className="text-sm font-semibold text-white">Drag & drop your study PDF</span>
                  <span className="text-xs text-gray-500 mt-1.5">or click to browse from files</span>
                </>
              )}
            </label>
            
            {uploadError && (
              <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-2 text-left">
                <AlertCircle className="w-4.5 h-4.5 text-red-400 shrink-0 mt-0.5" />
                <span className="text-xs text-red-400 font-medium">{uploadError}</span>
              </div>
            )}
          </div>

          {/* Document list */}
          <div className="p-6 rounded-2xl glass-panel">
            <h3 className="font-bold text-lg text-white mb-4">Uploaded Resources</h3>
            
            {docs.length === 0 ? (
              <div className="py-12 text-center text-gray-500 border border-white/5 border-dashed rounded-xl">
                <FileText className="w-8 h-8 mx-auto text-gray-600 mb-2" />
                <p className="text-xs">No materials uploaded yet</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {docs.map((doc) => {
                  const isSelected = doc.id === selectedDocId;
                  return (
                    <div 
                      key={doc.id}
                      onClick={() => {
                        setSelectedDocId(doc.id);
                        setFlippedCardIdx(null);
                      }}
                      className={`
                        p-3.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all
                        ${isSelected 
                          ? 'bg-brand-indigo/10 border-brand-indigo/35 text-white' 
                          : 'bg-white/5 border-white/5 text-gray-300 hover:border-white/15 hover:bg-white/[0.08]'
                        }
                      `}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <FileText className={`w-5 h-5 shrink-0 ${isSelected ? 'text-brand-purple' : 'text-gray-400'}`} />
                        <div className="overflow-hidden">
                          <h4 className="font-semibold text-xs truncate" title={doc.name}>
                            {doc.name}
                          </h4>
                          <span className="text-[10px] text-gray-500 block mt-0.5">{Math.round(doc.size / 1024)} KB</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button 
                          onClick={(e) => handleDeleteDoc(doc.id, e)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete PDF"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <ChevronRight className="w-4 h-4 text-gray-500" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Summary detail workspace (7 cols) */}
        <div className="lg:col-span-7">
          {!selectedDoc ? (
            <div className="p-16 rounded-2xl glass-panel text-center text-gray-500 border border-white/5 h-full flex flex-col justify-center items-center">
              <Bookmark className="w-12 h-12 text-gray-700 mb-4 animate-bounce" />
              <h3 className="font-bold text-white text-lg">No Document Selected</h3>
              <p className="text-xs max-w-sm mx-auto mt-2 leading-relaxed">
                Select one of your uploaded materials from the left side list, or upload a new PDF lecture to view study sheets, core definitions, and flashcards.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl glass-panel overflow-hidden border border-white/10 flex flex-col min-h-[500px]">
              {/* Doc Title & Header */}
              <div className="p-6 border-b border-white/5 bg-white/[0.01] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="overflow-hidden">
                  <span className="text-[10px] text-brand-purple font-bold uppercase tracking-wider">Active Resource</span>
                  <h3 className="font-bold text-lg text-white truncate" title={selectedDoc.name}>{selectedDoc.name}</h3>
                </div>
                
                {/* Generate Summary CTA if not available */}
                {(!selectedDoc.summary || !selectedDoc.keyConcepts || !selectedDoc.studyCards) && (
                  <button
                    onClick={handleGenerateSummary}
                    disabled={summarizing}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-indigo to-brand-purple text-white hover:scale-102 hover:shadow-lg hover:shadow-brand-indigo/15 disabled:opacity-50 transition-all flex items-center gap-1.5 self-start sm:self-auto shrink-0"
                  >
                    {summarizing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Summarizing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        AI Summarize
                      </>
                    )}
                  </button>
                )}
              </div>

              {selectedDoc.summary && selectedDoc.keyConcepts && selectedDoc.studyCards ? (
                <>
                  {/* Tabs Selector */}
                  <div className="flex border-b border-white/5 bg-white/[0.02] p-1">
                    {(['summary', 'concepts', 'flashcards'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => {
                          setActiveTab(tab);
                          setFlippedCardIdx(null);
                        }}
                        className={`
                          flex-1 py-3 text-xs font-bold rounded-lg transition-all capitalize
                          ${activeTab === tab 
                            ? 'bg-white/5 text-white border-b-2 border-brand-purple shadow-sm' 
                            : 'text-gray-400 hover:text-white hover:bg-white/[0.02]'
                          }
                        `}
                      >
                        {tab === 'concepts' ? 'Key Concepts' : tab === 'flashcards' ? 'Study Cards' : tab}
                      </button>
                    ))}
                  </div>

                  {/* Tabs Content */}
                  <div className="p-6 flex-1 overflow-y-auto max-h-[420px]">
                    {/* Summary Tab */}
                    {activeTab === 'summary' && (
                      <div className="space-y-4 animate-fade-in">
                        <div className="prose prose-invert max-w-none text-sm leading-relaxed text-gray-300 whitespace-pre-line">
                          {selectedDoc.summary}
                        </div>
                      </div>
                    )}

                    {/* Key Concepts Tab */}
                    {activeTab === 'concepts' && (
                      <div className="space-y-4 animate-fade-in">
                        {selectedDoc.keyConcepts.map((concept, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 flex gap-4 items-start hover:border-brand-purple/20 transition-all">
                            <div className="w-8 h-8 rounded-lg bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center text-brand-purple font-bold text-xs shrink-0">
                              {idx + 1}
                            </div>
                            <div>
                              <h4 className="font-bold text-sm text-white mb-1">{concept.concept}</h4>
                              <p className="text-xs text-gray-400 leading-relaxed">{concept.explanation}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Study Cards (Flashcards) Tab */}
                    {activeTab === 'flashcards' && (
                      <div className="flex flex-col items-center gap-6 py-6 animate-fade-in">
                        {selectedDoc.studyCards.length === 0 ? (
                          <p className="text-sm text-gray-500">No flashcards found.</p>
                        ) : (
                          <div className="grid grid-cols-1 gap-6 w-full max-w-md">
                            {selectedDoc.studyCards.map((card, idx) => {
                              const isFlipped = flippedCardIdx === idx;
                              return (
                                <div 
                                  key={idx}
                                  onClick={() => setFlippedCardIdx(isFlipped ? null : idx)}
                                  className="h-44 [perspective:1000px] cursor-pointer"
                                >
                                  <div className={`
                                    relative w-full h-full text-center transition-transform duration-500 [transform-style:preserve-3d]
                                    ${isFlipped ? '[transform:rotateY(180deg)]' : ''}
                                  `}>
                                    {/* Front Side */}
                                    <div className="absolute inset-0 w-full h-full rounded-2xl glass-card border border-white/10 flex flex-col justify-between p-6 [backface-visibility:hidden]">
                                      <span className="text-[10px] text-brand-purple font-bold tracking-widest uppercase">Question {idx + 1}</span>
                                      <p className="font-semibold text-sm text-white leading-normal flex-1 flex items-center justify-center">
                                        {card.front}
                                      </p>
                                      <span className="text-[9px] text-gray-500">Click to reveal answer</span>
                                    </div>
                                    
                                    {/* Back Side */}
                                    <div className="absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-tr from-brand-indigo/90 to-brand-purple/90 border border-brand-indigo/30 flex flex-col justify-between p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                                      <span className="text-[10px] text-white/80 font-bold tracking-widest uppercase">Explanation</span>
                                      <p className="font-bold text-sm text-white leading-relaxed flex-1 flex items-center justify-center">
                                        {card.back}
                                      </p>
                                      <span className="text-[9px] text-white/70">Click to flip back</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="p-16 text-center text-gray-500 flex-1 flex flex-col justify-center items-center">
                  <Sparkles className="w-10 h-10 text-gray-600 mb-3" />
                  <h4 className="font-semibold text-white">Summary not generated yet</h4>
                  <p className="text-xs max-w-xs mx-auto mt-1 leading-relaxed">This document is ready. Click the "AI Summarize" button in the top right to analyze the content and generate concepts and flashcards.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
