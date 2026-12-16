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

export async function POST(req: Request) {
  // Com o banco configurado, so usuarios logados podem usar o chat
  const supabase = await getSupabaseServerClient()
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return new Response("Nao autorizado", { status: 401 })
  }

  const { messages, financialSummary }: { messages: UIMessage[]; financialSummary?: unknown } =
    await req.json()

  const summary =
    typeof financialSummary === "string" ? financialSummary.slice(0, 4000) : ""
  const system = summary
    ? `${SYSTEM_PROMPT}\n\nResumo financeiro atual do usuario:\n${summary}`
    : SYSTEM_PROMPT

  const model = getChatModel()
  if (!model) {
    return new Response(
      "IA nao configurada: publique no Cloudflare (Workers AI) ou cadastre AI_GATEWAY_API_KEY.",
      { status: 503 }
    )
  }

  const result = streamText({
    model,
    system,
    messages: await convertToModelMessages(messages),
    abortSignal: req.signal,
  })

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    onFinish: async ({ isAborted }) => {
      if (isAborted) return
    },
    consumeSseStream: consumeStream,
  })
}
