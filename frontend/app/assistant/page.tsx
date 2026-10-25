"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import AppLayout from "@/components/AppLayout";
import { assistantApi } from "@/lib/api";
import Link from "next/link";
import {
  MessageSquare, Send, Plus, Trash2, Sparkles, FileText,
  Activity, Clock, X
} from "lucide-react";

interface Message {
  id: string; role: "user" | "assistant"; content: string;
  citations: Array<{ type: string; id: string; label: string }>;
  chart: Record<string, unknown> | null; created_at: string;
}
interface Conversation { id: string; title: string; updated_at: string; }

export default function AssistantPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [showHistoryMobile, setShowHistoryMobile] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  const loadConversations = useCallback(async () => {
    try {
      const res = await assistantApi.listConversations();
      setConversations(res.data.items || []);
      setSuggestedQuestions(res.data.suggested_questions || []);
    } catch { /* handled */ }
  }, []);

  useEffect(() => { if (user) loadConversations(); }, [user, loadConversations]);

  const selectConversation = async (convId: string) => {
    setActiveConvId(convId);
    setShowHistoryMobile(false);
    setLoadingMessages(true);
    try {
      const res = await assistantApi.getMessages(convId);
      setMessages(res.data.messages || []);
    } catch { setMessages([]); }
    setLoadingMessages(false);
  };

  const newConversation = () => {
    setActiveConvId(null);
    setMessages([]);
    setShowHistoryMobile(false);
  };

  const sendMessage = async () => {
    if (!input.trim() || sending) return;
    const userMsg = input.trim();
    setInput("");
    setSending(true);

    // Optimistically add user message
    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [...prev, {
      id: tempId, role: "user", content: userMsg,
      citations: [], chart: null, created_at: new Date().toISOString(),
    }]);

    // Add typing indicator
    setMessages((prev) => [...prev, {
      id: "typing", role: "assistant", content: "...",
      citations: [], chart: null, created_at: new Date().toISOString(),
    }]);

    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);

    try {
      const res = await assistantApi.chat(userMsg, activeConvId || undefined);
      const response = res.data;

      if (!activeConvId) {
        setActiveConvId(response.conversation_id);
        loadConversations();
      }

      // Replace typing indicator with real response
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== "typing"),
        {
          id: response.message_id,
          role: "assistant",
          content: response.text,
          citations: response.citations || [],
          chart: response.chart,
          created_at: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== "typing"),
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: "I'm temporarily unavailable. Please try again in a moment.",
          citations: [], chart: null, created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  };

  const deleteConversation = async (convId: string) => {
    try {
      await assistantApi.deleteConversation(convId);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (activeConvId === convId) newConversation();
    } catch { /* handled */ }
  };

  if (isLoading || !user) return null;

  const conversationListContent = (
    <>
      <div style={{ padding: "1.25rem 1rem", borderBottom: "1px solid var(--border-color)", display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <button className="btn btn-primary" onClick={newConversation} style={{ flex: 1, justifyContent: "center" }}>
          <Plus size={15} /> New chat
        </button>
        {showHistoryMobile && (
          <button
            onClick={() => setShowHistoryMobile(false)}
            aria-label="Close chat history"
            className="btn btn-ghost btn-sm mobile-only"
            style={{ padding: "0.4rem" }}
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: "0.5rem" }}>
        {conversations.length === 0 ? (
          <div style={{ padding: "1.5rem 1rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.8rem" }}>
            No conversations yet
          </div>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              style={{
                padding: "0.625rem 0.75rem", borderRadius: "8px", cursor: "pointer",
                background: activeConvId === conv.id ? "var(--color-brand-50)" : "transparent",
                border: `1px solid ${activeConvId === conv.id ? "var(--color-brand-200)" : "transparent"}`,
                display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem",
                transition: "all 0.1s",
              }}
              onClick={() => selectConversation(conv.id)}
            >
              <MessageSquare size={13} color={activeConvId === conv.id ? "var(--color-brand-600)" : "var(--text-muted)"} />
              <span style={{
                flex: 1, fontSize: "0.8rem", color: activeConvId === conv.id ? "var(--color-brand-700)" : "var(--text-primary)",
                fontWeight: activeConvId === conv.id ? 600 : 400,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {conv.title}
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 0 }}
                title="Delete chat"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );

  return (
    <AppLayout>
      <div style={{ display: "flex", height: "calc(100vh - 56px)", overflow: "hidden", position: "relative" }}>
        {/* Desktop Conversation sidebar (>= 769px) */}
        <div
          className="desktop-only"
          style={{
            width: "280px", flexShrink: 0, borderRight: "1px solid var(--border-color)",
            display: "flex", flexDirection: "column", background: "var(--color-neutral-50)",
          }}
        >
          {conversationListContent}
        </div>

        {/* Mobile History Drawer (Slide-over on < 769px) */}
        {showHistoryMobile && (
          <div
            className="mobile-only"
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1050,
              display: "flex",
            }}
          >
            <div
              onClick={() => setShowHistoryMobile(false)}
              style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(15, 23, 42, 0.6)",
                backdropFilter: "blur(3px)",
              }}
            />
            <div
              style={{
                position: "relative",
                width: "80%",
                maxWidth: "300px",
                height: "100%",
                backgroundColor: "#ffffff",
                display: "flex",
                flexDirection: "column",
                zIndex: 1051,
                boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.2)",
              }}
            >
              {conversationListContent}
            </div>
          </div>
        )}

        {/* Chat area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          {/* Header */}
          <div style={{
            padding: "0.85rem 1rem", borderBottom: "1px solid var(--border-color)",
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.625rem",
            background: "var(--surface-card)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", minWidth: 0 }}>
              <div style={{
                width: "32px", height: "32px", borderRadius: "8px",
                background: "linear-gradient(135deg, #1d74e8, #5aaeff)",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <Sparkles size={15} color="white" />
              </div>
              <div style={{ overflow: "hidden" }}>
                <div style={{ fontSize: "0.9rem", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  HealthVault AI Assistant
                </div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  Grounded in your own health records · No diagnoses
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
              {/* Mobile History Toggle */}
              <button
                className="btn btn-secondary btn-sm mobile-only"
                onClick={() => setShowHistoryMobile(true)}
                style={{ fontSize: "0.75rem", padding: "0.3rem 0.6rem" }}
              >
                <Clock size={13} /> History
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={newConversation}
                style={{ fontSize: "0.75rem", padding: "0.3rem 0.6rem" }}
              >
                <Plus size={13} /> New
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "1rem" }}>
            {!activeConvId && messages.length === 0 && (
              <div style={{ maxWidth: "560px", margin: "1.5rem auto", padding: "0 0.5rem" }}>
                <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
                  <div style={{
                    width: "52px", height: "52px", borderRadius: "14px",
                    background: "linear-gradient(135deg, #1d74e8, #5aaeff)",
                    display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem",
                  }}>
                    <Sparkles size={24} color="white" />
                  </div>
                  <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "0.35rem" }}>Ask about your health data</h2>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    I can only answer based on your uploaded reports and confirmed metrics. I&apos;ll cite every claim I make.
                  </p>
                </div>

                {suggestedQuestions.length > 0 && (
                  <div>
                    <div className="text-label" style={{ marginBottom: "0.75rem", textAlign: "center" }}>Suggested questions</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {suggestedQuestions.map((q, i) => (
                        <button
                          key={i}
                          onClick={() => { setInput(q); }}
                          style={{
                            padding: "0.65rem 1rem", borderRadius: "10px",
                            border: "1px solid var(--border-color)", background: "var(--surface-card)",
                            textAlign: "left", fontSize: "0.825rem", color: "var(--text-primary)",
                            cursor: "pointer", transition: "all 0.1s", lineHeight: 1.4,
                          }}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-message ${msg.role}`}
                style={{ padding: "0.75rem 0" }}
              >
                <div
                  className={`chat-bubble ${msg.role}`}
                  style={{
                    maxWidth: "88%",
                    wordBreak: "break-word",
                  }}
                >
                  <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.55 }}>
                    {msg.role === "assistant" && msg.content === "..." ? (
                      <div style={{ display: "flex", gap: "4px", padding: "4px 0" }}>
                        {[0, 1, 2].map((i) => (
                          <div key={i} className="loading-dot" style={{
                            animationDelay: `${i * 0.2}s`, width: "6px", height: "6px",
                          }} />
                        ))}
                      </div>
                    ) : msg.content}
                  </div>

                  {/* Citations */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem", marginTop: "0.5rem" }}>
                      <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Sources:</span>
                      {msg.citations.map((c, i) => (
                        <Link
                          key={i}
                          href={c.type === "metric" ? `/metrics/${c.id}` : `/records/${c.id}`}
                          className="citation-chip"
                        >
                          {c.type === "metric" ? <Activity size={10} /> : <FileText size={10} />}
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: "0.75rem 1rem", borderTop: "1px solid var(--border-color)",
            background: "var(--surface-card)",
          }}>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "flex-end" }}>
              <textarea
                className="input"
                placeholder="Ask about your health data..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
                }}
                rows={1}
                style={{ flex: 1, resize: "none", minHeight: "44px", maxHeight: "120px", fontSize: "16px" }}
              />
              <button
                id="assistant-send"
                className="btn btn-primary"
                onClick={sendMessage}
                disabled={sending || !input.trim()}
                style={{ flexShrink: 0, minHeight: "44px", padding: "0 1rem" }}
              >
                <Send size={15} />
              </button>
            </div>
            <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: "0.35rem" }}>
              Press Enter to send · Shift+Enter for new line
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
