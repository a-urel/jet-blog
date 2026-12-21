import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersResponseStoreSelfContainedConfig } from "@vinext/cloudflare/cache/config";

const cache = await createWorkersResponseStoreSelfContainedConfig({
  worker: "jet-blog",
  bucket: "jet-blog-response-store-cache-bodies",
});

export default defineConfig({
  worker: defineWorker({
    ...cache,
    name: "jet-blog",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-21",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ...cache.env,
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      // Server-only Supabase key (src/lib/supabase/env.ts). Locally the value
      // comes from .dev.vars; in production it is a Worker secret. Without
      // this binding process.env.SUPABASE_SECRET_KEY is undefined.
      SUPABASE_SECRET_KEY: bindings.secret(),
      // Cloudflare appends to a client-sent X-Forwarded-For, so the per-IP
      // rate limits must read the header Cloudflare sets itself.
      CLIENT_IP_HEADER: bindings.text("cf-connecting-ip"),
    },
  }),
});
