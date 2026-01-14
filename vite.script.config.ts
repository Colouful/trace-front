/**
 * Vite 配置 - 用于构建独立的埋点监控脚本
 * 生成文件：tracking.js（避免覆盖原有的 script.js）
 */

import { defineConfig } from "vite";
import path from "path";

export default defineConfig({
  build: {
    lib: {
      entry: path.resolve(__dirname, "src/lib/tracking/script.ts"),
      name: "umamiTrace", // 修改为 umamiTrace，避免挂载到 window.umami
      fileName: () => "tracking.js", // 直接指定完整文件名，避免 .iife 后缀
      formats: ["iife"],
    },
    outDir: "dist",
    emptyOutDir: false, // 不清空 dist，保留主项目构建的文件
    minify: "esbuild",
    sourcemap: false,
    rollupOptions: {
      output: {
        extend: true,
        // 内联所有依赖，生成单个文件
        inlineDynamicImports: true,
        // 指定输出文件名，覆盖 lib.fileName 的默认行为
        entryFileNames: "tracking.js",
        // 压缩配置：确保生成单行代码
        compact: true,
        // 移除所有注释和空行
        banner: "",
        footer: "",
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
