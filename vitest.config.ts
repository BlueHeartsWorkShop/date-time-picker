import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      // Tests run against package sources, so no prior package build is needed.
      "@blueheartsworkshop/date-time-core": path.resolve(
        import.meta.dirname,
        "./packages/core/src/index.ts"
      )
    }
  },
  test: {
    environment: "jsdom",
    globals: false,
    deps: {
      optimizer: {
        client: {
          enabled: true,
          include: ["lucide-react", "radix-ui", "react-day-picker", "date-fns"]
        }
      }
    },
    setupFiles: ["./src/test/setup.ts"],
    include: ["tests/**/*.spec.{ts,tsx}", "packages/core/src/spec/spec.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "text-summary", "lcov"],
      include: ["src/lib/**", "src/components/**"],
      exclude: ["**/*.stories.*", "**/test/**"],
      thresholds: {
        statements: 90,
        branches: 85,
        functions: 90,
        lines: 90
      }
    }
  }
});
