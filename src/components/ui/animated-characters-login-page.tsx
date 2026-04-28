import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Column, Loading, Text } from "@umami/react-zen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./index.module.css";
import eyeIcon from "@/assets/login/eye.svg";
import eyeOffIcon from "@/assets/login/eye-off.svg";
import { useApi, useUpdateQuery } from "@/components/hooks";
import { setUser } from "@/store/app";
import { useQueryClient } from "@tanstack/react-query";
import { DEFAULT_THEME } from "@/lib/constants";
import newLogo from "@/assets/login/logo-big.png";

interface PupilProps {
  size?: number;
  maxDistance?: number;
  pupilColor?: string;
  forceLookX?: number;
  forceLookY?: number;
}

const Pupil = ({
  size = 12,
  maxDistance = 5,
  pupilColor = "black",
  forceLookX,
  forceLookY,
}: PupilProps) => {
  const [mouseX, setMouseX] = useState<number>(0);
  const [mouseY, setMouseY] = useState<number>(0);
  const pupilRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouseX(e.clientX);
      setMouseY(e.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  const calculatePupilPosition = () => {
    if (!pupilRef.current) return { x: 0, y: 0 };

    // If forced look direction is provided, use that instead of mouse tracking
    if (forceLookX !== undefined && forceLookY !== undefined) {
      return { x: forceLookX, y: forceLookY };
    }

    const pupil = pupilRef.current.getBoundingClientRect();
    const pupilCenterX = pupil.left + pupil.width / 2;
    const pupilCenterY = pupil.top + pupil.height / 2;

    const deltaX = mouseX - pupilCenterX;
    const deltaY = mouseY - pupilCenterY;
    const distance = Math.min(
      Math.sqrt(deltaX ** 2 + deltaY ** 2),
      maxDistance,
    );

    const angle = Math.atan2(deltaY, deltaX);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;

    return { x, y };
  };

  const pupilPosition = calculatePupilPosition();

  return (
    <div
      ref={pupilRef}
      className="rounded-full"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: pupilColor,
        transform: `translate(${pupilPosition.x}px, ${pupilPosition.y}px)`,
        transition: "transform 0.1s ease-out",
      }}
    />
  );
};

interface EyeBallProps {
  size?: number;
  pupilSize?: number;
  maxDistance?: number;
  eyeColor?: string;
  pupilColor?: string;
  isBlinking?: boolean;
  forceLookX?: number;
  forceLookY?: number;
}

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

