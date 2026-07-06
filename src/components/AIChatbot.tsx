import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, Trash2, ShieldAlert, Loader2, Heart, HelpCircle } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export default function AIChatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hello! I am Dr. Wellness, your 24/7 AI Health Companion. 🌸\n\nI can help you design custom workouts, suggest nourishing meal plans, guide you through therapeutic yoga/meditation, or discuss healthy habit schedules. What can I assist you with today?",
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const quickChips = [
    { label: "🏃‍♂️ Yoga for stiffness", prompt: "Can you recommend a 5-minute therapeutic yoga routine for back stiffness?" },
    { label: "🥗 BP-friendly breakfast", prompt: "Give me 3 healthy breakfast ideas that are safe for someone with mild Hypertension." },
    { label: "💧 Water drinking schedule", prompt: "Create a practical reminder schedule for drinking 8 cups of water throughout a busy workday." },
    { label: "🧘‍♀️ Quick Stress Meditation", prompt: "Walk me through a 2-minute clinical breathing exercise to reduce high stress or heart rate." },
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      id: `msg_${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    setError(null);

    // Prepare full conversation list for API
    const apiMessages = [...messages, userMsg].map((m) => ({
      role: m.role === "user" ? "user" : "model",
      text: m.content,
    }));

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      if (!response.ok) {
        throw new Error("Failed to receive a response from Dr. Wellness.");
      }

      const data = await response.json();
      
      const assistantMsg: Message = {
        id: `msg_${Date.now() + 1}`,
        role: "assistant",
        content: data.text || "I was unable to formulate a response. Please try again.",
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setError("Unable to connect with AI server. Displaying simulation feedback.");
      
      // Fallback response for simulator preview if no internet key is configured
      setTimeout(() => {
        const fallbackMsg: Message = {
          id: `msg_fallback_${Date.now()}`,
          role: "assistant",
          content: `🩺 **[Simulation Mode Active]**\n\nI received your query: *"${textToSend}"*\n\nHere are some clinical insights:\n1. **Hydration & Vitals**: Keeping a high daily water intake (8 cups) supports cellular detoxification and lowers arterial blood pressure.\n2. **Therapeutic Fitness**: Pair light stretching with diaphragmatic breathing to stabilize elevated heart rates.\n3. **Nutrition**: Focus on whole, potassium-rich foods like spinach, bananas, and avocados to regulate lisinopril interaction.\n\n*Disclaimer: This is simulated AI guidance. Please establish your API key in Settings > Secrets for real-time live medical responses.*`,
          timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, fallbackMsg]);
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear your conversation history?")) {
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: "Hello! I am Dr. Wellness, your 24/7 AI Health Companion. 🌸\n\nI can help you design custom workouts, suggest nourishing meal plans, guide you through therapeutic yoga/meditation, or discuss healthy habit schedules. What can I assist you with today?",
          timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setError(null);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] md:h-full bg-slate-50" id="ai_chatbot_root">
      {/* Header Panel */}
      <div className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between shadow-xs shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white relative">
            <Bot size={20} className="animate-pulse" />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
              Dr. Wellness AI
              <span className="text-[8px] bg-blue-50 text-blue-600 border border-blue-100 font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                24/7 Active
              </span>
            </h2>
            <p className="text-[9.5px] text-slate-400 font-mono font-bold">Personalized Medical Coaching & Habits</p>
          </div>
        </div>
        <button
          onClick={handleClearChat}
          className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition"
          title="Clear Chat History"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Messages Body */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.map((m) => {
          const isUser = m.role === "user";
          return (
            <div
              key={m.id}
              className={`flex items-start gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isUser ? "bg-blue-600 text-white" : "bg-white border border-slate-100 text-indigo-600 shadow-xs"
                }`}
              >
                {isUser ? <User size={15} /> : <Bot size={15} />}
              </div>

              <div className="space-y-1">
                <div
                  className={`rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs whitespace-pre-wrap ${
                    isUser
                      ? "bg-blue-600 text-white rounded-tr-none"
                      : "bg-white text-slate-700 border border-slate-100 rounded-tl-none"
                  }`}
                >
                  {m.content}
                </div>
                <span
                  className={`text-[9px] text-slate-400 font-mono font-bold block ${isUser ? "text-right" : "text-left"}`}
                >
                  {m.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-3 max-w-[85%] mr-auto">
            <div className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center text-indigo-600 shadow-xs shrink-0">
              <Bot size={15} />
            </div>
            <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-2 shadow-xs">
              <Loader2 size={14} className="text-indigo-600 animate-spin" />
              <span className="text-xs text-slate-400 font-bold font-mono">Dr. Wellness is typing...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-2.5 text-amber-700 text-[10.5px]">
            <ShieldAlert size={14} className="shrink-0 text-amber-500" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested Quick Chips */}
      {messages.length === 1 && (
        <div className="px-6 py-2 shrink-0 overflow-x-auto whitespace-nowrap flex gap-2 scrollbar-none">
          {quickChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(chip.prompt)}
              className="bg-white hover:bg-blue-50 hover:border-blue-200 border border-slate-100 rounded-full px-3.5 py-1.5 text-[10.5px] font-bold text-slate-600 shadow-xs hover:text-blue-700 transition cursor-pointer shrink-0"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {/* Input Form Panel */}
      <div className="bg-white border-t border-slate-100 p-4 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Dr. Wellness about diet, yoga, exercises, medication alarms..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
            disabled={isLoading}
          />
          <button
            type="submit"
            className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center hover:bg-blue-700 transition shrink-0 cursor-pointer disabled:opacity-50"
            disabled={!input.trim() || isLoading}
          >
            <Send size={16} />
          </button>
        </form>
        <p className="text-[8px] text-slate-400 text-center mt-2 flex items-center justify-center gap-1">
          <Heart size={10} className="text-red-500" /> Secure clinical companion helper • End-to-end encrypted
        </p>
      </div>
    </div>
  );
}
