import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, ZenProvider, useTheme } from "@umami/react-zen";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { IntlProvider } from "react-intl";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { useLocale } from "@/components/hooks";
import { DEFAULT_THEME } from "@/lib/constants";
import "chartjs-adapter-date-fns";

const client = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60,
    },
  },
});

function MessagesProvider({ children }) {
  const { locale, messages, dir } = useLocale();

  useEffect(() => {
    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", locale);
  }, [locale, dir]);

  return (
    <IntlProvider
      locale={locale}
      messages={messages[locale]}
      onError={() => null}
    >
      {children}
    </IntlProvider>
  );
}

// 主题同步组件 - 确保 ZenProvider 的主题与 HTML 属性同步
function ThemeSync({ children }) {
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    // 如果 theme 是 undefined 或无效值，从 localStorage 读取并设置
    if (!theme || (theme !== "light" && theme !== "dark")) {
      let validTheme: "light" | "dark" = DEFAULT_THEME;

      try {
        const zenThemeStr = localStorage.getItem("zen.theme");
        if (zenThemeStr) {
          const parsed = JSON.parse(zenThemeStr);
          if (parsed === "light" || parsed === "dark") {
            validTheme = parsed;
          }
        }
      } catch (e) {
        // 解析失败，使用默认值
      }

      setTheme(validTheme);
      document.documentElement.setAttribute("data-theme", validTheme);
      localStorage.setItem("zen.theme", JSON.stringify(validTheme));
    } else {
      // 确保 HTML 元素的 data-theme 属性与 ZenProvider 的主题同步
      document.documentElement.setAttribute("data-theme", theme);
      localStorage.setItem("zen.theme", JSON.stringify(theme));
    }
  }, [theme, setTheme]);

  return <>{children}</>;
}

export function Providers({ children }) {
  const navigate = useNavigate();

  function handleNavigate(url: string) {
    if (shouldUseNativeLink(url)) {
      window.location.href = url;
    } else {
      navigate(url);
    }
  }

  function shouldUseNativeLink(url: string) {
    return url.startsWith("http");
  }

  return (
    <ZenProvider>
      <ThemeSync>
        <RouterProvider navigate={handleNavigate}>
          <MessagesProvider>
            <QueryClientProvider client={client}>
              <ErrorBoundary>{children}</ErrorBoundary>
            </QueryClientProvider>
          </MessagesProvider>
        </RouterProvider>
      </ThemeSync>
    </ZenProvider>
  );
}
