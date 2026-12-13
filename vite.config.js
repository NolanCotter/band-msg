import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import adapter from "@sveltejs/adapter-vercel";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv, searchForWorkspaceRoot } from "vite";
import { resolve } from "node:path";

export default defineConfig(({ mode }) => {
  loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      tailwindcss(),
      sveltekit({
        preprocess: vitePreprocess(),
        files: {
          assets: "public"
        },
        adapter: adapter({ runtime: "nodejs22.x" })
      })
    ],
    server: {
      fs: {
        allow: [
          searchForWorkspaceRoot(process.cwd()),
          resolve(process.cwd(), "convex")
        ]
      }
    }
  };
});
