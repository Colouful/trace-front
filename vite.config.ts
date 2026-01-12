import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: process.env.VITE_API_URL || "http://localhost:80",
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
    assetsDir: "assets",
    sourcemap: false,
    // 使用 esbuild 压缩（更快，默认选项）
    minify: "esbuild",
    // 启用 CSS 代码分割
    cssCodeSplit: true,
    // 启用 gzip 压缩报告
    reportCompressedSize: true,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // 将 node_modules 中的依赖分离到不同的 chunk
          
          // React 核心库
          if (id.includes("node_modules/react") || id.includes("node_modules/react-dom")) {
            return "react-vendor";
          }
          
          // React Router
          if (id.includes("node_modules/react-router")) {
            return "router-vendor";
          }
          
          // Chart.js 相关（图表库通常很大）
          if (
            id.includes("node_modules/chart.js") ||
            id.includes("node_modules/chartjs-adapter-date-fns")
          ) {
            return "chart-vendor";
          }
          
          // React Query
          if (id.includes("node_modules/@tanstack/react-query")) {
            return "query-vendor";
          }
          
          // React Spring (动画库)
          if (id.includes("node_modules/@react-spring")) {
            return "spring-vendor";
          }
          
          // React Simple Maps (地图库)
          if (id.includes("node_modules/react-simple-maps")) {
            return "maps-vendor";
          }
          
          // React Aria Components
          if (id.includes("node_modules/react-aria-components") || 
              id.includes("node_modules/@react-aria") ||
              id.includes("node_modules/@react-stately")) {
            return "aria-vendor";
          }
          
          // React Zen (UI 库)
          if (id.includes("node_modules/@umami/react-zen")) {
            return "zen-vendor";
          }
          
          // Ant Design
          if (id.includes("node_modules/antd")) {
            return "antd-vendor";
          }
          
          // Date 相关库
          if (
            id.includes("node_modules/date-fns") ||
            id.includes("node_modules/@date-fns") ||
            id.includes("node_modules/date-fns-tz")
          ) {
            return "date-vendor";
          }
          
          // React Intl (国际化)
          if (id.includes("node_modules/react-intl")) {
            return "intl-vendor";
          }
          
          // 其他大型库
          if (id.includes("node_modules/@hello-pangea/dnd")) {
            return "dnd-vendor";
          }
          
          if (id.includes("node_modules/colord")) {
            return "colord-vendor";
          }
          
          // 其他 node_modules 依赖
          if (id.includes("node_modules")) {
            return "vendor";
          }
        },
        // 优化 chunk 文件名
        chunkFileNames: "assets/js/[name]-[hash].js",
        entryFileNames: "assets/js/[name]-[hash].js",
        assetFileNames: "assets/[ext]/[name]-[hash].[ext]",
      },
    },
    // 增加 chunk 大小警告限制（因为我们已经手动分割了）
    chunkSizeWarningLimit: 1000,
  },
  define: {
    "process.env": "import.meta.env",
  },
});
