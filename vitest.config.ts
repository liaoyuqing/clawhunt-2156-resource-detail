import { defineConfig } from "vitest/config";
import { resolve } from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(__dirname, "miniprogram"),
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    reporter: ["verbose"],
  },
});
