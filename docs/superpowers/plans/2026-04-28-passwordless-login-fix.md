# 免密登录修复 Implementation Plan（实施计划）

> **For agentic workers（代理工作者）:** REQUIRED SUB-SKILL（必需子技能）: Use superpowers:subagent-driven-development（子代理驱动开发，推荐） or superpowers:executing-plans（执行计划） to implement this plan task-by-task（逐任务实施）。Steps（步骤） use checkbox（复选框） (`- [ ]`) syntax（语法） for tracking（跟踪）。

**Goal（目标）:** 修复外部平台携带 CAS ticket（统一认证服务票据）跳转到本项目后无法完成免密登录的问题。

**Architecture（架构）:** 前端显式注册 `/sso` 路由，让它作为 CAS ticket（统一认证服务票据）入口；该入口只把 ticket（票据）发给服务端 `/api/auth/ticket-login` 兑换本系统 JWT token（登录令牌），再写入现有 `umami.auth` 本地登录态。保留 `/login?ticket=...` 已有能力，但把跳转目标处理收敛到内部路径，避免把外部 URL 当作登录后跳转地址。

**Tech Stack（技术栈）:** Vite（前端构建工具）、React（前端视图库）、React Router（前端路由）、TanStack Query（请求状态管理）、NestJS（服务端框架）、JWT（JSON Web Token，登录令牌）、CAS（统一认证服务）。

---

## Root Cause（根因）

当前运行入口是 `src/main.tsx` + `src/App.tsx` 的 Vite（前端构建工具）单页应用，不是 Next.js（React 全栈框架）的文件路由。

已确认的问题：

- `/sso` 页面文件存在：`/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/src/app/sso/page.tsx`。
- 实际路由表没有注册 `/sso`：`/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/src/App.tsx` 只注册了 `/login`、`/logout`、`/share/*` 等路由。
- `src/app/sso/SSOPage.tsx` 读取的是 `url` + `token`，并直接写本地 token（令牌）；但服务端真正提供的免密登录契约是 `GET /api/auth/ticket-login?ticket=...`，用 CAS ticket（统一认证服务票据）换本系统 token（令牌）。
- 当前 `/login?ticket=...` 能触发现有 ticket（票据）逻辑，但外部平台如果跳 `/sso?ticket=...` 或 `/?ticket=...`，会进入未登录保护或根路由重定向，导致免密登录失败。

## File Structure（文件结构）

- Modify（修改）: `/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/src/App.tsx`
  - 职责：注册真实可访问的 `/sso` 路由，并确保它在 `/*` 登录保护路由之前匹配。
- Modify（修改）: `/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/src/app/sso/SSOPage.tsx`
  - 职责：把 `/sso?ticket=...&url=/websites` 转换成服务端 ticket-login（票据登录）请求，成功后写入本地登录态并跳转。
- Modify（修改）: `/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/src/components/ui/animated-characters-login-page.tsx`
  - 职责：保留 `/login?ticket=...` 入口，补齐 redirect（重定向）/ url（目标地址）参数处理，避免与 `/sso` 行为不一致。
- Create（创建）: `/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/scripts/verify-sso-flow.mjs`
  - 职责：无依赖静态回归检查，确保 `/sso` 路由已注册，且 `SSOPage` 使用 `/auth/ticket-login` 而不是直接信任外部 token（令牌）。

---

### Task 1: 添加免密登录静态回归脚本

**Files（文件）:**
- Create（创建）: `/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/scripts/verify-sso-flow.mjs`

- [ ] **Step 1: Write the failing test（写失败测试）**

创建 `scripts/verify-sso-flow.mjs`，内容如下：

