'use client';

import { useState } from 'react';
import { useSemanticSearch } from '@/hooks/use-semantic-search';
import { KanbanBoard } from '@/components/kanban-board';
import { StatusPill } from '@/components/status-pill';
import { ArrowRight } from 'lucide-react';

export default function Home() {
  const { generateEmbedding, isReady } = useSemanticSearch();
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string; tool_calls?: any[] }[]>([]);
  const [loading, setLoading] = useState(false);
  const [redisSaved, setRedisSaved] = useState(false);

  const handleSendMessage = async () => {
    if (!inputText) return;
    setLoading(true);
    setRedisSaved(false);

    try {
      // 1. Generate Embedding Locally
      const vector = await generateEmbedding(inputText);

      // 2. Add User Message to UI
      const newMessages = [...messages, { role: 'user' as const, content: inputText }];
      setMessages(newMessages);
      const currentInput = inputText;
      setInputText('');

      // 3. Send to Server
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: currentInput, embedding: vector }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // 4. Add AI Response to UI
      setMessages([...newMessages, { role: 'ai', content: data.response, tool_calls: data.tool_calls }]);
      setRedisSaved(data.saved);

    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [...prev, { role: 'ai', content: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  // Find the last Kanban board in the messages to display in the visual area
  const lastKanbanTool = messages
    .slice()
    .reverse()
    .find(m => m.tool_calls?.some((t: any) => t.name === 'generate_kanban'))
    ?.tool_calls?.find((t: any) => t.name === 'generate_kanban');

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-orange-100 relative overflow-hidden">
      {/* Pulse Gradient Background */}
      <div className="pulse-gradient" />

      {/* Status Pills (Top Right) */}
      <div className="absolute top-6 right-6 flex gap-3 z-20">
        <StatusPill label="Local AI" status={isReady ? 'ready' : 'loading'} />
        <StatusPill label="Redis" status={redisSaved ? 'ready' : 'loading'} />
      </div>

      <main className="relative z-10 container mx-auto h-screen p-6 lg:p-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

        {/* Left Column: Interaction */}
        <div className="flex flex-col h-full justify-center space-y-8 max-w-xl">
          <div className="space-y-2">
            <h1 className="text-6xl font-bold tracking-tighter text-slate-900">
              Neuro-Kanban
            </h1>
            <p className="text-xl text-slate-500 font-light">
              Where Context Meets Execution.
            </p>
          </div>

          {/* Chat History (Transparent Scrollable Area) */}
          <div className="flex-1 overflow-y-auto max-h-[400px] space-y-4 pr-4 scrollbar-hide mask-fade-top">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                  ? 'bg-slate-900 text-white rounded-br-none shadow-lg'
                  : 'bg-white/50 backdrop-blur-sm border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
                  }`}>
                  {msg.tool_calls && msg.tool_calls.length > 0 ? (
                    <span className="italic opacity-70">Generated Kanban Board</span>
                  ) : (
                    typeof msg.content === 'string' ? msg.content : ''
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/50 backdrop-blur-sm border border-slate-200 p-4 rounded-2xl rounded-bl-none text-slate-400 italic text-sm">
                  Thinking...
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="relative group">
            <input
              type="text"
              placeholder="Ask me to build something..."
              className="w-full bg-white/50 backdrop-blur-xl border border-slate-200 rounded-full py-6 pl-8 pr-20 text-lg shadow-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              disabled={!isReady || loading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!isReady || loading}
              className="absolute right-2 top-2 bottom-2 aspect-square bg-orange-500 hover:bg-orange-600 text-white rounded-full flex items-center justify-center transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 shadow-lg"
            >
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Right Column: Visual Area */}
        <div className="h-full max-h-[800px] flex items-center justify-center">
          <div className="w-full h-full bg-white/30 backdrop-blur-2xl border border-white/50 rounded-[2.5rem] shadow-2xl overflow-hidden relative flex flex-col">
            {/* Visual Content */}
            <div className="flex-1 p-8 flex items-center justify-center overflow-auto">
              {lastKanbanTool ? (
                <div className="w-full h-full flex items-center justify-center">
                  <KanbanBoard data={lastKanbanTool.args} />
                </div>
              ) : (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-rose-500/20 blur-3xl" />
                  <img
                    src="/robot.png"
                    alt="Pulse Robot"
                    className="relative z-10 max-h-[80%] object-contain drop-shadow-2xl animate-float"
                  />
                  <div className="absolute bottom-12 left-0 right-0 text-center">
                    <p className="text-slate-500 font-medium tracking-widest uppercase text-sm bg-white/50 backdrop-blur-md py-2 px-4 rounded-full inline-block">
                      Ready to Architect
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
