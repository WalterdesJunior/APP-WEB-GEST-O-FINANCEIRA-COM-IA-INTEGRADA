"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Send, Bot, User, Sparkles, MessageCircleQuestion } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useFinance } from "@/lib/finance-context"
import { buildFinancialSummary } from "@/lib/store"

/** Mensagens de erro que a API do chat devolve em portugues, prontas para mostrar. */
const KNOWN_ERRORS = ["Limite diario", "Mensagem", "Sessao expirada", "Nao foi possivel", "O assistente"]

function chatErrorMessage(error: Error): string {
  const text = error.message?.trim() ?? ""
  if (KNOWN_ERRORS.some((prefix) => text.startsWith(prefix))) return text
  return "Não foi possível obter resposta do assistente agora. Tente novamente em alguns instantes."
}

const suggestedQuestions = [
  "Como posso começar a economizar dinheiro?",
  "Qual a diferença entre poupança e investimentos?",
  "Como criar um orçamento mensal?",
  "Analise meus gastos deste mês",
]

function BotAvatar({ size = "sm" }: { size?: "sm" | "lg" }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center bg-gradient-to-br from-[#2cc4b5] to-[#178f86] shadow-[0_6px_20px_-8px_rgba(44,196,181,0.7)]",
        size === "lg" ? "h-12 w-12 rounded-xl" : "h-9 w-9 rounded-lg"
      )}
    >
      <Bot className={cn("text-[#03211e]", size === "lg" ? "h-6 w-6" : "h-5 w-5")} />
    </span>
  )
}

export default function ChatPage() {
  const [input, setInput] = useState("")
  const { transactions, goals } = useFinance()
  // Resumo financeiro enviado junto com cada pergunta para respostas personalizadas
  const summaryRef = useRef("")
  summaryRef.current = useMemo(
    () => buildFinancialSummary(transactions, goals),
    [transactions, goals]
  )
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: () => ({ financialSummary: summaryRef.current }),
      }),
    []
  )
  const { messages, sendMessage, status, error } = useChat({ transport })
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages, status])

  const isLoading = status === "streaming" || status === "submitted"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage({ text: input })
    setInput("")
  }

  const handleSuggestion = (question: string) => {
    if (isLoading) return
    sendMessage({ text: question })
  }

  return (
    <div className="flex h-[calc(100dvh-var(--app-chrome))] flex-col">
      <header className="hidden border-b border-white/[0.07] px-8 py-5 md:block">
        <div className="mx-auto flex max-w-4xl items-center gap-4">
          <BotAvatar size="lg" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Chat IA</h1>
            <p className="text-[15px] text-[#b4bfc1]">
              FinBot, seu assistente financeiro. Ele conhece seus lançamentos e metas.
            </p>
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-8">
        {messages.length === 0 ? (
          <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center py-6 sm:py-12">
            <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#12302f]">
              <Sparkles className="h-8 w-8 text-[#2cc4b5]" />
            </span>
            <h2 className="mb-2 text-2xl font-bold tracking-tight text-white">Olá! Sou o FinBot</h2>
            <p className="mb-8 max-w-md text-center text-[15px] text-[#b4bfc1]">
              Pergunte sobre seus gastos, como economizar ou como chegar nas suas metas.
            </p>
            <div className="grid w-full gap-3 sm:grid-cols-2">
              {suggestedQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  className="group flex items-center gap-3 rounded-xl border border-white/[0.07] bg-gradient-to-b from-[#0d1517] to-[#0a1012] px-4 py-3.5 text-left text-sm font-medium text-[#dbe3e4] transition-colors hover:border-[#2cc4b5]/40 hover:text-white"
                  onClick={() => handleSuggestion(question)}
                >
                  <MessageCircleQuestion className="h-5 w-5 shrink-0 text-[#2cc4b5]" />
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-4xl space-y-5">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn("flex gap-3", message.role === "user" ? "justify-end" : "justify-start")}
              >
                {message.role === "assistant" && <BotAvatar />}
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%]",
                    message.role === "user"
                      ? "rounded-tr-md bg-gradient-to-b from-[#2bbfb1] to-[#1f9f94] text-[#03211e]"
                      : "rounded-tl-md border border-white/[0.07] bg-[#0f171a] text-[#e6eded]"
                  )}
                >
                  {message.parts.map((part, index) =>
                    part.type === "text" ? (
                      <p
                        key={index}
                        className={cn(
                          "whitespace-pre-wrap text-[15px] leading-relaxed",
                          message.role === "user" && "font-medium"
                        )}
                      >
                        {part.text}
                      </p>
                    ) : null
                  )}
                </div>
                {message.role === "user" && (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#141e20]">
                    <User className="h-5 w-5 text-[#c9d3d4]" />
                  </span>
                )}
              </div>
            ))}
            {isLoading && messages[messages.length - 1]?.role === "user" && (
              <div className="flex gap-3">
                <BotAvatar />
                <div className="rounded-2xl rounded-tl-md border border-white/[0.07] bg-[#0f171a] px-4 py-4">
                  <div className="flex gap-1.5">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#2cc4b5] [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#2cc4b5] [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#2cc4b5]" />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {error && (
          <p className="mx-auto mt-4 max-w-4xl rounded-xl border border-[#ef4b5a]/30 bg-[#3a1419]/60 p-3 text-sm text-[#ff8a95]">
            {chatErrorMessage(error)}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-white/[0.07] bg-[#080d0f] px-3 py-3 sm:px-8 sm:py-4">
        <form onSubmit={handleSubmit} className="mx-auto flex max-w-4xl gap-2.5">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite sua pergunta..."
            aria-label="Sua pergunta"
            maxLength={2000}
            disabled={isLoading}
            className="h-12 flex-1 rounded-xl border-white/[0.1] bg-[#0b1214] px-4 text-[15px] dark:bg-[#0b1214]"
          />
          <Button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="h-12 w-12 rounded-xl bg-gradient-to-b from-[#2bbfb1] to-[#1f9f94] p-0 text-[#03211e] hover:from-[#33cbbc] hover:to-[#22aa9e]"
          >
            <Send className="h-5 w-5" />
            <span className="sr-only">Enviar mensagem</span>
          </Button>
        </form>
      </div>
    </div>
  )
}
