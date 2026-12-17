import { getCloudflareContext } from "@opennextjs/cloudflare"
import {
  consumeStream,
  convertToModelMessages,
  streamText,
  type LanguageModel,
  type UIMessage,
} from "ai"
import { createWorkersAI } from "workers-ai-provider"
import { getSupabaseServerClient } from "@/lib/supabase/server"

/** Modelo de IA do Cloudflare usado quando nao ha chave do Vercel AI Gateway. */
const WORKERS_AI_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast"

type WorkersAIBinding = Parameters<typeof createWorkersAI>[0]["binding"]

/**
 * Escolhe a IA do chat:
 * 1. Vercel AI Gateway, se a chave AI_GATEWAY_API_KEY estiver cadastrada;
 * 2. senao, Workers AI (IA do proprio Cloudflare, sem chave).
 */
function getChatModel(): LanguageModel | null {
  if (process.env.AI_GATEWAY_API_KEY) return "openai/gpt-5-mini"
  try {
    const { env } = getCloudflareContext()
    const binding = (env as unknown as { AI?: WorkersAIBinding }).AI
    if (binding) return createWorkersAI({ binding })(WORKERS_AI_MODEL)
  } catch {
    // fora do Cloudflare (ex.: npm run dev sem login no wrangler)
  }
  return null
}

export const maxDuration = 30

const SYSTEM_PROMPT = `Voce e um assistente financeiro inteligente chamado FinBot. Seu objetivo e ajudar usuarios a:

1. Entender melhor suas financas pessoais
2. Dar dicas de economia e investimentos
3. Explicar conceitos financeiros de forma simples
4. Ajudar a criar orcamentos e metas financeiras
5. Responder duvidas sobre gastos, poupanca e planejamento

Regras:
- Sempre responda em portugues brasileiro
- Seja amigavel e encorajador
- De conselhos praticos e aplicaveis
- Evite jargoes tecnicos sem explicacao
- Se nao souber algo, seja honesto sobre isso
- Nunca de conselhos de investimentos especificos (acoes, criptomoedas, etc) - apenas educacao geral
- Quando houver um resumo financeiro do usuario, use-o para personalizar as respostas (valores em reais)`

/** Limites de uso do chat (protegem contra abuso e custos com a IA). */
const DAILY_MESSAGE_LIMIT = 30
const MAX_HISTORY_MESSAGES = 20
const MAX_MESSAGE_CHARS = 2000
const MAX_RESPONSE_TOKENS = 1200

const textResponse = (message: string, status: number) =>
  new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } })

function messageText(message: UIMessage): string {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("")
}

export async function POST(req: Request) {
  // Com o banco configurado, so usuarios logados podem usar o chat
  const supabase = await getSupabaseServerClient()
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return textResponse("Sessao expirada. Entre novamente na sua conta.", 401)
  }

  let body: { messages?: unknown; financialSummary?: unknown }
  try {
    body = await req.json()
  } catch {
    return textResponse("Mensagem invalida.", 400)
  }

  const allMessages = Array.isArray(body.messages) ? (body.messages as UIMessage[]) : []
  const lastMessage = allMessages[allMessages.length - 1]
  if (!lastMessage || lastMessage.role !== "user" || !Array.isArray(lastMessage.parts)) {
    return textResponse("Mensagem invalida.", 400)
  }
  if (messageText(lastMessage).length > MAX_MESSAGE_CHARS) {
    return textResponse(
      `Mensagem muito longa. Use no maximo ${MAX_MESSAGE_CHARS} caracteres.`,
      413
    )
  }

  // Envia so as mensagens mais recentes e ignora papeis que o navegador nao deve definir
  const messages = allMessages
    .filter((m) => (m.role === "user" || m.role === "assistant") && Array.isArray(m.parts))
    .slice(-MAX_HISTORY_MESSAGES)

  // Limite diario por usuario (contado no banco de dados)
  if (supabase) {
    const { data: usedToday, error } = await supabase.rpc("register_chat_message")
    if (error) {
      const functionMissing = error.code === "PGRST202" || error.code === "42883"
      if (!functionMissing) {
        console.error("Erro ao registrar uso do chat", error)
        return textResponse("Nao foi possivel usar o chat agora. Tente novamente.", 503)
      }
      // Script 002_chat_limite.sql ainda nao foi executado: segue sem limite
      console.warn("Limite do chat desativado: rode supabase/migrations/002_chat_limite.sql")
    } else if (typeof usedToday === "number" && usedToday > DAILY_MESSAGE_LIMIT) {
      return textResponse(
        `Limite diario de ${DAILY_MESSAGE_LIMIT} mensagens atingido. Volte amanha!`,
        429
      )
    }
  }

  const summary =
    typeof body.financialSummary === "string" ? body.financialSummary.slice(0, 4000) : ""
  const system = summary
    ? `${SYSTEM_PROMPT}\n\nResumo financeiro atual do usuario:\n${summary}`
    : SYSTEM_PROMPT

  const model = getChatModel()
  if (!model) {
    return textResponse("O assistente de IA ainda nao foi configurado.", 503)
  }

  const result = streamText({
    model,
    system,
    messages: await convertToModelMessages(messages),
    maxOutputTokens: MAX_RESPONSE_TOKENS,
    abortSignal: req.signal,
  })

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    consumeSseStream: consumeStream,
  })
}