const EyeBall = ({
  size = 48,
  pupilSize = 16,
  maxDistance = 10,
  eyeColor = "white",
  pupilColor = "black",
  isBlinking = false,
  forceLookX,
  forceLookY,
}: EyeBallProps) => {
  const [mouseX, setMouseX] = useState<number>(0);
  const [mouseY, setMouseY] = useState<number>(0);
  const eyeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouseX(e.clientX);
      setMouseY(e.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  const calculatePupilPosition = () => {
    if (!eyeRef.current) return { x: 0, y: 0 };

    // If forced look direction is provided, use that instead of mouse tracking
    if (forceLookX !== undefined && forceLookY !== undefined) {
      return { x: forceLookX, y: forceLookY };
    }

    const eye = eyeRef.current.getBoundingClientRect();
    const eyeCenterX = eye.left + eye.width / 2;
    const eyeCenterY = eye.top + eye.height / 2;

    const deltaX = mouseX - eyeCenterX;
    const deltaY = mouseY - eyeCenterY;
    const distance = Math.min(
      Math.sqrt(deltaX ** 2 + deltaY ** 2),
      maxDistance,
    );

    const angle = Math.atan2(deltaY, deltaX);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;

    return { x, y };
  };

  const pupilPosition = calculatePupilPosition();

  return (
    <div
      ref={eyeRef}
      className="rounded-full flex items-center justify-center transition-all duration-150"
      style={{
        width: `${size}px`,
        height: isBlinking ? "2px" : `${size}px`,
        backgroundColor: eyeColor,
        overflow: "hidden",
      }}
    >
      {!isBlinking && (
        <div
          className="rounded-full"
          style={{
            width: `${pupilSize}px`,
            height: `${pupilSize}px`,
            backgroundColor: pupilColor,
            transform: `translate(${pupilPosition.x}px, ${pupilPosition.y}px)`,
            transition: "transform 0.1s ease-out",
          }}
        />
      )}
    </div>
  );
};

function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { get } = useApi();
  const queryClient = useQueryClient();
  const { mutateAsync } = useUpdateQuery("/auth/login");
  const [isTicketLoading, setIsTicketLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [captchaData, setCaptchaData] = useState<{
    captchaId: string;
    captchaSvg: string;
  } | null>(null);
  const [isLoadingCaptcha, setIsLoadingCaptcha] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [usernameError, setUsernameError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [mouseX, setMouseX] = useState<number>(0);
  const [mouseY, setMouseY] = useState<number>(0);
  const [isPurpleBlinking, setIsPurpleBlinking] = useState(false);
  const [isBlackBlinking, setIsBlackBlinking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isLookingAtEachOther, setIsLookingAtEachOther] = useState(false);
  const [isPurplePeeking, setIsPurplePeeking] = useState(false);
  const purpleRef = useRef<HTMLDivElement>(null);
  const blackRef = useRef<HTMLDivElement>(null);
  const yellowRef = useRef<HTMLDivElement>(null);
  const orangeRef = useRef<HTMLDivElement>(null);

  const handleTicketLogin = useCallback(
    async (ticket: string) => {
      // 防止重复调用：如果已经在加载中，直接返回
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

        // 保存 token
        localStorage.setItem("umami.auth", JSON.stringify(token));

        // 确保登录后使用默认深色主题（如果还没有设置主题）
        if (!localStorage.getItem("zen.theme")) {
          localStorage.setItem("zen.theme", JSON.stringify(DEFAULT_THEME));
          document.documentElement.setAttribute("data-theme", DEFAULT_THEME);
        }

        // 保存用户信息
        setUser(userInfo);

        // 按来源参数跳转，非法外部地址回到首页
        const redirectTarget = normalizeRedirectTarget(
          searchParams.get("url") || searchParams.get("redirect"),
        );
        window.location.href = withBasePath(redirectTarget);
      } catch (error) {
        console.error("[LoginPage] Ticket login failed:", error);
        setIsTicketLoading(false);
        // 错误时清除 ticket 参数，显示登录表单
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.delete("ticket");
        navigate(`/login?${newSearchParams.toString()}`, { replace: true });
      }
    },
    [get, navigate, searchParams, isTicketLoading],
  );

  useEffect(() => {
    const ticket = searchParams.get("ticket");
    // 防止重复调用：只有在有 ticket 且不在加载中时才调用
    if (ticket && !isTicketLoading) {
      handleTicketLogin(ticket);
    }
  }, [searchParams, handleTicketLogin, isTicketLoading]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouseX(e.clientX);
      setMouseY(e.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Blinking effect for purple character
  useEffect(() => {
    const getRandomBlinkInterval = () => Math.random() * 4000 + 3000; // Random between 3-7 seconds

    const scheduleBlink = () => {
      const blinkTimeout = setTimeout(() => {
        setIsPurpleBlinking(true);
        setTimeout(() => {
          setIsPurpleBlinking(false);
          scheduleBlink();
        }, 150); // Blink duration 150ms
      }, getRandomBlinkInterval());

      return blinkTimeout;
    };

    const timeout = scheduleBlink();
    return () => clearTimeout(timeout);
  }, []);

  // Blinking effect for black character
  useEffect(() => {
    const getRandomBlinkInterval = () => Math.random() * 4000 + 3000; // Random between 3-7 seconds

    const scheduleBlink = () => {
      const blinkTimeout = setTimeout(() => {
        setIsBlackBlinking(true);
        setTimeout(() => {
          setIsBlackBlinking(false);
          scheduleBlink();
        }, 150); // Blink duration 150ms
      }, getRandomBlinkInterval());

      return blinkTimeout;
    };

    const timeout = scheduleBlink();
    return () => clearTimeout(timeout);
  }, []);

  // Looking at each other animation when typing starts
  useEffect(() => {
    if (isTyping) {
      setIsLookingAtEachOther(true);
      const timer = setTimeout(() => {
        setIsLookingAtEachOther(false);
      }, 800); // Look at each other for 1.5 seconds, then back to tracking mouse
      return () => clearTimeout(timer);
    } else {
      setIsLookingAtEachOther(false);
    }
  }, [isTyping]);

  // Purple sneaky peeking animation when typing password and it's visible
  useEffect(() => {
    if (password.length > 0 && showPassword) {
      const schedulePeek = () => {
        const peekInterval = setTimeout(
          () => {
            setIsPurplePeeking(true);
            setTimeout(() => {
              setIsPurplePeeking(false);
            }, 800); // Peek for 800ms
          },
          Math.random() * 3000 + 2000,
        ); // Random peek every 2-5 seconds
        return peekInterval;
      };

      const firstPeek = schedulePeek();
      return () => clearTimeout(firstPeek);
    } else {
      setIsPurplePeeking(false);
    }
  }, [password, showPassword, isPurplePeeking]);

  const calculatePosition = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (!ref.current) return { faceX: 0, faceY: 0, bodyRotation: 0 };

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 3; // Focus on head area

    const deltaX = mouseX - centerX;
    const deltaY = mouseY - centerY;

    // Face movement (limited range)
    const faceX = Math.max(-15, Math.min(15, deltaX / 20));
    const faceY = Math.max(-10, Math.min(10, deltaY / 30));

    // Body lean (skew for lean while keeping bottom straight) - negative to lean towards mouse
    const bodySkew = Math.max(-6, Math.min(6, -deltaX / 120));

    return { faceX, faceY, bodySkew };
  };

  const purplePos = calculatePosition(purpleRef);
  const blackPos = calculatePosition(blackRef);
  const yellowPos = calculatePosition(yellowRef);
  const orangePos = calculatePosition(orangeRef);

  // 获取验证码
  const fetchCaptchaImage = useCallback(
    async (clearError = true) => {
      setIsLoadingCaptcha(true);
      if (clearError) {
        setCaptchaError("");
      }
      try {
        // 调用 GET /auth/captcha 获取验证码
        const response = await get("/auth/captcha");
        if (response?.captchaId && response?.captchaSvg) {
          setCaptchaData({
            captchaId: response.captchaId,
            captchaSvg: response.captchaSvg,
          });
        } else {
          console.error("[LoginPage] 验证码响应格式错误:", response);
          setCaptchaError("验证码格式错误，请点击刷新");
        }
      } catch (error) {
        console.error("[LoginPage] 获取验证码失败:", error);
        setCaptchaError("获取验证码失败，请点击验证码图片刷新");
        setCaptchaData(null);
      } finally {
        setIsLoadingCaptcha(false);
      }
    },
    [get],
  );

  // 组件加载时获取验证码
  useEffect(() => {
    fetchCaptchaImage();
  }, [fetchCaptchaImage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // 清除之前的错误
    setUsernameError("");
    setPasswordError("");
    setCaptchaError("");
    setGeneralError("");

    // 表单验证
    if (!username.trim()) {
      setUsernameError("请输入账号");
      setIsLoading(false);
      return;
    }

    if (!password.trim()) {
      setPasswordError("请输入密码");
      setIsLoading(false);
      return;
    }

    if (!captcha || captcha.length !== 4) {
      setCaptchaError("请输入4位验证码");
      setIsLoading(false);
      return;
    }

    // 验证必填字段
    if (!captchaData?.captchaId) {
      setCaptchaError("验证码ID不存在，请刷新验证码");
      fetchCaptchaImage();
      setIsLoading(false);
      return;
    }

    try {
      // 登录时需要提供：username、password、captchaId、captcha
      const submitData = {
        username: username.trim(),
        password: password.trim(),
        captchaId: captchaData.captchaId,
        captcha: captcha,
      };

      const response = await mutateAsync(submitData);
      const { token, user } = response || {};

      if (!token) {
        setGeneralError("登录失败，未获取到 token");
        // 登录失败后刷新验证码
        fetchCaptchaImage();
        setCaptcha("");
        setIsLoading(false);
        return;
      }

      // 登录成功：清除旧 token，设置新 token，跳转页面
      localStorage.removeItem("umami.auth");
      queryClient.clear();
      setUser(null);
      localStorage.setItem("umami.auth", JSON.stringify(token));
      if (user && typeof user === "object") {
        setUser(user);
      }

      // 接口请求完成后，重置按钮状态
      setIsLoading(false);

      await new Promise((resolve) => setTimeout(resolve, 100));

      const basePath = (import.meta as any).env?.VITE_BASE_PATH || "";
      window.location.href = `${basePath}/`;
    } catch (error: any) {
      console.error("[LoginPage] 登录失败:", error);
      console.log("[LoginPage] 错误详情:", {
        message: error?.message,
        code: error?.code,
        status: error?.status,
        error: error,
      });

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

      // 检查 code，只要不等于 0 都显示错误信息
      const errorCode = error?.code;
      const isError =
        errorCode !== undefined && errorCode !== 0 && errorCode !== "0";

      console.log("[LoginPage] 错误处理:", {
        errorCode,
        isError,
        errorMessage,
      });

      // 只要有错误信息就显示（code !== 0 时一定有错误信息）
      // 判断是否是验证码相关的错误
      const isCaptchaError =
        errorMessage.includes("验证码") ||
        errorMessage.includes("captcha") ||
        errorMessage.toLowerCase().includes("captcha");

      if (isCaptchaError) {
        // 验证码相关错误显示在验证码输入框下方
        console.log("[LoginPage] 设置验证码错误:", errorMessage);
        setCaptchaError(errorMessage);
        // 登录失败后刷新验证码，但不清除错误信息
        fetchCaptchaImage(false);
      } else {
        // 其他错误显示在账号输入框上方
        console.log("[LoginPage] 设置通用错误:", errorMessage);
        setGeneralError(errorMessage);
        // 登录失败后刷新验证码
        fetchCaptchaImage();
      }
      setCaptcha("");
      setIsLoading(false);
    }
  };

  if (isTicketLoading) {
    return (
      <Column
        alignItems="center"
        justifyContent="center"
        height="100vh"
        backgroundColor="2"
        gap="4"
      >
        <Loading icon="dots" />
        <Text>正在校验免密登录，请稍候...</Text>
      </Column>
    );
  }

  return (
    <>
      <div className="min-h-screen grid lg:grid-cols-2">
        {/* Left Content Section */}
        <div className="relative hidden lg:flex flex-col justify-between bg-gradient-to-br from-primary/90 via-primary to-primary/80 p-12 text-primary-foreground">
          <div className="relative z-20 flex justify-center">
            <div className="flex items-center gap-2 text-lg font-semibold">
              <div className="size-8 rounded-lg bg-primary-foreground/10 backdrop-blur-sm flex items-center justify-center">
                <Sparkles className="size-4" />
              </div>
              <span>百观埋点</span>
            </div>
          </div>

          <div className="relative z-20 flex items-end justify-center h-[500px]">
            {/* Cartoon Characters */}
            <div
              className="relative"
              style={{ width: "550px", height: "400px" }}
            >
              {/* Purple tall rectangle character - Back layer */}
              <div
                ref={purpleRef}
                className="absolute bottom-0 transition-all duration-700 ease-in-out"
                style={{
                  left: "70px",
                  width: "180px",
                  height:
                    isTyping || (password.length > 0 && !showPassword)
                      ? "440px"
                      : "400px",
                  backgroundColor: "#6C3FF5",
                  borderRadius: "10px 10px 0 0",
                  zIndex: 1,
                  transform:
                    password.length > 0 && showPassword
                      ? `skewX(0deg)`
                      : isTyping || (password.length > 0 && !showPassword)
                        ? `skewX(${
                            (purplePos.bodySkew || 0) - 12
                          }deg) translateX(40px)`
                        : `skewX(${purplePos.bodySkew || 0}deg)`,
                  transformOrigin: "bottom center",
                }}
              >
                {/* Eyes */}
                <div
                  className="absolute flex gap-8 transition-all duration-700 ease-in-out"
                  style={{
                    left:
                      password.length > 0 && showPassword
                        ? `${20}px`
                        : isLookingAtEachOther
                          ? `${55}px`
                          : `${45 + purplePos.faceX}px`,
                    top:
                      password.length > 0 && showPassword
                        ? `${35}px`
                        : isLookingAtEachOther
                          ? `${65}px`
                          : `${40 + purplePos.faceY}px`,
                  }}
                >
                  <EyeBall
                    size={18}
                    pupilSize={7}
                    maxDistance={5}
                    eyeColor="white"
                    pupilColor="#2D2D2D"
                    isBlinking={isPurpleBlinking}
                    forceLookX={
                      password.length > 0 && showPassword
                        ? isPurplePeeking
                          ? 4
                          : -4
                        : isLookingAtEachOther
                          ? 3
                          : undefined
                    }
                    forceLookY={
                      password.length > 0 && showPassword
                        ? isPurplePeeking
                          ? 5
                          : -4
                        : isLookingAtEachOther
                          ? 4
                          : undefined
                    }
                  />
                  <EyeBall
                    size={18}
                    pupilSize={7}
                    maxDistance={5}
                    eyeColor="white"
                    pupilColor="#2D2D2D"
                    isBlinking={isPurpleBlinking}
                    forceLookX={
                      password.length > 0 && showPassword
                        ? isPurplePeeking
                          ? 4
                          : -4
                        : isLookingAtEachOther
                          ? 3
                          : undefined
                    }
                    forceLookY={
                      password.length > 0 && showPassword
                        ? isPurplePeeking
                          ? 5
                          : -4
                        : isLookingAtEachOther
                          ? 4
                          : undefined
                    }
                  />
                </div>
              </div>

              {/* Black tall rectangle character - Middle layer */}
              <div
                ref={blackRef}
                className="absolute bottom-0 transition-all duration-700 ease-in-out"
                style={{
                  left: "240px",
                  width: "120px",
                  height: "310px",
                  backgroundColor: "#2D2D2D",
                  borderRadius: "8px 8px 0 0",
                  zIndex: 2,
                  transform:
                    password.length > 0 && showPassword
                      ? `skewX(0deg)`
                      : isLookingAtEachOther
                        ? `skewX(${
                            (blackPos.bodySkew || 0) * 1.5 + 10
                          }deg) translateX(20px)`
                        : isTyping || (password.length > 0 && !showPassword)
                          ? `skewX(${(blackPos.bodySkew || 0) * 1.5}deg)`
                          : `skewX(${blackPos.bodySkew || 0}deg)`,
                  transformOrigin: "bottom center",
                }}
              >
                {/* Eyes */}
                <div
                  className="absolute flex gap-6 transition-all duration-700 ease-in-out"
                  style={{
                    left:
                      password.length > 0 && showPassword
                        ? `${10}px`
                        : isLookingAtEachOther
                          ? `${32}px`
                          : `${26 + blackPos.faceX}px`,
                    top:
                      password.length > 0 && showPassword
                        ? `${28}px`
                        : isLookingAtEachOther
                          ? `${12}px`
                          : `${32 + blackPos.faceY}px`,
                  }}
                >
                  <EyeBall
                    size={16}
                    pupilSize={6}
                    maxDistance={4}
                    eyeColor="white"
                    pupilColor="#2D2D2D"
                    isBlinking={isBlackBlinking}
                    forceLookX={
                      password.length > 0 && showPassword
                        ? -4
                        : isLookingAtEachOther
                          ? 0
                          : undefined
                    }
                    forceLookY={
                      password.length > 0 && showPassword
                        ? -4
                        : isLookingAtEachOther
                          ? -4
                          : undefined
                    }
                  />
                  <EyeBall
                    size={16}
                    pupilSize={6}
                    maxDistance={4}
                    eyeColor="white"
                    pupilColor="#2D2D2D"
                    isBlinking={isBlackBlinking}
                    forceLookX={
                      password.length > 0 && showPassword
                        ? -4
                        : isLookingAtEachOther
                          ? 0
                          : undefined
                    }
                    forceLookY={
                      password.length > 0 && showPassword
                        ? -4
                        : isLookingAtEachOther
                          ? -4
                          : undefined
                    }
                  />
                </div>
              </div>

              {/* Orange semi-circle character - Front left */}
              <div
                ref={orangeRef}
                className="absolute bottom-0 transition-all duration-700 ease-in-out"
                style={{
                  left: "0px",
                  width: "240px",
                  height: "200px",
                  zIndex: 3,
                  backgroundColor: "#FF9B6B",
                  borderRadius: "120px 120px 0 0",
                  transform:
                    password.length > 0 && showPassword
                      ? `skewX(0deg)`
                      : `skewX(${orangePos.bodySkew || 0}deg)`,
                  transformOrigin: "bottom center",
                }}
              >
                {/* Eyes - just pupils, no white */}
                <div
                  className="absolute flex gap-8 transition-all duration-200 ease-out"
                  style={{
                    left:
                      password.length > 0 && showPassword
                        ? `${50}px`
                        : `${82 + (orangePos.faceX || 0)}px`,
                    top:
                      password.length > 0 && showPassword
                        ? `${85}px`
                        : `${90 + (orangePos.faceY || 0)}px`,
                  }}
                >
                  <Pupil
                    size={12}
                    maxDistance={5}
                    pupilColor="#2D2D2D"
                    forceLookX={
                      password.length > 0 && showPassword ? -5 : undefined
                    }
                    forceLookY={
                      password.length > 0 && showPassword ? -4 : undefined
                    }
                  />
                  <Pupil
                    size={12}
                    maxDistance={5}
                    pupilColor="#2D2D2D"
                    forceLookX={
                      password.length > 0 && showPassword ? -5 : undefined
                    }
                    forceLookY={
                      password.length > 0 && showPassword ? -4 : undefined
                    }
                  />
                </div>
              </div>

              {/* Yellow tall rectangle character - Front right */}
              <div
                ref={yellowRef}
                className="absolute bottom-0 transition-all duration-700 ease-in-out"
                style={{
                  left: "310px",
                  width: "140px",
                  height: "230px",
                  backgroundColor: "#E8D754",
                  borderRadius: "70px 70px 0 0",
                  zIndex: 4,
                  transform:
                    password.length > 0 && showPassword
                      ? `skewX(0deg)`
                      : `skewX(${yellowPos.bodySkew || 0}deg)`,
                  transformOrigin: "bottom center",
                }}
              >
                {/* Eyes - just pupils, no white */}
                <div
                  className="absolute flex gap-6 transition-all duration-200 ease-out"
                  style={{
                    left:
                      password.length > 0 && showPassword
                        ? `${20}px`
                        : `${52 + (yellowPos.faceX || 0)}px`,
                    top:
                      password.length > 0 && showPassword
                        ? `${35}px`
                        : `${40 + (yellowPos.faceY || 0)}px`,
                  }}
                >
                  <Pupil
                    size={12}
                    maxDistance={5}
                    pupilColor="#2D2D2D"
                    forceLookX={
                      password.length > 0 && showPassword ? -5 : undefined
                    }
                    forceLookY={
                      password.length > 0 && showPassword ? -4 : undefined
                    }
                  />
                  <Pupil
                    size={12}
                    maxDistance={5}
                    pupilColor="#2D2D2D"
                    forceLookX={
                      password.length > 0 && showPassword ? -5 : undefined
                    }
                    forceLookY={
                      password.length > 0 && showPassword ? -4 : undefined
                    }
                  />
                </div>
                {/* Horizontal line for mouth */}
                <div
                  className="absolute w-20 h-[4px] bg-[#2D2D2D] rounded-full transition-all duration-200 ease-out"
                  style={{
                    left:
                      password.length > 0 && showPassword
                        ? `${10}px`
                        : `${40 + (yellowPos.faceX || 0)}px`,
                    top:
                      password.length > 0 && showPassword
                        ? `${88}px`
                        : `${88 + (yellowPos.faceY || 0)}px`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="relative z-20 flex items-center gap-8 text-sm text-primary-foreground/60">
            <a
              href="#"
              className="hover:text-primary-foreground transition-colors"
            ></a>
            <a
              href="#"
              className="hover:text-primary-foreground transition-colors"
            ></a>
            <a
              href="#"
              className="hover:text-primary-foreground transition-colors"
            ></a>
          </div>

          {/* Decorative elements */}
          <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px]" />
          <div className="absolute top-1/4 right-1/4 size-64 bg-primary-foreground/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 left-1/4 size-96 bg-primary-foreground/5 rounded-full blur-3xl" />
        </div>

        {/* Right Login Section */}
        <div
          className="flex items-center justify-center p-8 bg-white"
          style={{ color: "#000000" }}
        >
          <div className="w-full max-w-[420px]" style={{ color: "#000000" }}>
            {/* Header */}
            <div
              className="text-center mb-10"
              style={{ marginBottom: "2.5rem" }}
            >
              <div
                className="flex items-center justify-center"
                style={{ marginLeft: -20 }}
              >
                <img
                  src={newLogo}
                  alt="Logo"
                  style={{ width: 150, height: 150 }}
                  className="mx-auto mb-4 h-12 w-12 object-contain "
                />
              </div>
              <h1
                className="text-3xl font-bold tracking-tight mb-2"
                style={{ color: "#000000", marginBottom: "0.5rem" }}
              >
                欢迎回来！
              </h1>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit}>
              {generalError && (
                <p className={styles.generalError}>{generalError}</p>
              )}
              <div className={styles.formField}>
                <Label htmlFor="username" className={styles.label}>
                  账号
                </Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="请输入账号"
                  value={username}
                  autoComplete="off"
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setUsernameError("");
                  }}
                  onFocus={() => setIsTyping(true)}
                  onBlur={() => setIsTyping(false)}
                  required
                  className={cn(
                    styles.input,
                    usernameError && styles.inputError,
                  )}
                />
                {usernameError && (
                  <p className={styles.errorText}>{usernameError}</p>
                )}
              </div>

              <div className={styles.formField}>
                <Label htmlFor="password" className={styles.label}>
                  密码
                </Label>
                <div className={styles.passwordWrapper}>
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="请输入密码"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordError("");
                    }}
                    required
                    className={cn(
                      styles.input,
                      styles.inputWithIcon,
                      passwordError && styles.inputError,
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={styles.passwordToggle}
                  >
                    {showPassword ? (
                      <img src={eyeOffIcon} alt="隐藏密码" className="size-5" />
                    ) : (
                      <img src={eyeIcon} alt="显示密码" className="size-5" />
                    )}
                  </button>
                </div>
                {passwordError && (
                  <p className={styles.errorText}>{passwordError}</p>
                )}
              </div>

              <div className={styles.formFieldSmall}>
                <Label htmlFor="captcha" className={styles.label}>
                  验证码
                </Label>
                <div className={styles.captchaWrapper}>
                  <Input
                    id="captcha"
                    type="text"
                    placeholder="请输入4位验证码"
                    value={captcha}
                    onChange={(e) => {
                      const value = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 4);
                      setCaptcha(value);
                      setCaptchaError("");
                    }}
                    maxLength={4}
                    required
                    className={cn(
                      styles.input,
                      styles.inputFlex,
                      captchaError && styles.inputError,
                    )}
                  />
                  <div
                    className={styles.captchaImageContainer}
                    onClick={() => fetchCaptchaImage()}
                    title="点击刷新验证码"
                  >
                    {isLoadingCaptcha ? (
                      <span className={styles.captchaLoading}>加载中...</span>
                    ) : captchaData?.captchaSvg ? (
                      <div
                        className={styles.captchaImage}
                        dangerouslySetInnerHTML={{
                          __html: captchaData.captchaSvg,
                        }}
                      />
                    ) : (
                      <span className={styles.captchaLoading}>加载失败</span>
                    )}
                  </div>
                </div>
                {captchaError && (
                  <p className={styles.errorText}>{captchaError}</p>
                )}
              </div>

              <div className={styles.rememberWrapper}>
                <div className={styles.rememberCheckbox}>
                  <Checkbox id="remember" />
                  <Label htmlFor="remember" className={styles.labelNormal}>
                    记住我 30 天
                  </Label>
                </div>
                {/* <a href="#" className={styles.forgotPassword}>
                  忘记密码？
                </a> */}
              </div>

              <Button
                type="submit"
                className={styles.submitButton}
                size="lg"
                disabled={isLoading}
                onClick={handleSubmit}
              >
                {isLoading ? "登录中..." : "登录"}
              </Button>
            </form>

            {/* Sign Up Link */}
            {/* <div className={styles.signupWrapper}>
              还没有账号？{" "}
              <a href="#" className={styles.signupLink}>
                注册
              </a>
            </div> */}
          </div>
        </div>
      </div>
    </>
  );
}

export const Component = LoginPage;
