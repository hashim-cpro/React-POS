import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import themePlugin from "./src/ui/theme/themePlugin.js";

export default defineConfig({
  base: "/",
  plugins: [react(), themePlugin()],
  build: {
    sourcemap: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor",
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
            },
          ],
        },
      },
    },
  },
});
