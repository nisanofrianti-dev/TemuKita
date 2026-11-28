"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { CheckCheck, MessageSquare, Send } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTimeID, formatRelativeTimeID } from "@/lib/utils";

interface Participant {
  id: string;
  name: string;
  faculty: string;
  studyProgram: string;
}

interface ConversationSummary {
  id: string;
  participantOne: Participant;
  participantTwo: Participant;
  itemReport?: {
    id: string;
    title: string;
    type: string;
  } | null;
  messages: Array<{ content: string; createdAt: string }>;
  _count: { messages: number };
}

interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  sender: { id: string; name: string };
}

function MessagesContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const initialConvId = searchParams.get("c");

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(initialConvId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeConv, setActiveConv] = useState<ConversationSummary | null>(null);
  const [input, setInput] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/conversations");
      if (res.ok) {
        const data = await res.json();
        const list: ConversationSummary[] = data.conversations ?? [];
        setConversations(list);
        if (!activeId && list.length > 0) {
          setActiveId(list[0].id);
        }
      }
    } finally {
      setLoadingList(false);
    }
  }, [activeId]);

  const loadMessages = useCallback(async (convId: string) => {
    const res = await fetch(`/api/conversations/${convId}/messages`);
    if (res.ok) {
      const data = await res.json();
      setActiveConv(data.conversation);
      setMessages(data.messages ?? []);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await loadConversations();
    })();
  }, [loadConversations]);

  useEffect(() => {
    (async () => {
      if (!activeId) return;
      await loadMessages(activeId);
      const interval = setInterval(() => loadMessages(activeId), 5000);
      return () => clearInterval(interval);
    })();
  }, [activeId, loadMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activeId || !input.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/conversations/${activeId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: input }),
      });
      if (res.ok) {
        setInput("");
        await loadMessages(activeId);
        loadConversations();
      }
    } finally {
      setSending(false);
    }
  }

  const getOtherParticipant = (c: ConversationSummary) =>
    c.participantOne.id === session?.user?.id
      ? c.participantTwo
      : c.participantOne;

  return (
    <AppShell>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Pesan Langsung
          </h1>
          <p className="text-sm text-slate-600">
            Komunikasi aman antara pemilik dan penemu barang kampus.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-4 h-[620px]">
          {/* Conversation List */}
          <div className="lg:col-span-4 rounded-3xl bg-white border border-slate-200/80 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 font-bold text-sm text-slate-900">
              Daftar Percakapan
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {loadingList ? (
                <div className="p-4 space-y-3">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  Belum ada percakapan. Hubungi pelapor dari halaman detail
                  barang atau Smart Matching.
                </div>
              ) : (
                conversations.map((conv) => {
                  const other = getOtherParticipant(conv);
                  const lastMsg = conv.messages[0];
                  const isSelected = conv.id === activeId;
                  return (
                    <button
                      key={conv.id}
                      onClick={() => setActiveId(conv.id)}
                      className={`w-full text-left p-4 transition-colors cursor-pointer ${
                        isSelected ? "bg-blue-50/80" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {other.name}
                        </p>
                        {conv._count.messages > 0 && (
                          <span className="h-5 min-w-5 px-1.5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                            {conv._count.messages}
                          </span>
                        )}
                      </div>
                      {conv.itemReport && (
                        <p className="text-[11px] font-semibold text-blue-700 truncate mt-0.5">
                          Terkait: {conv.itemReport.title}
                        </p>
                      )}
                      {lastMsg && (
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <p className="text-xs text-slate-500 truncate">
                            {lastMsg.content}
                          </p>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {formatRelativeTimeID(lastMsg.createdAt)}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Thread */}
          <div className="lg:col-span-8 rounded-3xl bg-white border border-slate-200/80 overflow-hidden flex flex-col">
            {!activeId || !activeConv ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                <MessageSquare className="w-10 h-10 mb-2 text-blue-200" />
                <p className="text-sm font-semibold text-slate-600">
                  Pilih percakapan untuk mulai berkirim pesan
                </p>
              </div>
            ) : (
              <>
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {getOtherParticipant(activeConv).name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {getOtherParticipant(activeConv).faculty} •{" "}
                      {getOtherParticipant(activeConv).studyProgram}
                    </p>
                  </div>
                  {activeConv.itemReport && (
                    <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700 truncate max-w-[220px]">
                      {activeConv.itemReport.title}
                    </span>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/40">
                  {messages.map((msg) => {
                    const isMine = msg.senderId === session?.user?.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isMine ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                            isMine
                              ? "bg-blue-600 text-white rounded-br-sm"
                              : "bg-white text-slate-800 border border-slate-200 rounded-bl-sm"
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap">
                            {msg.content}
                          </p>
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                          <span>{formatDateTimeID(msg.createdAt)}</span>
                          {isMine && (
                            <CheckCheck
                              className={`w-3.5 h-3.5 ${
                                msg.isRead ? "text-blue-600" : "text-slate-300"
                              }`}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={endRef} />
                </div>

                <form
                  onSubmit={handleSend}
                  className="p-3.5 border-t border-slate-100 bg-white flex items-center gap-2.5"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Tulis pesan untuk verifikasi atau koordinasi..."
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                  <Button
                    type="submit"
                    disabled={sending || !input.trim()}
                    className="gap-1.5 rounded-xl"
                  >
                    <Send className="w-4 h-4" />
                    Kirim
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Memuat pesan...</div>}>
      <MessagesContent />
    </Suspense>
  );
}

