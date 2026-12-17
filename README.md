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
   Depois, numa nova query, rode também
   [`supabase/migrations/002_chat_limite.sql`](supabase/migrations/002_chat_limite.sql)
   (limite diário de mensagens no Chat IA) e
   [`supabase/migrations/003_parcelas.sql`](supabase/migrations/003_parcelas.sql)
   (compras parceladas e entradas que se repetem todo mês) e
   [`supabase/migrations/004_pago.sql`](supabase/migrations/004_pago.sql)
   (marcar contas como pagas e contas fixas mensais).
3. Em **Authentication → URL Configuration**:
   - **Site URL**: o endereço do app (ex.: `https://fincontrol.SUA-CONTA.workers.dev`; para testar local
     use `http://localhost:3000`)
   - **Redirect URLs**: adicione `https://fincontrol.SUA-CONTA.workers.dev/auth/callback` e
     `http://localhost:3000/auth/callback`
4. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public**.

### 2. Rodar no computador (opcional)

Copie `.env.example` para `.env.local`, preencha e rode:

```bash
npm install
npm run dev
```

Abra <http://localhost:3000>. Para testar no celular na mesma rede Wi-Fi, use o IP do computador
(ex.: `http://192.168.0.10:3000`).

> Sem as variáveis do Supabase o app roda em **modo local**: sem login e com os dados salvos
> apenas no navegador. Serve para testar, mas não sincroniza entre aparelhos.

### 3. Publicar no Cloudflare (Workers)

O projeto já está configurado para o Cloudflare Workers com o adaptador
[OpenNext](https://opennext.js.org/cloudflare) (arquivos `wrangler.jsonc` e `open-next.config.ts`).
Não é preciso criar banco, KV nem R2 no Cloudflare: os dados ficam no Supabase.

1. No painel do Cloudflare: **Workers & Pages → Create → Import a repository** e escolha este
   repositório do GitHub.
2. Preencha:
   - **Project name**: `fincontrol` (precisa ser igual ao `name` do `wrangler.jsonc`)
   - **Build command**: `npx opennextjs-cloudflare build`
   - **Deploy command**: `npx opennextjs-cloudflare deploy`
3. Em **Advanced settings → Build variables**, adicione (são lidas durante o build):
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://SEU-PROJETO.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = chave *publishable* ou *anon* do Supabase
4. Clique em **Deploy**. O endereço será algo como `https://fincontrol.SUA-CONTA.workers.dev`.
5. O **Chat IA** usa o Workers AI (IA do próprio Cloudflare, com cota gratuita diária) e
   funciona sem configurar nada. Opcional: para usar outro modelo pelo Vercel AI Gateway,
   cadastre o segredo `AI_GATEWAY_API_KEY` em **Settings → Variables and Secrets** do Worker.
6. No Supabase, em **Authentication → URL Configuration**, coloque o endereço do Worker em
   **Site URL** e adicione `https://fincontrol.SUA-CONTA.workers.dev/auth/callback` em
   **Redirect URLs**.

A cada `push` na branch `main`, o Cloudflare publica a nova versão automaticamente.

Alternativa pelo terminal (depois de `npx wrangler login`): `npm run deploy`.
Para testar a versão do Cloudflare localmente: `npm run preview`.

### 4. Instalar no celular

- **Android (Chrome)**: abra o site → menu ⋮ → **Instalar app**
- **iPhone (Safari)**: abra o site → **Compartilhar** → **Adicionar à Tela de Início**
- **PC (Chrome/Edge)**: ícone de instalar na barra de endereço

A página **Configurações** do app também mostra essas instruções.

## Segurança

- Senhas guardadas pelo Supabase (criptografadas); o app nunca tem acesso a elas
- Row Level Security: cada usuário só lê e altera os próprios dados
- Senha com no mínimo 8 caracteres, letras e números
- Chat IA só para usuários logados, com limite de 30 mensagens por dia e de 2000
  caracteres por mensagem
- Cabeçalhos de segurança (CSP, anti-clickjacking, HSTS) em todas as páginas

Configurações recomendadas no painel do Supabase (**Authentication → Sign In / Providers**):
deixe **Confirm email** ligado, defina **Minimum password length** = 8 e
**Password requirements** = letras e números. Se o app for só para uso pessoal ou da
família, depois que todos criarem conta desligue **Allow new users to sign up**.

## Estrutura

| Caminho | O que é |
| --- | --- |
| `app/` | Páginas (dashboard, transações, metas, chat, insights, configurações, login, cadastro) |
| `wrangler.jsonc`, `open-next.config.ts` | Configuração do Cloudflare Workers |
| `app/api/chat/route.ts` | API do assistente de IA (exige login quando o Supabase está ativo) |
| `lib/finance-context.tsx` | Camada de dados: lê e grava no Supabase (ou no navegador, no modo local) |
| `lib/auth-context.tsx` | Sessão do usuário logado |
| `lib/supabase/` | Clientes do Supabase (navegador e servidor) |
| `supabase/migrations/` | Script SQL do banco de dados |
| `public/sw.js`, `app/manifest.ts` | Recursos do app instalável (PWA) |

## Tecnologias

Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Recharts, Supabase (Auth +
PostgreSQL + Realtime), Vercel AI SDK e Cloudflare Workers (OpenNext).
