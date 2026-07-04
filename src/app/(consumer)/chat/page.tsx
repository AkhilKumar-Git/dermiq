"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Send, MessageCircle, Trash2, Bot, User } from "lucide-react"
import { AppHeader } from "@/components/app/AppHeader"
import { getChatMessages, saveChatMessage, updateChatMessage, clearChatMessages } from "@/lib/db"

interface Message {
  role: "user" | "assistant"
  content: string
  dbId?: string
}

const SUGGESTED_PROMPTS = [
  "What skincare routine suits oily skin?",
  "How do I find my skin undertone?",
  "What colors look best on warm undertones?",
  "How can I reduce dark circles naturally?",
  "What's the best SPF for daily use?",
  "Give me a minimalist capsule wardrobe guide.",
]

function ChatBubble({ message, isStreaming }: { message: Message; isStreaming?: boolean }) {
  const isUser = message.role === "user"
  return (
    <div className={`flex items-end gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser ? "bg-teal" : "bg-lavender"
        }`}
      >
        {isUser ? (
          <User className="h-4 w-4 text-white" />
        ) : (
          <Bot className="h-4 w-4 text-teal" />
        )}
      </div>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "rounded-br-sm bg-teal text-white"
            : "rounded-bl-sm border border-slate-100 bg-white text-slate"
        }`}
      >
        {message.content || (
          isStreaming ? (
            <span className="inline-flex items-center gap-1">
              <span className="animate-bounce delay-0 h-1.5 w-1.5 rounded-full bg-teal/60" />
              <span className="animate-bounce h-1.5 w-1.5 rounded-full bg-teal/60" style={{ animationDelay: "0.15s" }} />
              <span className="animate-bounce h-1.5 w-1.5 rounded-full bg-teal/60" style={{ animationDelay: "0.3s" }} />
            </span>
          ) : null
        )}
        {isStreaming && message.content && (
          <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-teal" />
        )}
      </div>
    </div>
  )
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // Load chat history on mount
  useEffect(() => {
    const load = async () => {
      const history = await getChatMessages()
      setMessages(history.map((m) => ({ role: m.role, content: m.content, dbId: m.id })))
      setLoadingHistory(false)
    }
    void load()
  }, [])

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim()
      if (!trimmed || isStreaming) return

      // Save user message to DB
      const userDbId = await saveChatMessage("user", trimmed)
      const userMsg: Message = { role: "user", content: trimmed, dbId: userDbId ?? undefined }
      const historyForApi = messages.map(({ role, content }) => ({ role, content }))
      const updatedHistory = [...historyForApi, { role: "user" as const, content: trimmed }]

      setMessages((prev) => [...prev, userMsg, { role: "assistant", content: "" }])
      setInput("")
      setIsStreaming(true)

      // Save empty assistant message placeholder
      const assistantDbId = await saveChatMessage("assistant", "…")

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: updatedHistory }),
        })

        if (!res.ok || !res.body) throw new Error("Failed to get response")

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let accumulated = ""

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          accumulated += decoder.decode(value, { stream: true })
          const snapshot = accumulated
          setMessages((prev) => [
            ...prev.slice(0, -1),
            { role: "assistant", content: snapshot, dbId: assistantDbId ?? undefined },
          ])
        }

        // Persist final assistant content
        if (assistantDbId && accumulated) {
          void updateChatMessage(assistantDbId, accumulated)
        }
      } catch {
        const errorMsg = "Sorry, something went wrong. Please try again."
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: "assistant", content: errorMsg, dbId: assistantDbId ?? undefined },
        ])
        if (assistantDbId) void updateChatMessage(assistantDbId, errorMsg)
      } finally {
        setIsStreaming(false)
      }
    },
    [messages, isStreaming]
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void sendMessage(input)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      void sendMessage(input)
    }
  }

  const handleClearChat = async () => {
    await clearChatMessages()
    setMessages([])
    setInput("")
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <AppHeader title="AI Stylist Chat" subtitle="Your personal DermIQ assistant" />

      {messages.length > 0 && (
        <div className="flex items-center justify-end border-b border-slate-100 bg-white px-4 py-2 sm:px-8">
          <button
            type="button"
            onClick={() => void handleClearChat()}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-muted transition-colors hover:bg-red-50 hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear chat
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto bg-slate-50/30 px-4 py-6 sm:px-8">
        {loadingHistory ? (
          <div className="flex h-40 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-teal/20 border-t-teal" />
          </div>
        ) : messages.length === 0 ? (
          <div className="mx-auto max-w-xl">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal/10">
                <MessageCircle className="h-8 w-8 text-teal" />
              </div>
              <h2 className="text-lg font-semibold text-slate">Your AI Stylist is ready</h2>
              <p className="mt-1 text-sm text-slate-muted">
                Ask anything about skincare, style, grooming, or your personal DermIQ analysis.
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="rounded-xl border border-slate-100 bg-white px-4 py-3 text-left text-sm text-slate-muted transition-all hover:border-teal/30 hover:text-slate hover:shadow-sm"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl space-y-5">
            {messages.map((msg, i) => (
              <ChatBubble
                key={msg.dbId ?? i}
                message={msg}
                isStreaming={isStreaming && i === messages.length - 1 && msg.role === "assistant"}
              />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="border-t border-slate-100 bg-white px-4 py-4 sm:px-8">
        <form onSubmit={handleSubmit} className="mx-auto flex max-w-2xl items-end gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about skincare, style, or your analysis…"
            rows={1}
            disabled={isStreaming}
            className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate placeholder-slate-muted outline-none transition-all focus:border-teal focus:bg-white focus:ring-1 focus:ring-teal/20 disabled:opacity-50"
            style={{ maxHeight: "120px" }}
            onInput={(e) => {
              const el = e.currentTarget
              el.style.height = "auto"
              el.style.height = `${Math.min(el.scrollHeight, 120)}px`
            }}
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal text-white shadow-sm transition-all hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-2 text-center text-xs text-slate-muted">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}
