import {
  Column,
  Form,
  FormButtons,
  FormField,
  FormSubmitButton,
  Heading,
  Icon,
  PasswordField,
  TextField,
} from "@umami/react-zen";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages, useUpdateQuery } from "@/components/hooks";
import { Logo } from "@/components/svg";
import { setClientAuthToken } from "@/lib/client";
import { setUser } from "@/store/app";
import { APP_NAME, DEFAULT_THEME } from "@/lib/constants";

export function LoginForm() {
  const { formatMessage, labels, getErrorMessage } = useMessages();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutateAsync, error } = useUpdateQuery("/auth/login");

  const handleSubmit = async (data: any) => {
    try {
      const response = await mutateAsync(data);
      const { token, user } = response || {};
      console.log("user", user);

      if (!token) {
        console.error("[LoginForm] 没有获取到 token");
        return;
      }

      // 先删除旧 token
      localStorage.removeItem("umami.auth");

      // 清除之前的查询缓存，确保使用新的用户数据
      queryClient.clear();

      // 先清除旧的用户状态，确保不会使用旧数据
      setUser(null);

      // 直接使用 localStorage.setItem 保存新 token
      localStorage.setItem("umami.auth", JSON.stringify(token));

      // 确保登录后使用默认深色主题（如果还没有设置主题）
      if (!localStorage.getItem("zen.theme")) {
        localStorage.setItem("zen.theme", JSON.stringify(DEFAULT_THEME));
        document.documentElement.setAttribute("data-theme", DEFAULT_THEME);
      }

      // 等待一小段时间，确保 localStorage 已经更新
      await new Promise((resolve) => setTimeout(resolve, 100));

      // 强制刷新页面，确保所有状态都重新初始化
      // 页面刷新后，useLoginQuery 会读取新的 token 并查询 /auth/verify
      const basePath = import.meta.env.VITE_BASE_PATH || "";
      window.location.href = `${basePath}/`;
    } catch (error) {
      console.error("[LoginForm] 登录失败:", error);
      // 错误已由 Form 组件处理
    }
  };

  return (
    <Column justifyContent="center" alignItems="center" gap="6">
      <Icon size="lg">
        <Logo />
      </Icon>
      <Heading>{APP_NAME}</Heading>
      <Form onSubmit={handleSubmit} error={getErrorMessage(error)}>
        <FormField
          label={formatMessage(labels.username)}
          data-test="input-username"
          name="username"
          rules={{ required: formatMessage(labels.required) }}
        >
          <TextField autoComplete="username" />
        </FormField>

        <FormField
          label={formatMessage(labels.password)}
          data-test="input-password"
          name="password"
          rules={{ required: formatMessage(labels.required) }}
        >
          <PasswordField autoComplete="current-password" />
        </FormField>
        <FormButtons>
          <FormSubmitButton
            data-test="button-submit"
            variant="primary"
            style={{ flex: 1 }}
            isDisabled={false}
          >
            {formatMessage(labels.login)}
          </FormSubmitButton>
        </FormButtons>
      </Form>
    </Column>
  );
}
