import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersResponseStoreSelfContainedConfig } from "@vinext/cloudflare/cache/config";

import { cloudflareDeployment } from "./src/lib/cloudflare-deployment.ts";

// The Worker name and custom domains belong to the deployment, not to the
// template: set CLOUDFLARE_WORKER_NAME and CLOUDFLARE_WORKER_DOMAINS in the
// shell that builds and deploys (README "Deploying to Cloudflare").
const deployment = cloudflareDeployment();

const cache = await createWorkersResponseStoreSelfContainedConfig({
  worker: deployment.workerName,
  bucket: deployment.cacheBucket,
});

export default defineConfig({
  worker: defineWorker({
    ...cache,
    name: deployment.workerName,
    domains: deployment.domains,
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
