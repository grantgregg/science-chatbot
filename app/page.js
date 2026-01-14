"use client";
import { useState, useEffect, useRef } from "react";

export default function ScienceTerminal() {
  const [messages, setMessages] = useState([
    { 
      role: "assistant", 
      content: "Hi! What are we learning in science class today?" 
    }
  ]);
  
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    
  }, [messages]); 

useEffect(() => {
    const getModels = async () => {
      try {
        const res = await fetch("/api/models");
        const data = await res.json();
        console.log('Models: ', data);
        
        if (data.error) {
          setError(data.error);
        } else {
          setAvailableModels(data);
        }
      } catch (err) {
        setError("Could not load models list.");
      }
    };

    getModels();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });
      const data = await response.json();
      setMessages(prev => [...prev, data]);
    } catch (err) {
      console.log('Error: ', err);
      if (
        err.message?.includes("429") ||
        err.message?.toLowerCase().includes("limit") ||
        err.message?.toLowerCase().includes("quota") ||
        err.message?.toLowerCase().includes("exceed")
      ) {
        setErrorMessage("Exceed for today!");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-300 font-sans selection:bg-cyan-500/30">
      <div className="max-w-5xl mx-auto h-screen flex flex-col p-4 md:p-6">
        
        {/* top nav */}
        <nav className="flex items-center justify-between mb-6 bg-slate-900/50 border border-slate-800 p-4 rounded-2xl backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_10px_#06b6d4]"></div>
            <h1 className="text-xl font-bold tracking-tighter text-white">SCI-LAB <span className="text-cyan-500 text-sm">v1.0</span></h1>
          </div>
          <div className="text-[10px] text-slate-500 font-mono tracking-widest hidden sm:block">GRADE 10 GENERAL SCIENCE</div>
        </nav>

        {/* chat container */}
        <div className="flex-1 overflow-y-auto space-y-10 px-2 custom-scrollbar pb-10">
          {messages.length > 0 && (
            messages.map((msg, idx) => {
              if (msg.error) {
                return (
                  <div
                    key={idx}
                    className="flex flex-col items-start"
                  >
                    <div className="flex items-center gap-2 mb-3 px-1">
                      <span className="text-[10px] font-bold tracking-widest text-red-400 uppercase">
                        System
                      </span>
                    </div>

                    <div className="relative max-w-[90%] md:max-w-[80%] p-6 rounded-3xl shadow-xl bg-red-900/40 border border-red-700 text-red-200">
                      <div className="text-sm md:text-base leading-relaxed">
                        ⚠️ Daily Request Exceed!
                      </div>
                    </div>
                  </div>
                );
              }

              const content = msg.content || "";
              const parts = content.split("---");
              const mainBody = parts[0];
              const outsideQuestion = parts[1];

              return (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  {/* header */}
                  <div className="flex items-center gap-2 mb-3 px-1">
                    {msg.role === "user" ? (
                      <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                        Student
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                        </div>
                        <span className="text-[10px] font-bold tracking-widest text-cyan-500 uppercase">
                          AI System
                        </span>
                      </div>
                    )}
                  </div>

                  {/* response box */}
                  <div
                    className={`relative max-w-[90%] md:max-w-[80%] p-6 rounded-3xl shadow-xl transition-all ${
                      msg.role === "user"
                        ? "bg-cyan-600 text-white rounded-tr-none"
                        : "bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none backdrop-blur-sm"
                    }`}
                  >
                    <div className="text-sm md:text-base leading-relaxed whitespace-pre-line">
                      {mainBody.trim()}
                    </div>
                  </div>

                  {/* outside message */}
                  {outsideQuestion && (
                    <div className="mt-5 max-w-[85%] px-5 py-2 text-slate-400 text-sm md:text-base border-l border-cyan-500/20 italic animate-in fade-in slide-in-from-top-2 duration-700">
                      {outsideQuestion.trim()}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex gap-2 items-center text-cyan-500 text-xs font-mono px-4 animate-pulse">
              <span>|</span> Analyzing...
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* input */}
        <footer className="mt-6">
          <h4>{errorMessage ? errorMessage : " "}</h4>
          <form onSubmit={handleSubmit} className="flex gap-2 bg-slate-900 border border-slate-800 p-2 rounded-2xl focus-within:border-cyan-500 transition-all shadow-2xl">
            <input
              className="flex-1 bg-transparent px-4 py-3 outline-none text-slate-100 placeholder:text-slate-600"
              placeholder="Enter a scientific inquiry or topic to explore..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button 
              type="submit"
              disabled={loading}
              className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-3 rounded-xl font-bold transition-all active:scale-95 disabled:opacity-20"
            >
              SEND
            </button>
          </form>
          <div className="flex gap-2 mt-3 overflow-x-auto py-2 no-scrollbar">
            {["DNA Structure", "Convergent Boundaries", "EM Spectrum", "Chemical Ions"].map(tag => (
              <button 
                key={tag} 
                onClick={() => setInput(`Explain ${tag}`)} 
                className="text-[10px] bg-slate-800 border border-slate-700 px-3 py-1 rounded-full hover:border-cyan-500 transition-all whitespace-nowrap text-slate-400"
              >
                {tag}
              </button>
            ))}
          </div>
        </footer>
      </div>
    </div>
  );
}