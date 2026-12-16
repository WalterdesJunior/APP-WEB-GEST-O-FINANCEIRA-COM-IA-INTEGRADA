# FinControl: Gestão Financeira com IA Integrada

Aplicativo web de controle financeiro pessoal que funciona **no PC e no celular** (pode ser
instalado na tela inicial como um app). Tem cadastro de usuários e banco de dados na nuvem, então
os dados ficam sincronizados entre todos os aparelhos em que você entrar com a mesma conta.

## Funcionalidades

- **Cadastro e login** com e-mail e senha, confirmação por e-mail e recuperação de senha
- **Banco de dados (Supabase/PostgreSQL)**: cada usuário só acessa os próprios dados
  (Row Level Security)
- **Sincronização em tempo real**: o que você lança no celular aparece no PC na hora
- **Dashboard**: saldo, entradas e saídas, gastos por categoria, evolução mensal
- **Transações**: cadastro, busca, filtro e exclusão (com opção de desfazer)
- **Metas financeiras**: acompanhamento de progresso e depósitos
- **Insights**: análises automáticas calculadas a partir dos seus dados
- **Chat IA (FinBot)**: assistente que responde com base no seu resumo financeiro
- **Layout responsivo**: barra lateral no PC, barra de navegação inferior no celular
- **PWA**: instalável no Android, iPhone e PC, e abre as páginas já visitadas mesmo sem internet
- **Backup**: exportar e importar os dados em JSON

## Configuração (passo a passo)

### 1. Criar o banco de dados no Supabase (gratuito)

1. Crie uma conta em <https://supabase.com> e clique em **New project**.
2. No projeto, abra **SQL Editor → New query**, cole todo o conteúdo do arquivo
   [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql) e clique em **Run**.
   Isso cria as tabelas, as regras de segurança e a sincronização em tempo real.
3. Em **Authentication → URL Configuration**:
   - **Site URL**: o endereço do app (ex.: `https://seu-app.vercel.app`; para testar local
     use `http://localhost:3000`)
   - **Redirect URLs**: adicione `https://seu-app.vercel.app/auth/callback` e
     `http://localhost:3000/auth/callback`
4. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public**.

### 2. Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

```
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-publica
AI_GATEWAY_API_KEY=sua-chave-do-vercel-ai-gateway
```

> Sem as variáveis do Supabase o app roda em **modo local**: sem login e com os dados salvos
> apenas no navegador. Serve para testar, mas não sincroniza entre aparelhos.

### 3. Rodar no computador

```bash
npm install
npm run dev
```

Abra <http://localhost:3000>. Para testar no celular na mesma rede Wi-Fi, use o IP do computador
(ex.: `http://192.168.0.10:3000`).

### 4. Publicar (Vercel)

1. Importe este repositório em <https://vercel.com/new>.
2. Cadastre as mesmas variáveis de ambiente do passo 2 em **Settings → Environment Variables**.
3. Depois do deploy, atualize a **Site URL** e as **Redirect URLs** no Supabase com o endereço
   final.

### 5. Instalar no celular

- **Android (Chrome)**: abra o site → menu ⋮ → **Instalar app**
- **iPhone (Safari)**: abra o site → **Compartilhar** → **Adicionar à Tela de Início**
- **PC (Chrome/Edge)**: ícone de instalar na barra de endereço

A página **Configurações** do app também mostra essas instruções.

## Estrutura

| Caminho | O que é |
| --- | --- |
| `app/` | Páginas (dashboard, transações, metas, chat, insights, configurações, login, cadastro) |
| `app/api/chat/route.ts` | API do assistente de IA (exige login quando o Supabase está ativo) |
| `lib/finance-context.tsx` | Camada de dados: lê e grava no Supabase (ou no navegador, no modo local) |
| `lib/auth-context.tsx` | Sessão do usuário logado |
| `lib/supabase/` | Clientes do Supabase (navegador e servidor) |
| `proxy.ts` | Protege as páginas: quem não está logado é levado para `/login` |
| `supabase/migrations/` | Script SQL do banco de dados |
| `public/sw.js`, `app/manifest.ts` | Recursos do app instalável (PWA) |

## Tecnologias

Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Recharts, Supabase (Auth +
PostgreSQL + Realtime) e Vercel AI SDK.
