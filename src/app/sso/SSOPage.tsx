import { Loading } from "@umami/react-zen";
import { useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { useApi } from "@/components/hooks";
import { setClientAuthToken } from "@/lib/client";
import { setUser } from "@/store/app";

function normalizeRedirectTarget(value: string | null) {
  if (
    !value ||
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("//")
  ) {
    return "/";
  }

  return value.startsWith("/") ? value : `/${value}`;
}

function withBasePath(path: string) {
  const basePath = import.meta.env.VITE_BASE_PATH || "";

  if (!basePath || path === basePath || path.startsWith(`${basePath}/`)) {
    return path;
  }

  return `${basePath}${path}`;
}

export function SSOPage() {
  const [searchParams] = useSearchParams();
  const { get } = useApi();
  const [error, setError] = useState("");
  const lastTicketRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);
  const ticket = searchParams.get("ticket");
  const redirectTarget = useMemo(
    () =>
      normalizeRedirectTarget(
        searchParams.get("url") || searchParams.get("redirect")
      ),
    [searchParams]
  );

  useEffect(() => {
    if (!ticket) {
      requestIdRef.current += 1;
      setError("免密登录失败：缺少 ticket(票据) 参数。");
      lastTicketRef.current = null;
      return;
    }

    if (lastTicketRef.current === ticket) {
      return;
    }

    lastTicketRef.current = ticket;
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setError("");

    function isLatestRequest() {
      return (
        requestIdRef.current === requestId && lastTicketRef.current === ticket
      );
    }

    async function loginByTicket() {
      try {
        const response = await get("/auth/ticket-login", { ticket });
        const { token, userInfo } = response || {};

        if (!token || !userInfo) {
          throw new Error(
            "ticket-login(票据登录) 响应缺少 token(令牌) 或 userInfo(用户信息)。"
          );
        }

        if (!isLatestRequest()) {
          return;
        }

        setClientAuthToken(token);
        setUser(userInfo);
        window.location.href = withBasePath(redirectTarget);
      } catch (error) {
        console.error("[SSOPage] Ticket login failed:", error);
        if (!isLatestRequest()) {
          return;
        }

        let message =
          "ticket-login(票据登录) 接口或 ticket(票据) 校验失败，请返回来源系统重新发起登录。";

        if (error instanceof Error && error.message) {
          message = error.message.includes("响应缺少")
            ? error.message
            : `ticket-login(票据登录) 接口或 ticket(票据) 校验失败：${error.message}`;
        }

        setError(message);
      }
    }

    loginByTicket();
  }, [get, redirectTarget, ticket]);

  if (error) {
    return (
      <div
        style={{
          alignItems: "center",
          display: "flex",
          height: "100vh",
          justifyContent: "center",
          padding: 24,
          textAlign: "center",
        }}
      >
        {error}
      </div>
    );
  }

  return <Loading placement="absolute" />;
}
