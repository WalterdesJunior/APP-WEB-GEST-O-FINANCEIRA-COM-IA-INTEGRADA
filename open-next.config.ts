// Configuracao do adaptador OpenNext para publicar o Next.js no Cloudflare Workers.
// As paginas sao estaticas e os dados vem do Supabase, entao o cache usa apenas
// os arquivos estaticos do proprio Worker (nao precisa criar bucket R2 nem KV).
import { defineCloudflareConfig } from "@opennextjs/cloudflare"
import staticAssetsCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache"

type IncrementalCache = typeof staticAssetsCache

// O cache de arquivos estaticos e somente leitura: o Next tenta gravar nele a
// cada acesso e o adaptador registra um "erro" nos logs. Ignoramos essas
// gravacoes para manter os logs do Cloudflare limpos.
const readOnlyCache = {
  name: staticAssetsCache.name,
  get: ((...args: Parameters<IncrementalCache["get"]>) =>
    staticAssetsCache.get(...args)) as IncrementalCache["get"],
  set: (async () => {}) as IncrementalCache["set"],
  delete: async () => {},
} as unknown as IncrementalCache

export default defineCloudflareConfig({
  incrementalCache: readOnlyCache,
})
