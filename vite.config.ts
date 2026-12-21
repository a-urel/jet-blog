import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { responseStoreAdapter } from "@vinext/cloudflare/cache/response-store-adapter";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";

// Read by next.config.ts (images.unoptimized). vinext hands remote images to
// unpic, which rewrites Supabase Storage URLs to Supabase's paid image
// transformation endpoint; without it every sized image would be broken.
// Set IMAGES_UNOPTIMIZED=false to opt back in on a project that has it.
process.env.IMAGES_UNOPTIMIZED ??= "true";

export default defineConfig({
  plugins: [
    vinext({
      cache: responseStoreAdapter({ mode: "self-contained" }),
      images: { optimizer: imagesOptimizer() },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
