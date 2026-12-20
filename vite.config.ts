import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { readFileSync } from "node:fs";
const assets = [
  "pyodide.mjs",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
];
const source = (name: string) => readFileSync("node_modules/pyodide/" + name);
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwind(),
    {
      name: "local-python",
      configureServer(server) {
        server.middlewares.use("/python", (req, res, next) => {
          const file = req.url?.slice(1) ?? "";
          if (!assets.includes(file)) return next();
          res.setHeader(
            "Content-Type",
            file.endsWith("wasm")
              ? "application/wasm"
              : file.endsWith("js")
                ? "text/javascript"
                : "application/octet-stream",
          );
          res.end(source(file));
        });
      },
      generateBundle() {
        for (const file of assets)
          this.emitFile({
            type: "asset",
            fileName: "python/" + file,
            source: source(file),
          });
      },
    },
  ],
});