```js
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);

function read(path) {
  return readFileSync(resolve(root, path), 'utf8');
}

function assertIncludes(content, expected, message) {
  if (!content.includes(expected)) {
    throw new Error(message);
  }
}

const app = read('src/App.tsx');
const ssoPage = read('src/app/sso/SSOPage.tsx');

assertIncludes(
  app,
  'import { SSOPage } from "@/app/sso/SSOPage";',
  'src/App.tsx 必须导入 SSOPage，保证 /sso 不是未使用的文件路由。'
);

assertIncludes(
  app,
  '<Route path="/sso" element={<SSOPage />} />',
  'src/App.tsx 必须在受保护的 /* 路由之前注册 /sso。'
);

assertIncludes(
  ssoPage,
  'searchParams.get("ticket")',
  'SSOPage 必须读取 ticket 参数，而不是只读取 token 参数。'
);

assertIncludes(
  ssoPage,
  'get("/auth/ticket-login", { ticket })',
  'SSOPage 必须调用 /auth/ticket-login，用 ticket 换本系统 token。'
);

assertIncludes(
  ssoPage,
  'setClientAuthToken(token)',
  'SSOPage 必须通过 setClientAuthToken 写入现有 umami.auth 登录态。'
);

console.log('SSO flow static checks passed.');
```

- [ ] **Step 2: Run test to verify it fails（运行测试确认失败）**

Run（运行）:

```bash
node scripts/verify-sso-flow.mjs
```

Expected（预期）:

```text
Error: src/App.tsx 必须导入 SSOPage，保证 /sso 不是未使用的文件路由。
```

- [ ] **Step 3: Commit（提交）**

```bash
git add scripts/verify-sso-flow.mjs
git commit -m "test: add sso flow regression check"
```

---

### Task 2: 注册真实 `/sso` 路由并改为 ticket 登录

**Files（文件）:**
- Modify（修改）: `/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/src/App.tsx`
- Modify（修改）: `/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/src/app/sso/SSOPage.tsx`
- Test（测试）: `/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/scripts/verify-sso-flow.mjs`

- [ ] **Step 1: Modify `src/App.tsx` import（修改导入）**

在 `src/App.tsx` 顶部现有 import（导入）区增加：

```tsx
import { SSOPage } from "@/app/sso/SSOPage";
```

- [ ] **Step 2: Modify `src/App.tsx` route（修改路由）**

在 `<Route path="/login" element={<NewLogin />} />` 后面增加 `/sso`，必须放在 `path="/*"` 前面：

```tsx
<Route path="/login" element={<NewLogin />} />
<Route path="/sso" element={<SSOPage />} />
{/* <Route path="/newlogin" element={<NewLogin />} /> */}
<Route path="/logout" element={<LogoutPage />} />
```

- [ ] **Step 3: Replace `src/app/sso/SSOPage.tsx` implementation（替换实现）**

用下面完整内容替换 `src/app/sso/SSOPage.tsx`：

```tsx
import { Loading, Text } from '@umami/react-zen';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useApi } from '@/components/hooks';
import { setClientAuthToken } from '@/lib/client';
import { setUser } from '@/store/app';

function normalizeRedirectTarget(value: string | null) {
  if (!value || value.startsWith('http://') || value.startsWith('https://') || value.startsWith('//')) {
    return '/';
  }

  return value.startsWith('/') ? value : `/${value}`;
}

function withBasePath(path: string) {
  const basePath = import.meta.env.VITE_BASE_PATH || '';

  if (!basePath || path === basePath || path.startsWith(`${basePath}/`)) {
    return path;
  }

  return `${basePath}${path}`;
}

export function SSOPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { get } = useApi();
  const [error, setError] = useState('');

  const ticket = searchParams.get("ticket");
  const redirectTarget = useMemo(
    () => normalizeRedirectTarget(searchParams.get('url') || searchParams.get('redirect')),
    [searchParams],
  );

  useEffect(() => {
    let cancelled = false;

    async function runTicketLogin() {
      if (!ticket) {
        setError('缺少免密登录 ticket，请从业务平台重新进入。');
        return;
      }

      try {
        const response = await get("/auth/ticket-login", { ticket });
        const { token, userInfo } = response || {};

        if (!token || !userInfo) {
          throw new Error('免密登录响应缺少 token 或用户信息');
        }

        if (cancelled) {
          return;
        }

        setClientAuthToken(token);
        setUser(userInfo);
        window.location.href = withBasePath(redirectTarget);
      } catch (err) {
        if (cancelled) {
          return;
        }

        console.error('[SSOPage] Ticket login failed:', err);
        setError(err instanceof Error ? err.message : '免密登录失败');
      }
    }

    runTicketLogin();

    return () => {
      cancelled = true;
    };
  }, [get, navigate, redirectTarget, ticket]);

  if (error) {
    return (
      <div style={{ display: 'grid', minHeight: '100vh', placeItems: 'center', padding: 24 }}>
        <Text>{error}</Text>
      </div>
    );
  }

  return <Loading placement="absolute" />;
}
```

