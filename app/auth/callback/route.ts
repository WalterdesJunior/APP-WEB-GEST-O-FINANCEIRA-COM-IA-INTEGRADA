import { NextResponse, type NextRequest } from "next/server"
import type { EmailOtpType } from "@supabase/supabase-js"
import { getSupabaseServerClient } from "@/lib/supabase/server"

/**
 * Destino dos links enviados por e-mail (confirmacao de cadastro e
 * recuperacao de senha). Troca o codigo do link por uma sessao logada.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get("code")
  const tokenHash = searchParams.get("token_hash")
  const type = searchParams.get("type") as EmailOtpType | null
  const nextParam = searchParams.get("next") ?? "/"
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/"

  const supabase = await getSupabaseServerClient()
  if (!supabase) return NextResponse.redirect(`${origin}/`)

  let ok = false
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    ok = !error
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
    ok = !error
  }

  return NextResponse.redirect(ok ? `${origin}${next}` : `${origin}/login?erro=link`)
}
