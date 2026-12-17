import { Fragment, type ReactNode } from "react"

/** Troca **negrito** por <strong>. */
function inline(text: string, keyBase: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={`${keyBase}-${i}`} className="font-semibold text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={`${keyBase}-${i}`}>{part}</Fragment>
    )
  )
}

type Block =
  | { kind: "p"; lines: string[] }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "h"; text: string }

const BULLET = /^\s*[-*•]\s+(.*)$/
const NUMBER = /^\s*\d+[.)]\s+(.*)$/
const HEADING = /^\s*#{1,6}\s+(.*)$/

function parse(text: string): Block[] {
  const blocks: Block[] = []
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const line = raw.trimEnd()
    const last = blocks[blocks.length - 1]
    let m: RegExpMatchArray | null
    if (!line.trim()) {
      blocks.push({ kind: "p", lines: [] })
    } else if ((m = line.match(HEADING))) {
      blocks.push({ kind: "h", text: m[1] })
    } else if ((m = line.match(BULLET))) {
      if (last?.kind === "ul") last.items.push(m[1])
      else blocks.push({ kind: "ul", items: [m[1]] })
    } else if ((m = line.match(NUMBER))) {
      if (last?.kind === "ol") last.items.push(m[1])
      else blocks.push({ kind: "ol", items: [m[1]] })
    } else if (last?.kind === "p") {
      last.lines.push(line)
    } else {
      blocks.push({ kind: "p", lines: [line] })
    }
  }
  return blocks.filter((b) => b.kind !== "p" || b.lines.length > 0)
}

/** Texto da resposta da IA com paragrafos, listas e negrito. */
export function ChatText({ text }: { text: string }) {
  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed">
      {parse(text).map((b, i) => {
        if (b.kind === "h")
          return (
            <p key={i} className="font-semibold text-white">
              {inline(b.text.replace(/\*\*/g, ""), `h${i}`)}
            </p>
          )
        if (b.kind === "ul")
          return (
            <ul key={i} className="space-y-1.5 pl-1">
              {b.items.map((item, j) => (
                <li key={j} className="flex gap-2.5">
                  <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#2cc4b5]" />
                  <span>{inline(item, `u${i}-${j}`)}</span>
                </li>
              ))}
            </ul>
          )
        if (b.kind === "ol")
          return (
            <ol key={i} className="space-y-1.5 pl-1">
              {b.items.map((item, j) => (
                <li key={j} className="flex gap-2.5">
                  <span className="min-w-4 shrink-0 font-semibold text-[#2cc4b5]">{j + 1}.</span>
                  <span>{inline(item, `o${i}-${j}`)}</span>
                </li>
              ))}
            </ol>
          )
        return (
          <p key={i} className="whitespace-pre-wrap">
            {inline(b.lines.join("\n"), `p${i}`)}
          </p>
        )
      })}
    </div>
  )
}
