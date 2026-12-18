import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

const src = (dir: string) =>
  fileURLToPath(new URL(`./src/${dir}`, import.meta.url))

export default defineConfig({
  plugins: [react()],
  // Mirrors tsconfig.json's paths; the shop's Vite 7 cannot read them itself.
  resolve: { alias: { "@lib": src("lib"), "@modules": src("modules") } },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
})
