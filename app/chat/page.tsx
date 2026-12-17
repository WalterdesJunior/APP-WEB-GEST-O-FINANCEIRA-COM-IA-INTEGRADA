"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Send, Bot, User, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { useFinance } from "@/lib/finance-context"
import { buildFinancialSummary } from "@/lib/store"

/** Mensagens de erro que a API do chat devolve em portugues, prontas para mostrar. */
const KNOWN_ERRORS = ["Limite diario", "Mensagem", "Sessao expirada", "Nao foi possivel", "O assistente"]

function chatErrorMessage(error: Error): string {
  const text = error.message?.trim() ?? ""
  if (KNOWN_ERRORS.some((prefix) => text.startsWith(prefix))) return text
  return "Nao foi possivel obter resposta do assistente agora. Tente novamente em alguns instantes."
}

const suggestedQuestions = [
  "Como posso comecar a economizar dinheiro?",
  "Qual a diferenca entre poupanca e investimentos?",
  "Como criar um orcamento mensal?",
  "Analise meus gastos deste mes",
]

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
        <header className="hidden border-b border-border p-4 md:block">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-foreground">
                FinBot - Assistente Financeiro
              </h1>
              <p className="text-sm text-muted-foreground">
                Tire suas duvidas sobre financas pessoais
              </p>
            </div>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-6 sm:py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Ola! Sou o FinBot
              </h2>
              <p className="text-muted-foreground text-center max-w-md mb-8">
                Estou aqui para ajudar voce com suas duvidas sobre financas
                pessoais, economia e planejamento financeiro.
              </p>
              <div className="grid w-full max-w-lg gap-2 sm:grid-cols-2">
                {suggestedQuestions.map((question) => (
                  <Button
                    key={question}
                    variant="outline"
                    className="h-auto p-3 text-left text-sm whitespace-normal"
                    onClick={() => handleSuggestion(question)}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-w-3xl mx-auto">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {message.role === "assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
                      <Bot className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}
                  <Card
                    className={cn(
                      "max-w-[85%] gap-0 py-0 sm:max-w-[80%]",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground border-0"
                        : "bg-card border-border"
                    )}
                  >
                    <CardContent className="p-3">
                      {message.parts.map((part, index) => {
                        if (part.type === "text") {
                          return (
                            <p
                              key={index}
                              className="text-sm whitespace-pre-wrap"
                            >
                              {part.text}
                            </p>
                          )
                        }
                        return null
                      })}
                    </CardContent>
                  </Card>
                  {message.role === "user" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary">
                      <User className="h-4 w-4 text-secondary-foreground" />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && messages[messages.length - 1]?.role === "user" && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <Card className="bg-card border-border py-0">
                    <CardContent className="p-3">
                      <div className="flex gap-1">
                        <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.3s]" />
                        <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.15s]" />
                        <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}
          {error && (
            <p className="mx-auto mt-4 max-w-3xl rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {chatErrorMessage(error)}
            </p>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-border bg-background p-3 sm:p-4">
          <form
            onSubmit={handleSubmit}
            className="flex gap-2 max-w-3xl mx-auto"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite sua pergunta..."
              maxLength={2000}
              disabled={isLoading}
              className="flex-1"
            />
            <Button type="submit" disabled={isLoading || !input.trim()}>
              <Send className="h-4 w-4" />
              <span className="sr-only">Enviar mensagem</span>
            </Button>
          </form>
        </div>
      </div>
  )
}
