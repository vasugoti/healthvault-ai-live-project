"use client";

import { MessageSquare, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface ConversationItem {
  id: string;
  title: string;
  updated_at: string;
}

export interface ConversationSidebarProps {
  conversations: ConversationItem[];
  activeConvId: string | null;
  onNewConversation: () => void;
  onSelectConversation: (convId: string) => void;
  onDeleteConversation: (convId: string) => void;
}

export function ConversationSidebar({
  conversations,
  activeConvId,
  onNewConversation,
  onSelectConversation,
  onDeleteConversation,
}: ConversationSidebarProps) {
  return (
    <div className="flex h-full flex-col bg-surface-2/50">
      <div className="border-b border-border p-3.5">
        <Button
          type="button"
          variant="primary"
          onClick={onNewConversation}
          className="w-full"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New conversation
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.length === 0 ? (
          <div className="px-3 py-8 text-center text-xs text-subtle-foreground">
            No conversations yet
          </div>
        ) : (
          conversations.map((conv) => {
            const active = activeConvId === conv.id;
            return (
              <div
                key={conv.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectConversation(conv.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectConversation(conv.id);
                  }
                }}
                className={cn(
                  "group flex items-center gap-2 rounded-[var(--radius-md)] border px-2.5 py-2 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary/25 bg-primary-soft font-medium text-primary"
                    : "border-transparent text-foreground hover:bg-surface-2"
                )}
              >
                <MessageSquare
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    active ? "text-primary" : "text-subtle-foreground"
                  )}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate">{conv.title}</span>
                <button
                  type="button"
                  aria-label={`Delete ${conv.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteConversation(conv.id);
                  }}
                  className="rounded p-1 text-subtle-foreground opacity-60 transition-opacity hover:bg-surface hover:text-danger group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer border-0 bg-transparent"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