- [ ] **Step 4: Run static regression（运行静态回归）**

Run（运行）:

```bash
node scripts/verify-sso-flow.mjs
```

Expected（预期）:

```text
SSO flow static checks passed.
```

- [ ] **Step 5: Run app build（运行前端构建）**

当前仓库如未安装依赖，先由项目维护者执行安装；依赖已安装时运行：

```bash
pnpm build:app
```

Expected（预期）:

```text
vite v5.x.x building for production...
✓ built
```

- [ ] **Step 6: Commit（提交）**

```bash
git add src/App.tsx src/app/sso/SSOPage.tsx scripts/verify-sso-flow.mjs
git commit -m "fix: support cas ticket login on sso route"
```

---

### Task 3: 对齐 `/login?ticket=...` 的跳转目标

**Files（文件）:**
- Modify（修改）: `/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/src/components/ui/animated-characters-login-page.tsx`
- Test（测试）: `/Users/lizhenwei/workspace/vueworkspace/bairong/trace-pilot-front/scripts/verify-sso-flow.mjs`

- [ ] **Step 1: Add helper functions（增加辅助函数）**

在 `src/components/ui/animated-characters-login-page.tsx` 的 import（导入）后增加：

```tsx
function normalizeRedirectTarget(value: string | null) {
  if (!value || value.startsWith('http://') || value.startsWith('https://') || value.startsWith('//')) {
    return '/';
  }

  return value.startsWith('/') ? value : `/${value}`;
}

function withBasePath(path: string) {
  const basePath = import.meta.env.VITE_BASE_PATH || '';

  if (!basePath || path === basePath || path.startsWith(`${basePath}/`)) {
    return path;
  }

  return `${basePath}${path}`;
}
```

- [ ] **Step 2: Modify ticket success redirect（修改票据登录成功跳转）**

把 `handleTicketLogin` 成功分支中的：

```tsx
// 跳转到首页
const basePath = import.meta.env.VITE_BASE_PATH || "";
window.location.href = `${basePath}/`;
```

替换为：

```tsx
const redirectTarget = normalizeRedirectTarget(
  searchParams.get("url") || searchParams.get("redirect"),
);
window.location.href = withBasePath(redirectTarget);
```

- [ ] **Step 3: Run static regression（运行静态回归）**

Run（运行）:

```bash
node scripts/verify-sso-flow.mjs
```

Expected（预期）:

```text
SSO flow static checks passed.
```

- [ ] **Step 4: Manual verification（手工验证）**

启动前端与服务端后验证这些 URL：

```text
http://localhost:3009/sso?ticket=有效票据&url=/websites
http://localhost:3009/login?ticket=有效票据&redirect=/websites
http://localhost:3009/sso?ticket=无效票据&url=/websites
```

Expected（预期）:

```text
有效票据：写入 localStorage["umami.auth"]，随后进入 /websites。
无效票据：页面显示中文错误，不写入 localStorage["umami.auth"]。
```

- [ ] **Step 5: Commit（提交）**

```bash
git add src/components/ui/animated-characters-login-page.tsx scripts/verify-sso-flow.mjs
git commit -m "fix: align ticket redirect behavior"
```

---

## Self-Review（自检）

- Spec coverage（需求覆盖）: 覆盖 `/sso?ticket=...`、`/login?ticket=...`、服务端 `/api/auth/ticket-login` 契约、本地 token（令牌）写入和登录后跳转。
- Placeholder scan（占位扫描）: 文档未使用占位表达，每个代码变更步骤都给出可执行内容。
- Type consistency（类型一致性）: `ticket`、`token`、`userInfo` 与服务端 `AuthService.passwordlessLoginByTicket()` 返回字段一致；前端继续使用现有 `umami.auth` 与 `setUser()`。
