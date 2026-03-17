import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import { visualizer } from "rollup-plugin-visualizer";

const projectRoot = path.resolve(__dirname);

// 自定义插件：输出详细的构建统计信息
function buildStatsPlugin() {
  return {
    name: "build-stats",
    writeBundle(_options: any, bundle: Record<string, any>) {
      const chunks = Object.entries(bundle)
        .filter(([_, chunk]: [string, any]) => chunk.type === "chunk")
        .map(([name, chunk]: [string, any]) => ({
          name,
          size: chunk.code?.length || 0,
          sizeKB: ((chunk.code?.length || 0) / 1024).toFixed(2),
          modules: Object.keys(chunk.modules || {}).length,
        }))
        .sort((a, b) => b.size - a.size);

      console.log("\n📊 构建统计信息:");
      console.log("=".repeat(80));
      console.log(
        `${"文件名".padEnd(50)} ${"大小 (KB)".padEnd(15)} ${"模块数".padEnd(
          10,
        )}`,
      );
      console.log("-".repeat(80));
      chunks.forEach((chunk) => {
        console.log(
          `${chunk.name.padEnd(50)} ${chunk.sizeKB.padEnd(15)} ${chunk.modules
            .toString()
            .padEnd(10)}`,
        );
      });
      console.log("=".repeat(80));
      const totalSize = chunks.reduce((sum, chunk) => sum + chunk.size, 0);
      console.log(
        `总计: ${chunks.length} 个 chunks, ${(totalSize / 1024).toFixed(
          2,
        )} KB\n`,
      );
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // 始终从配置文件所在目录加载 .env / .env.local，避免因运行目录不同导致读不到
  const env = loadEnv(mode, projectRoot, "");

  return {
  envDir: projectRoot,
  plugins: [
    react(),
    tailwindcss(),
    // 打包分析工具 - 生成详细的打包报告
    visualizer({
      filename: "dist/stats.html", // 打包分析报告文件
      open: false, // 不自动打开浏览器
      gzipSize: true, // 显示 gzip 压缩后的大小
      brotliSize: true, // 显示 brotli 压缩后的大小
      template: "treemap", // 使用树形图展示，最直观
    }),
    // 构建统计插件
    buildStatsPlugin(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // 强制所有模块使用同一个 React 实例
      react: path.resolve(__dirname, "./node_modules/react"),
      "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
    },
    // 确保 React 只有一个实例，避免多个 React 实例导致的错误
    dedupe: ["react", "react-dom"],
  },
  server: {
    port: 3000,
    host: true,
    proxy: {
      "/api": {
        target: process.env.VITE_API_URL || "http://localhost:80",
        changeOrigin: true,
      },
    },
  },
  // 构建配置
  build: {
    // 构建独立的 script.js
    ...(process.env.BUILD_SCRIPT === "true"
      ? {
          lib: {
            entry: path.resolve(__dirname, "src/lib/tracking/script.ts"),
            name: "umami",
            fileName: "script",
            formats: ["iife"],
          },
          rollupOptions: {
            output: {
              extend: true,
            },
          },
        }
      : {
          outDir: "dist",
          assetsDir: "assets",
          sourcemap: false,
          // 启用 CSS 代码分割
          cssCodeSplit: true,
          // 使用 esbuild 进行压缩，更快且更稳定
          minify: "esbuild",
          // 报告压缩后的大小（gzip）
          reportCompressedSize: true,
          // 启用详细的构建日志
          rollupOptions: {
            // 输出详细的构建信息
            onwarn(warning, warn) {
              // 显示所有警告，包括依赖相关的
              warn(warning);
            },
            output: {
              // 智能代码分割策略
              // 参考：https://cn.rollupjs.org/configuration-options/#output-manualchunks
              manualChunks: (id) => {
                // 关键：React 生态单独成 chunk 且必须无循环依赖，否则生产环境会报：
                // "Cannot read properties of undefined (reading 'createContext')" / "__CLIENT_INTERNALS_..."
                // react-dom 依赖 scheduler，若 scheduler 在 vendor 会形成 react↔vendor 循环
                if (
                  id.includes("node_modules/react/") ||
                  id.includes("node_modules/react-dom/") ||
                  id.includes("node_modules/react/jsx-runtime") ||
                  id.includes("node_modules/react/jsx-dev-runtime") ||
                  id.includes("node_modules/scheduler/")
                ) {
                  return "react";
                }
                // Chart.js 等保留在 entry，避免模块依赖断裂
                if (
                  id.includes("node_modules/chart.js") ||
                  id.includes("node_modules/chartjs-adapter-date-fns") ||
                  id.includes("node_modules/date-fns") ||
                  id.includes("node_modules/@date-fns")
                ) {
                  return undefined;
                }

                // 如果不是 node_modules 中的模块，不进行分割
                if (!id.includes("node_modules")) {
                  return undefined;
                }

                // 注意：以下库不进行单独分割，留在 vendor chunk 中，避免依赖解析问题：
                // 1. React Router：需要访问 React 内部 API
                // 2. React Query：依赖 React
                // 3. React Aria Components：依赖 React
                // 4. 其他与 React 紧密相关的库

                // 只对真正独立的大型 UI 库进行分割
                // UI 组件库 - @umami/react-zen（较大的 UI 库，相对独立）
                if (id.includes("node_modules/@umami/react-zen")) {
                  return "zen-vendor";
                }

                // UI 组件库 - @heroui（HeroUI 组件库，相对独立）
                if (id.includes("node_modules/@heroui")) {
                  return "heroui-vendor";
                }

                // Ant Design（如果仍在使用，大型 UI 库，相对独立）
                if (id.includes("node_modules/antd")) {
                  return "antd-vendor";
                }

                // Radix UI（相对独立的 UI 库）
                if (id.includes("node_modules/@radix-ui")) {
                  return "radix-vendor";
                }

                // 其他所有 node_modules 依赖（包括 React Router、React Query 等）
                // 都放在 vendor chunk 中，确保依赖关系正确
                return "vendor";
              },
              // 确保 chunk 文件名格式一致
              chunkFileNames: "assets/[name]-[hash].js",
              entryFileNames: "assets/[name]-[hash].js",
              assetFileNames: "assets/[name]-[hash].[ext]",
            },
          },
          // 增加 chunk 大小警告限制
          chunkSizeWarningLimit: 1000,
          // 确保 CommonJS 模块正确转换
          commonjsOptions: {
            include: ["**/node_modules/**"],
            transformMixedEsModules: true,
          },
        }),
  },
  optimizeDeps: {
    // 预构建依赖，确保关键模块正确解析和打包（scheduler 为 react-dom 依赖，与 react 同 chunk）
    include: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "scheduler",
      // Chart.js 及其适配器需要一起预构建，确保依赖关系正确
      "chart.js/auto",
      "chartjs-adapter-date-fns",
      "date-fns",
      "@date-fns/utc",
      "date-fns-tz",
    ],
  },
  define: {
    "process.env": "import.meta.env",
    // 显式注入 .env 中的 VITE_ 变量，确保从 envDir 加载的值被客户端读到
    "import.meta.env.VITE_ADHOC_QUERY_SECRET": JSON.stringify(
      env.VITE_ADHOC_QUERY_SECRET ?? "",
    ),
    "import.meta.env.VITE_DASHSCOPE_API_KEY": JSON.stringify(
      env.VITE_DASHSCOPE_API_KEY ?? "",
    ),
  },
};
});
