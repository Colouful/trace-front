import {
  Form,
  FormButtons,
  FormField,
  FormSubmitButton,
  Loading,
  PasswordField,
  Text,
  TextField,
} from "@umami/react-zen";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useApi, useMessages, useUpdateQuery } from "@/components/hooks";
import { setUser } from "@/store/app";
import styles from "./newLogin.module.css";
import backgroundImg from "@/assets/login/bj.png";
import headGif from "@/assets/login/head.gif";
import decorA from "@/assets/login/a.png";
import decorB from "@/assets/login/b.png";
import decorD from "@/assets/login/d.png";
import decorE from "@/assets/login/e.png";

export function NewLoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { get } = useApi();
  const { formatMessage, labels, getErrorMessage } = useMessages();
  const queryClient = useQueryClient();
  const { mutateAsync, error } = useUpdateQuery("/auth/login");
  const [isTicketLoading, setIsTicketLoading] = useState(false);
  const [showRotateAnimation, setShowRotateAnimation] = useState(false);

  const handleTicketLogin = useCallback(
    async (ticket: string) => {
      if (isTicketLoading) {
        return;
      }

      setIsTicketLoading(true);
      try {
        const response = await get("/auth/ticket-login", { ticket });
        const { token, userInfo } = response || {};

        if (!token || !userInfo) {
          throw new Error("Invalid response from ticket login");
        }

        localStorage.setItem("umami.auth", JSON.stringify(token));
        setUser(userInfo);

        const basePath = (import.meta as any).env?.VITE_BASE_PATH || "";
        window.location.href = `${basePath}/`;
      } catch (error) {
        console.error("[NewLoginPage] Ticket login failed:", error);
        setIsTicketLoading(false);
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.delete("ticket");
        navigate(`/login?${newSearchParams.toString()}`, { replace: true });
      }
    },
    [get, navigate, searchParams, isTicketLoading]
  );

  useEffect(() => {
    const ticket = searchParams.get("ticket");
    if (ticket && !isTicketLoading) {
      handleTicketLogin(ticket);
    }
  }, [searchParams, handleTicketLogin, isTicketLoading]);

  // 淡入动画结束后启动旋转动画
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowRotateAnimation(true);
    }, 1000); // 1秒后启动旋转动画（淡入动画时长）

    return () => {
      clearTimeout(timer);
    };
  }, []);

  const handleSubmit = async (data: any) => {
    try {
      const response = await mutateAsync(data);
      const { token, user } = response || {};

      if (!token) {
        console.error("[NewLoginPage] 没有获取到 token");
        return;
      }

      localStorage.removeItem("umami.auth");
      queryClient.clear();
      setUser(null);
      localStorage.setItem("umami.auth", JSON.stringify(token));

      await new Promise((resolve) => setTimeout(resolve, 100));

      const basePath = (import.meta as any).env?.VITE_BASE_PATH || "";
      window.location.href = `${basePath}/`;
    } catch (error) {
      console.error("[NewLoginPage] 登录失败:", error);
    }
  };

  // 处理键盘 Enter 键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
        // 检查是否在输入框或登录表单区域内
        const target = e.target as HTMLElement;
        const isInput =
          target.tagName === "INPUT" ||
          target.getAttribute("role") === "textbox";
        const loginCard =
          target.closest(`[class*="loginCard"]`) || target.closest("form");

        if (isInput && loginCard) {
          e.preventDefault();
          e.stopPropagation();

          // 直接触发表单提交按钮的点击事件
          const submitButton = loginCard.querySelector(
            'button[type="submit"]'
          ) as HTMLButtonElement;
          if (submitButton && !submitButton.disabled) {
            submitButton.click();
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, []);

  if (isTicketLoading) {
    return (
      <div className={styles.loadingContainer}>
        <Loading icon="dots" />
        <Text className={styles.loadingText}>正在校验免密登录，请稍候...</Text>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* 背景图片 */}
      <div
        className={styles.backgroundImage}
        style={{ backgroundImage: `url(${backgroundImg})` }}
      ></div>

      {/* 装饰图片 */}
      <img src={decorD} alt="" className={styles.decorD} />

      {/* 顶部标题 - 使用GIF动画 */}
      <div className={styles.header}>
        <div className={styles.headerCenter}>
          <div className={styles.headerTitle}>登录界面</div>
          <div
            className={styles.headerImg}
            style={{ backgroundImage: `url(${headGif})` }}
          ></div>
        </div>
      </div>

      {/* 主要内容区域 */}
      <div className={styles.mainContent}>
        {/* 左侧：地球图片 */}
        <div className={styles.leftPanel}>
          <div className={styles.globeContainer}>
            <img src={decorD} alt="" className={styles.globeImage} />
          </div>
        </div>

        {/* 右侧：登录表单 */}
        <div className={styles.rightPanel}>
          <div
            className={styles.loginCard}
            style={{ backgroundImage: `url(${decorE})` }}
          >
            {/* Logo图标 */}
            <div className={styles.logoIcon}></div>

            {/* 登录表单 */}
            <Form
              onSubmit={handleSubmit}
              error={getErrorMessage(error)}
              className={styles.loginForm}
            >
              <div className={styles.loginFormAnimation}>
                <div
                  className={`${styles.loginFormAnimationInner} ${
                    showRotateAnimation ? styles.loginFormAnimationRotate : ""
                  }`}
                ></div>
              </div>
              <div className={`${styles.inputGroup} ${styles.inputGroup1}`}>
                <FormField
                  label={formatMessage(labels.username)}
                  data-test="input-username"
                  name="username"
                  rules={{ required: formatMessage(labels.required) }}
                  className={styles.inputItemWrapperNoBorder}
                >
                  <div className={styles.rightInputName}>
                    <TextField
                      autoComplete="username"
                      className={styles.inputItemWrapper}
                    />
                  </div>
                </FormField>
              </div>

              <div className={`${styles.inputGroup} ${styles.inputGroup2}`}>
                <FormField
                  label={formatMessage(labels.password)}
                  data-test="input-password"
                  name="password"
                  rules={{ required: formatMessage(labels.required) }}
                >
                  <div className={styles.rightInputName}>
                    <PasswordField
                      autoComplete="current-password"
                      className={styles.inputItemWrapper}
                    />
                  </div>
                </FormField>
              </div>

              <FormButtons>
                <FormSubmitButton
                  data-test="button-submit"
                  variant="primary"
                  className={`${styles.loginButton} ${styles.loginButtonAnimated}`}
                  isDisabled={false}
                >
                  {formatMessage(labels.login)}
                </FormSubmitButton>
              </FormButtons>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
