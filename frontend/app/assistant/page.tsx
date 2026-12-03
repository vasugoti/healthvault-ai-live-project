"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowDown,
  FileText,
  History,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import AppLayout from "@/components/AppLayout";
import {
  ConversationSidebar,
  type ConversationItem,
} from "@/components/assistant/ConversationSidebar";
import { MessageContent } from "@/components/assistant/MessageContent";
import {
  BorderBeam,
  Button,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Skeleton,
  Textarea,
} from "@/components/ui";
import { assistantApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations: Array<{ type: string; id: string; label: string }>;
  chart: Record<string, unknown> | null;
  created_at: string;
}

const DEFAULT_PROMPTS = [
  "Explain my latest blood test",
  "Which metrics are out of range?",
  "Summarize my medications",
  "What changed since my last report?",
];

export default function AssistantPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [mobileConvsOpen, setMobileConvsOpen] = useState(false);
  const [showJumpToLatest, setShowJumpToLatest] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  const scrollToLatest = useCallback((behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowJumpToLatest(distanceFromBottom > 120);
  };

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    // Max ~6 lines (24px line-height * 6 + vertical padding)
    const maxHeight = 160;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [input]);

  const loadConversations = useCallback(async () => {
    try {
      const res = await assistantApi.listConversations();
      setConversations(res.data.items || []);
      setSuggestedQuestions(res.data.suggested_questions || []);
    } catch {
      /* handled */
    }
  }, []);

  useEffect(() => {
    if (user) loadConversations();
  }, [user, loadConversations]);

  const selectConversation = async (convId: string) => {
    setActiveConvId(convId);
    setMobileConvsOpen(false);
    setLoadingMessages(true);
    try {
      const res = await assistantApi.getMessages(convId);
      setMessages(res.data.messages || []);
      setTimeout(() => scrollToLatest("auto"), 40);
    } catch {
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  const newConversation = () => {
    setActiveConvId(null);
    setMessages([]);
    setMobileConvsOpen(false);
    setShowJumpToLatest(false);
  };

  const sendMessage = async (promptOverride?: string) => {
    const raw = typeof promptOverride === "string" ? promptOverride : input;
    if (!raw.trim() || sending) return;
    const userMsg = raw.trim();
    if (typeof promptOverride !== "string") {
      setInput("");
    }
    setSending(true);

    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: tempId,
        role: "user",
        content: userMsg,
        citations: [],
        chart: null,
        created_at: new Date().toISOString(),
      },
      {
        id: "typing",
        role: "assistant",
        content: "...",
        citations: [],
        chart: null,
        created_at: new Date().toISOString(),
      },
    ]);

    setTimeout(() => scrollToLatest("smooth"), 50);

    try {
      const res = await assistantApi.chat(userMsg, activeConvId || undefined);
      const response = res.data;

      if (!activeConvId) {
        setActiveConvId(response.conversation_id);
        loadConversations();
      }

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
          content:
            "I'm temporarily unavailable. Please try again in a moment.",
          citations: [],
          chart: null,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
      setTimeout(() => scrollToLatest("smooth"), 100);
    }
  };

  const deleteConversation = async (convId: string) => {
    try {
      await assistantApi.deleteConversation(convId);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (activeConvId === convId) newConversation();
    } catch {
      /* handled */
    }
  };

  if (isLoading || !user) return null;

  const promptChips =
    suggestedQuestions.length > 0
      ? suggestedQuestions.slice(0, 4)
      : DEFAULT_PROMPTS;

  return (
    <AppLayout>
      <div className="flex h-[calc(100dvh-7.5rem)] lg:h-[calc(100dvh-7rem)] overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-sm">
        {/* Desktop Conversation Sidebar */}
        <aside className="hidden w-[260px] shrink-0 border-r border-border md:block">
          <ConversationSidebar
            conversations={conversations}
            activeConvId={activeConvId}
            onNewConversation={newConversation}
            onSelectConversation={selectConversation}
            onDeleteConversation={deleteConversation}
          />
        </aside>

        {/* Mobile Conversations Sheet */}
        <Sheet open={mobileConvsOpen} onOpenChange={setMobileConvsOpen}>
          <SheetContent side="left" className="w-[280px] p-0 sm:max-w-[280px]">
            <SheetHeader className="border-b border-border px-4 py-3">
              <SheetTitle className="text-sm font-semibold">
                Conversations
              </SheetTitle>
            </SheetHeader>
            <div className="h-[calc(100%-3.25rem)]">
              <ConversationSidebar
                conversations={conversations}
                activeConvId={activeConvId}
                onNewConversation={newConversation}
                onSelectConversation={selectConversation}
                onDeleteConversation={deleteConversation}
              />
            </div>
          </SheetContent>
        </Sheet>

        {/* Main Chat Column */}
        <div className="relative flex min-w-0 flex-1 flex-col bg-background/40">
          {/* Chat Header */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Open conversation history"
                onClick={() => setMobileConvsOpen(true)}
                className="h-8 w-8 md:hidden"
              >
                <History className="h-4 w-4" />
              </Button>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary text-primary-foreground">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-semibold text-foreground">
                  HealthVault AI Assistant
                </h1>
                <p className="truncate text-xs text-subtle-foreground">
                  Grounded in your uploaded records and confirmed metrics
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={newConversation}
              className="md:hidden"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New
            </Button>
          </div>

          {/* Scrollable Messages Area */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="relative flex-1 overflow-y-auto px-4 py-6 sm:px-6"
          >
            <div className="mx-auto w-full max-w-[760px] space-y-6">
              {loadingMessages ? (
                <div className="space-y-4" aria-busy="true">
                  <div className="flex justify-end">
                    <Skeleton className="h-10 w-56 rounded-2xl" />
                  </div>
                  <div className="flex items-start gap-3">
                    <Skeleton className="h-7 w-7 shrink-0 rounded-[var(--radius-md)]" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </div>
                </div>
              ) : !activeConvId && messages.length === 0 ? (
                <div className="mx-auto max-w-xl py-8 sm:py-12">
                  <div className="text-center space-y-3">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-xl)] bg-primary-soft text-primary border border-primary/20">
                      <Sparkles className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2 className="text-xl font-semibold tracking-tight text-foreground">
                      Ask about your health records
                    </h2>
                    <p className="text-sm leading-6 text-muted-foreground">
                      I answer using your uploaded reports, medications, and
                      verified metrics, and cite every source.
                    </p>
                  </div>

                  <div className="mt-7 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {promptChips.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        disabled={sending}
                        className="flex items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-border bg-surface px-3.5 py-3 text-left text-xs font-medium text-foreground shadow-sm transition-colors hover:border-primary/35 hover:bg-primary-soft/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                      >
                        <span className="leading-5">{q}</span>
                        <Send
                          className="h-3.5 w-3.5 shrink-0 text-subtle-foreground"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>

                  <div className="mt-6 flex items-start gap-2.5 rounded-[var(--radius-lg)] border border-border bg-surface-2/60 px-4 py-3 text-xs leading-5 text-muted-foreground">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>
                      This assistant describes what your records show — it never
                      diagnoses, prescribes, or speculates beyond your data.
                    </span>
                  </div>
                </div>
              ) : (
                messages.map((msg) =>
                  msg.role === "user" ? (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-primary/15 bg-primary-soft px-4 py-2.5 text-[15px] leading-[26px] text-foreground whitespace-pre-wrap">
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex items-start gap-3">
                      <div
                        aria-hidden="true"
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-primary/20 bg-primary-soft text-primary"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                      </div>

                      <div className="min-w-0 flex-1 space-y-2.5">
                        {msg.content === "..." ? (
                          <div
                            className="flex items-center gap-1.5 py-2"
                            role="status"
                            aria-label="Assistant is typing"
                          >
                            {[0, 1, 2].map((i) => (
                              <span
                                key={i}
                                className="h-2 w-2 rounded-full bg-subtle-foreground animate-pulse"
                                style={{ animationDelay: `${i * 180}ms` }}
                              />
                            ))}
                            <span className="sr-only">Thinking...</span>
                          </div>
                        ) : (
                          <MessageContent content={msg.content} />
                        )}

                        {msg.citations && msg.citations.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="text-[11px] font-medium text-subtle-foreground">
                              Sources:
                            </span>
                            {msg.citations.map((c, idx) => (
                              <Link
                                key={`${c.id}-${idx}`}
                                href={
                                  c.type === "metric"
                                    ? `/metrics/${c.id}`
                                    : `/records/${c.id}`
                                }
                                className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-surface px-2 py-0.5 text-xs font-medium text-muted-foreground no-underline transition-colors hover:border-primary/35 hover:bg-primary-soft hover:text-primary"
                              >
                                {c.type === "metric" ? (
                                  <Activity
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <FileText
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{c.label}</span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                )
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Jump to latest floating pill */}
          {showJumpToLatest && messages.length > 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-32 z-20 flex justify-center">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => scrollToLatest("smooth")}
                className="pointer-events-auto rounded-full shadow-md"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                Jump to latest
              </Button>
            </div>
          )}

          {/* Sticky Bottom Composer */}
          <div className="shrink-0 border-t border-border bg-surface px-4 py-3 sm:px-6">
            <div className="mx-auto w-full max-w-[760px] space-y-2">
              <div
                className={cn(
                  "relative flex items-end gap-2 rounded-[var(--radius-xl)] border border-border-strong bg-surface p-2 shadow-sm transition-colors focus-within:border-primary",
                  sending && "border-primary/40"
                )}
              >
                {sending && (
                  <BorderBeam
                    size={140}
                    duration={6}
                    colorFrom="var(--primary)"
                    colorTo="var(--ring)"
                  />
                )}
                <Textarea
                  ref={textareaRef}
                  aria-label="Message HealthVault AI"
                  placeholder="Ask about your health records..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  rows={1}
                  disabled={sending}
                  className="min-h-[40px] max-h-[160px] flex-1 resize-none border-0 bg-transparent px-2 py-2 text-sm shadow-none focus-visible:ring-0"
                />
                <Button
                  id="assistant-send"
                  type="button"
                  variant="primary"
                  size="icon"
                  aria-label="Send message"
                  onClick={() => sendMessage()}
                  disabled={sending || !input.trim()}
                  className="shrink-0"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-subtle-foreground">
                <span>
                  HealthVault AI can make mistakes and is not medical advice.
                  Consult a doctor.
                </span>
                <span className="hidden sm:inline">
                  Enter to send · Shift+Enter for new line
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
