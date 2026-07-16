"use client";

import { useState, useRef, useEffect } from "react";
import { Upload, FileText, Send, Sparkles, BookOpen, ChevronRight, DownloadCloud, Loader2 } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function Home() {
  const [documents, setDocuments] = useState<{name: string, uploaded: boolean}[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
  const [messages, setMessages] = useState<{role: 'user'|'ai', content: string}[]>([
    { role: 'ai', content: 'Hello! Upload a research paper and ask me questions about it. I will cross-reference and synthesize information for you.' }
  ]);
  const [input, setInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setDocuments(prev => [...prev, { name: file.name, uploaded: false }]);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (res.ok) {
        setDocuments(prev => prev.map(d => d.name === file.name ? { ...d, uploaded: true } : d));
      } else {
        console.error("Upload failed");
      }
    } catch (error) {
      console.error("Upload error", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;
    
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userMsg, filename: selectedDocument || undefined })
      });
      
      const data = await res.json();
      if (res.ok && data.answer) {
        setMessages(prev => [...prev, { role: 'ai', content: data.answer }]);
      } else {
        setMessages(prev => [...prev, { role: 'ai', content: "Sorry, I couldn't process that request." }]);
      }
    } catch (error) {
      console.error("Chat error", error);
      setMessages(prev => [...prev, { role: 'ai', content: "Backend is currently unreachable. Make sure the FastAPI server is running." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="glass-panel sidebar">
        <div className="logo-area">
          <Sparkles className="text-blue-400" />
          <span>Local SciSpace</span>
        </div>

        <button 
          className="upload-btn" 
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
          {isUploading ? "Uploading..." : "Upload Paper"}
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept=".pdf"
          onChange={handleFileUpload}
        />

        <div className="document-list">
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Your Library
          </h3>
          {documents.map((doc, idx) => (
            <div 
              key={idx} 
              className={`doc-item animate-fade-in ${selectedDocument === doc.name ? 'selected' : ''}`}
              onClick={() => doc.uploaded && setSelectedDocument(selectedDocument === doc.name ? null : doc.name)}
              style={{ border: selectedDocument === doc.name ? '1px solid var(--accent-color)' : '1px solid transparent', background: selectedDocument === doc.name ? 'rgba(59, 130, 246, 0.1)' : '' }}
            >
              <FileText size={18} color={doc.uploaded ? "var(--success-color)" : "var(--text-secondary)"} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {doc.name}
              </span>
            </div>
          ))}
          {documents.length === 0 && (
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', marginTop: '1rem' }}>
              No papers uploaded yet.
            </div>
          )}
        </div>
      </div>

      {/* Main Workspace */}
      <div className="workspace">
        {/* PDF / Notebook Area */}
        <div className="glass-panel pdf-viewer-container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', paddingBottom: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
            <BookOpen size={20} />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 500, color: 'var(--text-primary)' }}>Research Workspace</h2>
          </div>
          
          {selectedDocument ? (
            <div style={{ flex: 1, borderRadius: '12px', overflow: 'hidden', marginTop: '1rem', background: '#fff' }}>
              <iframe 
                src={`http://localhost:8000/uploads/${encodeURIComponent(selectedDocument)}`} 
                style={{ width: '100%', height: '100%', border: 'none' }}
                title="PDF Viewer"
              />
            </div>
          ) : (
            <div className="pdf-placeholder">
              <DownloadCloud size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
              <p>Select a document from the library to view it here.</p>
            </div>
          )}
        </div>

        {/* AI Copilot */}
        <div className="glass-panel copilot-container animate-fade-in">
          <div className="chat-header" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={18} color="var(--accent-color)" />
              AI Copilot
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {selectedDocument ? `Chatting with: ${selectedDocument}` : 'Chatting with: All Documents'}
            </div>
          </div>
          
          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`message ${msg.role}`}>
                {msg.role === 'ai' ? (
                  <div className="markdown-body">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
            ))}
            {isTyping && (
              <div className="message ai" style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                <Loader2 size={16} className="animate-spin" /> Synthesizing...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="chat-input-area">
            <div className="chat-input-wrapper">
              <input 
                type="text" 
                className="chat-input"
                placeholder="Ask about your papers..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button className="send-btn" onClick={handleSendMessage} disabled={!input.trim()}>
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
