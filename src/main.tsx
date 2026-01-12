import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import App from "./App";
import { DEFAULT_THEME } from "./lib/constants";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@umami/react-zen/styles.css";
import "./styles/variables.css";
import "./styles/global.css";
// import "./styles/cyberpunk.css";

// 在 React 渲染之前初始化主题，避免闪烁
// ZenProvider 使用 "zen.theme" 作为存储键
(function initTheme() {
  let theme = DEFAULT_THEME;

  // 优先检查 zen.theme（ZenProvider 使用的键）
  try {
    const zenThemeStr = localStorage.getItem("zen.theme");
    if (zenThemeStr) {
      // ZenProvider 存储的是 JSON 字符串
      const zenTheme = JSON.parse(zenThemeStr);
      if (zenTheme === "light" || zenTheme === "dark") {
        theme = zenTheme;
      }
    }
  } catch (e) {
    // 如果解析失败，继续使用默认值
  }

  // 如果没有 zen.theme，检查项目自己的存储键（兼容旧配置）
  if (theme === DEFAULT_THEME) {
    try {
      const umamiThemeStr = localStorage.getItem("umami.theme");
      if (umamiThemeStr) {
        const umamiTheme = JSON.parse(umamiThemeStr);
        if (umamiTheme === "light" || umamiTheme === "dark") {
          theme = umamiTheme;
          // 同步到 zen.theme
          localStorage.setItem("zen.theme", JSON.stringify(theme));
        }
      }
    } catch (e) {
      // 如果解析失败，继续使用默认值
    }
  }

  // 设置 HTML 属性
  document.documentElement.setAttribute("data-theme", theme);

  // 确保 zen.theme 设置为正确的值（如果没有设置或值不正确）
  localStorage.setItem("zen.theme", JSON.stringify(theme));
})();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div role="alert" style={{ padding: "20px", textAlign: "center" }}>
      <h2>出错了</h2>
      <pre>{error.message}</pre>
      <button onClick={resetErrorBoundary}>重试</button>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  // 移除 StrictMode 以避免开发环境下的双重渲染导致重复请求
  // 注意：StrictMode 有助于发现潜在问题，但在开发时会导致所有请求执行两次
  <ErrorBoundary FallbackComponent={ErrorFallback}>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </ErrorBoundary>
);
