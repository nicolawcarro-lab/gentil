// Build used only by the GitHub Actions workflow for GitHub Pages (https://nicolawcarro-lab.github.io/gentil/).
// It produces a static single-page copy of the site under /gentil/ that talks to the same Lovable Cloud backend.
// Lovable hosting keeps using vite.config.ts.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
    spa: { enabled: true, prerender: { outputPath: "/index.html", crawlLinks: false } },
  },
  nitro: false,
  vite: { base: "/gentil/", build: { outDir: "dist-gh" } },
});
