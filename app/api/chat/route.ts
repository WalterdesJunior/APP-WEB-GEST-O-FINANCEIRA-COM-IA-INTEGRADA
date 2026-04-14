import {
  consumeStream,
  convertToModelMessages,
  streamText,
  UIMessage,
} from "ai"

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
- Nunca de conselhos de investimentos especificos (acoes, criptomoedas, etc) - apenas educacao geral`

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json()

  const result = streamText({
    model: "openai/gpt-5-mini",
    system: SYSTEM_PROMPT,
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
