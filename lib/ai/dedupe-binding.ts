/**
 * Alguns modelos do Workers AI (ex.: Mistral) mandam cada pedaco da resposta
 * em dois formatos no mesmo evento: { response: "Oi", choices: [{ delta: { content: "Oi" } }] }.
 * O workers-ai-provider le os dois e o texto aparece duplicado ("OiOi").
 * Este involucro deixa so o "response" quando os dois vem juntos (inclusive quando
 * o "response" vem como numero, o que acontece com digitos).
 */

/** Corrige um evento SSE ("data: {...}"). Exportado para teste. */
export function dedupeSseLine(line: string): string {
  if (!line.startsWith("data:")) return line
  const payload = line.slice(5).trim()
  if (!payload || payload === "[DONE]") return line
  try {
    const event = JSON.parse(payload)
    const delta = event?.choices?.[0]?.delta
    // "response" pode vir como numero (ex.: 7) quando o pedaco e um digito
    const response = event?.response
    if (response != null && response !== "" && delta && "content" in delta) {
      delete delta.content
      return `data: ${JSON.stringify(event)}`
    }
  } catch {
    // evento que nao e JSON: passa como veio
  }
  return line
}

function dedupeStream(stream: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  let buffer = ""
  return stream.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""
        if (lines.length) controller.enqueue(encoder.encode(lines.map(dedupeSseLine).join("\n") + "\n"))
      },
      flush(controller) {
        buffer += decoder.decode()
        if (buffer) controller.enqueue(encoder.encode(dedupeSseLine(buffer)))
      },
    })
  )
}

/** Envolve o binding "AI" do Cloudflare corrigindo as respostas em streaming. */
export function withDedupedStreams<T extends object>(binding: T): T {
  return new Proxy(binding, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver)
      if (prop !== "run" || typeof value !== "function") return value
      return async (...args: unknown[]) => {
        const result = await value.apply(target, args)
        if (result instanceof ReadableStream) return dedupeStream(result)
        if (result instanceof Response && result.body) {
          return new Response(dedupeStream(result.body), {
            status: result.status,
            statusText: result.statusText,
            headers: result.headers,
          })
        }
        return result
      }
    },
  })
}
