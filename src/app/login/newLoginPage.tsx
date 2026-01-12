import {
  AlertBanner,
  Form,
  FormButtons,
  FormField,
  FormSubmitButton,
  Loading,
  PasswordField,
  Text,
  TextField,
} from "@umami/react-zen";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useApi, useMessages, useUpdateQuery } from "@/components/hooks";
import { setUser } from "@/store/app";
import styles from "./newLogin.module.css";
import backgroundImg from "@/assets/login/bj.png";
import headGif from "@/assets/login/head.gif";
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
  const [captchaData, setCaptchaData] = useState<{
    captchaId: string;
    captchaSvg: string;
  } | null>(null);
  const [isLoadingCaptcha, setIsLoadingCaptcha] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [decorVisible, setDecorVisible] = useState(false);

  // 格式化日期显示 - 使用 useMemo 缓存
  const formattedDate = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const weekdays = [
      "星期日",
      "星期一",
      "星期二",
      "星期三",
      "星期四",
      "星期五",
      "星期六",
    ];
    const weekday = weekdays[now.getDay()];
    return `${year}年${month}月${day}日 ${weekday}`;
  }, []);

  // 预加载关键图片资源 - 使用 link preload 和 Image 对象
  useEffect(() => {
    // 立即设置关键图片已加载，让登录卡片先显示（优化 LCP）
    // 背景图片可以异步加载
    const preloadCriticalImage = () => {
      const img = new Image();
      img.onload = () => {
        setImagesLoaded(true);
      };
      img.onerror = () => {
        // 即使加载失败也继续，避免阻塞渲染
        setImagesLoaded(true);
      };
      // 优先加载登录卡片背景（LCP 关键资源）
      img.src = decorE;
    };

    // 使用 requestAnimationFrame 确保不阻塞首次渲染
    if (window.requestAnimationFrame) {
      requestAnimationFrame(() => {
        requestAnimationFrame(preloadCriticalImage);
      });
    } else {
      setTimeout(preloadCriticalImage, 0);
    }

    // 异步预加载背景图片，不影响 LCP
    const preloadBackground = () => {
      const bgImg = new Image();
      bgImg.src = backgroundImg;
    };
    setTimeout(preloadBackground, 100);
  }, []);

  // 延迟加载装饰图片，不影响 LCP
  useEffect(() => {
    if (imagesLoaded) {
      const timer = setTimeout(() => {
        setDecorVisible(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [imagesLoaded]);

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

  // 获取验证码
  const fetchCaptcha = useCallback(async () => {
    setIsLoadingCaptcha(true);
    try {
      // 调用 GET /auth/captcha 获取验证码
      const response = await get("/auth/captcha");
      if (response?.captchaId && response?.captchaSvg) {
        setCaptchaData({
          captchaId: response.captchaId,
          captchaSvg: response.captchaSvg,
        });
      } else {
        console.error("[NewLoginPage] 验证码响应格式错误:", response);
      }
    } catch (error) {
      console.error("[NewLoginPage] 获取验证码失败:", error);
      setCaptchaData(null);
    } finally {
      setIsLoadingCaptcha(false);
    }
  }, [get]);

  // 延迟加载验证码，等关键内容渲染后再加载（优化 LCP）
  useEffect(() => {
    // 使用 requestIdleCallback 在浏览器空闲时加载验证码，不阻塞 LCP
    const loadCaptcha = () => {
      if (window.requestIdleCallback) {
        window.requestIdleCallback(
          () => {
            fetchCaptcha();
          },
          { timeout: 2000 }
        );
      } else {
        // 降级方案：延迟 500ms 加载，确保 LCP 元素已渲染
        setTimeout(() => {
          fetchCaptcha();
        }, 500);
      }
    };
    loadCaptcha();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (data: any) => {
    // 清除之前的错误信息
    setLoginError(null);

    try {
      // 登录时需要提供：username、password、captchaId、captcha
      const submitData = {
        username: data.username,
        password: data.password,
        captchaId: captchaData?.captchaId,
        captcha: data.captcha, // 用户输入的验证码值
      };

      // 验证必填字段
      if (!submitData.captchaId) {
        setLoginError("验证码ID不存在，请刷新验证码");
        fetchCaptcha();
        return;
      }

      if (!submitData.captcha) {
        setLoginError("请输入验证码");
        return;
      }

      const response = await mutateAsync(submitData);
      const { token, user } = response || {};

      if (!token) {
        setLoginError("登录失败，未获取到 token");
        // 登录失败后刷新验证码
        fetchCaptcha();
        return;
      }

      localStorage.removeItem("umami.auth");
      queryClient.clear();
      setUser(null);
      localStorage.setItem("umami.auth", JSON.stringify(token));

      await new Promise((resolve) => setTimeout(resolve, 100));

      const basePath = (import.meta as any).env?.VITE_BASE_PATH || "";
      window.location.href = `${basePath}/`;
    } catch (error: any) {
      console.error("[NewLoginPage] 登录失败:", error);

      // 解析接口返回的错误信息
      // 根据 useApi 的 handleResponse 函数，错误格式为：
      // Error 对象，包含 message、code、status 属性
      // 接口返回格式：{ data: {}, message: "验证码错误", code: -1, timestamp, path }
      // handleResponse 会提取 errorData.message 并赋值给 Error.message
      let errorMessage = "登录失败，请稍后重试";

      if (error?.message) {
        // Error 对象的 message 属性已经包含了接口返回的 message
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      setLoginError(errorMessage);
      // 登录失败后刷新验证码
      fetchCaptcha();
    }
  };

  // 处理键盘 Enter 键 - 使用 useCallback 优化
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      // 检查是否在输入框或登录表单区域内
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" || target.getAttribute("role") === "textbox";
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
  }, []);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [handleKeyDown]);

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
      {/* 背景图片 - 关键资源，优先加载 */}
      <div
        className={styles.backgroundImage}
        style={{
          backgroundImage: imagesLoaded ? `url(${backgroundImg})` : undefined,
        }}
      ></div>

      {/* 装饰图片 - 预留空间避免布局偏移 */}
      <div className={styles.decorDContainer}>
        {decorVisible && (
          <img
            src={decorD}
            alt=""
            className={styles.decorD}
            loading="lazy"
            decoding="async"
            width="200"
            height="200"
          />
        )}
      </div>

      {/* 左上角日期显示 */}
      <div className={styles.dateDisplay}>{formattedDate}</div>

      {/* 顶部标题 - 使用GIF动画 */}
      <div className={styles.header}>
        <div className={styles.headerCenter}>
          <div className={styles.headerTitle}>
            <div>登录界面</div>
            <div className={styles.loginFormAnimation}>
              <div
                className={`${styles.loginFormAnimationInner} ${
                  showRotateAnimation ? styles.loginFormAnimationRotate : ""
                }`}
              ></div>
            </div>
          </div>
          {/* 头部图片 - 预留空间避免布局偏移 */}
          <div
            className={styles.headerImg}
            style={{
              backgroundImage: imagesLoaded ? `url(${headGif})` : undefined,
              opacity: imagesLoaded ? 1 : 0,
            }}
          ></div>
        </div>
      </div>

      {/* 主要内容区域 */}
      <div className={styles.mainContent}>
        {/* 左侧：地球图片 - 始终渲染容器，避免布局偏移 */}
        <div className={styles.leftPanel}>
          <div className={styles.globeContainer}>
            {decorVisible ? (
              <img
                src={decorD}
                alt=""
                className={styles.globeImage}
                loading="lazy"
                decoding="async"
                width="600"
                height="600"
              />
            ) : (
              <div className={styles.globePlaceholder}></div>
            )}
          </div>
        </div>

        {/* 右侧：登录表单 - LCP 关键元素 */}
        <div className={styles.rightPanel}>
          <div
            className={styles.loginCard}
            style={{
              // 立即显示背景，即使图片还在加载也会显示占位
              backgroundImage: `url(${decorE})`,
            }}
          >
            {/* Logo图标 */}
            <div className={styles.logoIcon}></div>

            {/* 错误提示 - 使用固定容器避免布局偏移 */}
            <div className={styles.errorBannerContainer}>
              {loginError && (
                <AlertBanner
                  title={loginError}
                  variant="error"
                  className={styles.errorBanner}
                />
              )}
            </div>

            {/* 登录表单 */}
            <Form onSubmit={handleSubmit} className={styles.loginForm}>
              <div className={`${styles.inputGroup} ${styles.inputGroup1}`}>
                <FormField
                  label={formatMessage(labels.username)}
                  data-test="input-username"
                  name="username"
                  rules={{ required: "请输入用户名" }}
                  className={styles.inputItemWrapperNoBorder}
                >
                  <div className={styles.rightInputName}>
                    <TextField
                      placeholder="请输入用户名"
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
                  rules={{ required: "请输入密码" }}
                >
                  <div className={styles.rightInputName}>
                    <PasswordField
                      autoComplete="current-password"
                      {...({ placeholder: "请输入密码" } as any)}
                      className={styles.inputItemWrapper}
                    />
                  </div>
                </FormField>
              </div>

              <div className={`${styles.inputGroup} ${styles.inputGroup3}`}>
                <FormField
                  label="验证码"
                  data-test="input-captcha"
                  name="captcha"
                  rules={{
                    required: "请输入验证码",
                    validate: (value: string) => {
                      if (!value) {
                        return "请输入验证码";
                      }
                      if (value.length !== 4) {
                        return "验证码必须为4位";
                      }
                      return true;
                    },
                  }}
                >
                  <div className={styles.captchaContainer}>
                    <div className={styles.rightInputName}>
                      <TextField
                        autoComplete="off"
                        className={styles.inputItemWrapper}
                        placeholder="请输入验证码"
                        maxLength={4}
                      />
                    </div>
                    <div
                      className={styles.captchaImageWrapper}
                      onClick={fetchCaptcha}
                      title="点击刷新验证码"
                    >
                      {isLoadingCaptcha ? (
                        <div className={styles.captchaLoading}>加载中...</div>
                      ) : captchaData?.captchaSvg ? (
                        <div
                          className={styles.captchaSvg}
                          dangerouslySetInnerHTML={{
                            __html: captchaData.captchaSvg,
                          }}
                        />
                      ) : (
                        <div className={styles.captchaError}>加载失败</div>
                      )}
                    </div>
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
