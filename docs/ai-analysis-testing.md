# AI数据分析功能 - 测试文档

## 测试概述

本文档记录AI数据分析功能的测试策略、测试用例和测试执行结果。

---

## 测试技术栈

### 前端测试（React项目）

| 类型 | 工具 | 版本 | 用途 |
|------|------|------|------|
| **单元测试框架** | Vitest | Latest | 快速的单元测试运行器 |
| **组件测试** | React Testing Library | Latest | React组件测试 |
| **E2E测试** | Playwright | Latest | 端到端测试 |
| **Mock工具** | Vitest Mock | Built-in | API和模块Mock |

### 测试覆盖目标

- 单元测试覆盖率：≥ 80%
- 组件测试覆盖率：≥ 70%
- E2E测试：核心用户流程全覆盖

---

## 测试策略

### 1. 单元测试（Unit Tests）

**测试范围**：
- 工具函数（lib/）
- 自定义Hooks（hooks/）
- 状态管理（store/）
- 类型定义验证

**测试工具**：Vitest + React Testing Library

### 2. 组件测试（Component Tests）

**测试范围**：
- UI组件渲染
- 用户交互
- Props传递
- 事件处理

**测试工具**：React Testing Library

### 3. 集成测试（Integration Tests）

**测试范围**：
- API集成
- 多组件协作
- 状态流转
- 路由导航

**测试工具**：Vitest + React Testing Library

### 4. E2E测试（End-to-End Tests）

**测试范围**：
- 完整用户流程
- 跨页面交互
- 真实API调用
- 浏览器兼容性

**测试工具**：Playwright

---

## 测试用例清单

### Phase 1: 工具函数测试

#### 1.1 查询历史管理（query-history.ts）

**测试文件**：`src/lib/__tests__/query-history.test.ts`

| 用例ID | 测试场景 | 预期结果 | 状态 |
|--------|---------|---------|------|
| QH-001 | 保存查询历史 | 历史记录成功保存到localStorage | ⏳ 待测试 |
| QH-002 | 获取查询历史 | 正确返回历史记录列表 | ⏳ 待测试 |
| QH-003 | 按websiteId过滤历史 | 只返回指定网站的历史记录 | ⏳ 待测试 |
| QH-004 | 历史记录数量限制 | 超过50条时自动截断 | ⏳ 待测试 |
| QH-005 | 清空历史记录 | 成功清空localStorage | ⏳ 待测试 |
| QH-006 | 空数据处理 | localStorage为空时返回空数组 | ⏳ 待测试 |

**测试代码模板**：
```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { saveQueryHistory, getQueryHistory, clearQueryHistory } from '../query-history';

describe('query-history', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('QH-001: should save query history to localStorage', () => {
    const history = {
      id: 'test-1',
      question: '查询PV数据',
      sql: 'SELECT * FROM website_event',
      timestamp: Date.now(),
      websiteId: 'website-1',
      resultCount: 100,
    };

    saveQueryHistory(history);
    const saved = getQueryHistory();

    expect(saved).toHaveLength(1);
    expect(saved[0]).toEqual(history);
  });

  // TODO: 添加其他测试用例
});
```

#### 1.2 环境工具（env-utils.ts）

**测试文件**：`src/lib/__tests__/env-utils.test.ts`

| 用例ID | 测试场景 | 预期结果 | 状态 |
|--------|---------|---------|------|
| EU-001 | 获取即席查询URL（带端口） | 正确替换端口为80 | ⏳ 待测试 |
| EU-002 | 获取即席查询URL（无端口） | 正确添加:80端口 | ⏳ 待测试 |
| EU-003 | 获取即席查询密钥 | 正确返回环境变量 | ⏳ 待测试 |

---

### Phase 2: 组件测试

#### 2.1 SQL预览组件（SQLPreview.tsx）

**测试文件**：`src/components/ai/__tests__/SQLPreview.test.tsx`

| 用例ID | 测试场景 | 预期结果 | 状态 |
|--------|---------|---------|------|
| SP-001 | 渲染SQL语句 | SQL正确显示 | ⏳ 待测试 |
| SP-002 | SQL语法高亮 | 关键字正确高亮 | ⏳ 待测试 |
| SP-003 | 编辑按钮点击 | 触发onEdit回调 | ⏳ 待测试 |
| SP-004 | 长SQL语句 | 正确换行显示 | ⏳ 待测试 |
| SP-005 | 空SQL处理 | 显示提示信息 | ⏳ 待测试 |

**测试代码模板**：
```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SQLPreview } from '../SQLPreview';

describe('SQLPreview', () => {
  it('SP-001: should render SQL statement correctly', () => {
    const sql = 'SELECT * FROM users WHERE id = 1';
    render(<SQLPreview sql={sql} />);

    expect(screen.getByText(/SELECT/)).toBeInTheDocument();
    expect(screen.getByText(/FROM/)).toBeInTheDocument();
  });

  it('SP-003: should trigger onEdit callback when edit button clicked', () => {
    const sql = 'SELECT * FROM users';
    const onEdit = vi.fn();

    render(<SQLPreview sql={sql} onEdit={onEdit} />);

    const editButton = screen.getByText('编辑');
    fireEvent.click(editButton);

    expect(onEdit).toHaveBeenCalledWith(sql);
  });

  // TODO: 添加其他测试用例
});
```

#### 2.2 数据表格组件（DataTable.tsx）

**测试文件**：`src/components/ai/__tests__/DataTable.test.tsx`

| 用例ID | 测试场景 | 预期结果 | 状态 |
|--------|---------|---------|------|
| DT-001 | 渲染数据表格 | 表格正确显示 | ⏳ 待测试 |
| DT-002 | 空数据处理 | 显示"暂无数据" | ⏳ 待测试 |
| DT-003 | 自动生成列 | 根据数据自动生成列配置 | ⏳ 待测试 |
| DT-004 | 分页功能 | 分页器正确工作 | ⏳ 待测试 |
| DT-005 | 横向滚动 | 列过多时支持横向滚动 | ⏳ 待测试 |

#### 2.3 聊天输入框（ChatInput.tsx）

**测试文件**：`src/components/ai/__tests__/ChatInput.test.tsx`

| 用例ID | 测试场景 | 预期结果 | 状态 |
|--------|---------|---------|------|
| CI-001 | 输入文本 | 输入框正确更新 | ⏳ 待测试 |
| CI-002 | 发送消息 | 触发onSend回调 | ⏳ 待测试 |
| CI-003 | 空消息发送 | 不触发onSend | ⏳ 待测试 |
| CI-004 | 禁用状态 | 输入框和按钮禁用 | ⏳ 待测试 |
| CI-005 | Enter键发送 | 按Enter发送消息 | ⏳ 待测试 |
| CI-006 | Shift+Enter换行 | 支持多行输入 | ⏳ 待测试 |

#### 2.4 消息列表（ChatMessageList.tsx）

**测试文件**：`src/components/ai/__tests__/ChatMessageList.test.tsx`

| 用例ID | 测试场景 | 预期结果 | 状态 |
|--------|---------|---------|------|
| CML-001 | 渲染消息列表 | 所有消息正确显示 | ⏳ 待测试 |
| CML-002 | 用户消息样式 | 用户消息右对齐 | ⏳ 待测试 |
| CML-003 | AI消息样式 | AI消息左对齐 | ⏳ 待测试 |
| CML-004 | 空消息列表 | 显示欢迎信息 | ⏳ 待测试 |
| CML-005 | 自动滚动 | 新消息自动滚动到底部 | ⏳ 待测试 |

#### 2.5 历史记录侧边栏（HistorySidebar.tsx）

**测试文件**：`src/components/ai/__tests__/HistorySidebar.test.tsx`

| 用例ID | 测试场景 | 预期结果 | 状态 |
|--------|---------|---------|------|
| HS-001 | 渲染历史记录 | 历史记录列表正确显示 | ⏳ 待测试 |
| HS-002 | 点击历史记录 | 触发onSelectHistory回调 | ⏳ 待测试 |
| HS-003 | 空历史记录 | 显示"暂无历史记录" | ⏳ 待测试 |
| HS-004 | 历史记录排序 | 按时间倒序排列 | ⏳ 待测试 |
| HS-005 | 删除历史记录 | 成功删除指定记录 | ⏳ 待测试 |

---

### Phase 3: Hooks测试

#### 3.1 即席查询Hook（useAdhocQuery.ts）

**测试文件**：`src/components/hooks/queries/__tests__/useAdhocQuery.test.ts`

| 用例ID | 测试场景 | 预期结果 | 状态 |
|--------|---------|---------|------|
| AQ-001 | 执行查询成功 | 返回查询结果 | ⏳ 待测试 |
| AQ-002 | 执行查询失败 | 抛出错误 | ⏳ 待测试 |
| AQ-003 | 请求头正确 | 包含X-Adhoc-Query-Key | ⏳ 待测试 |
| AQ-004 | URL正确 | 端口替换为80 | ⏳ 待测试 |
| AQ-005 | 分页参数 | 正确传递pageNum和pageSize | ⏳ 待测试 |

**测试代码模板**：
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useAdhocQuery } from '../useAdhocQuery';

describe('useAdhocQuery', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  it('AQ-001: should execute query successfully', async () => {
    const mockData = { data: [{ id: 1, name: 'test' }] };
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    const { result } = renderHook(() => useAdhocQuery());
    const response = await result.current.executeQuery('SELECT * FROM users');

    expect(response).toEqual(mockData);
  });

  // TODO: 添加其他测试用例
});
```

#### 3.2 AI查询Hook（useAIQuery.ts）

**测试文件**：`src/components/hooks/queries/__tests__/useAIQuery.test.ts`

| 用例ID | 测试场景 | 预期结果 | 状态 |
|--------|---------|---------|------|
| AIQ-001 | 生成SQL成功 | 返回SQL和说明 | ⏳ 待测试 |
| AIQ-002 | 生成SQL失败 | 抛出错误 | ⏳ 待测试 |
| AIQ-003 | 上下文传递 | 正确传递历史消息 | ⏳ 待测试 |
| AIQ-004 | 响应解析 | 正确解析JSON响应 | ⏳ 待测试 |

---

### Phase 4: 集成测试

#### 4.1 完整查询流程

**测试文件**：`src/app/(main)/websites/[websiteId]/ai-analysis/__tests__/AIAnalysisPage.integration.test.tsx`

| 用例ID | 测试场景 | 预期结果 | 状态 |
|--------|---------|---------|------|
| INT-001 | 用户输入问题 → AI生成SQL → 执行查询 → 展示结果 | 完整流程成功 | ⏳ 待测试 |
| INT-002 | 查询失败处理 | 显示错误提示 | ⏳ 待测试 |
| INT-003 | 历史记录保存 | 查询后自动保存历史 | ⏳ 待测试 |
| INT-004 | 重新执行历史查询 | 点击历史记录重新执行 | ⏳ 待测试 |
| INT-005 | 多轮对话 | 上下文正确传递 | ⏳ 待测试 |

**测试代码模板**：
```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AIAnalysisPage } from '../AIAnalysisPage';

describe('AIAnalysisPage Integration Tests', () => {
  it('INT-001: should complete full query flow', async () => {
    // Mock AI service
    vi.mock('@/lib/ai-service', () => ({
      generateSQL: vi.fn().mockResolvedValue({
        sql: 'SELECT * FROM users',
        explanation: '查询所有用户',
        insights: '预计返回100条记录',
      }),
    }));

    // Mock adhoc query
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [{ id: 1, name: 'test' }] }),
    });

    render(<AIAnalysisPage websiteId="test-website" />);

    // 输入问题
    const input = screen.getByPlaceholderText('输入问题...');
    fireEvent.change(input, { target: { value: '查询所有用户' } });

    // 发送
    const sendButton = screen.getByText('发送');
    fireEvent.click(sendButton);

    // 等待SQL生成
    await waitFor(() => {
      expect(screen.getByText(/SELECT/)).toBeInTheDocument();
    });

    // 执行查询
    const executeButton = screen.getByText('执行查询');
    fireEvent.click(executeButton);

    // 等待结果展示
    await waitFor(() => {
      expect(screen.getByText('test')).toBeInTheDocument();
    });
  });

  // TODO: 添加其他测试用例
});
```

---

### Phase 5: E2E测试

#### 5.1 用户完整流程

**测试文件**：`e2e/ai-analysis.spec.ts`

| 用例ID | 测试场景 | 预期结果 | 状态 |
|--------|---------|---------|------|
| E2E-001 | 导航到AI分析页面 | 页面正确加载 | ⏳ 待测试 |
| E2E-002 | 输入问题并查询 | 完整流程成功 | ⏳ 待测试 |
| E2E-003 | 查看历史记录 | 历史记录正确显示 | ⏳ 待测试 |
| E2E-004 | 编辑SQL并执行 | 修改后的SQL正确执行 | ⏳ 待测试 |
| E2E-005 | 导出查询结果 | 成功导出CSV | ⏳ 待测试 |
| E2E-006 | 多浏览器兼容性 | Chrome/Firefox/Safari正常工作 | ⏳ 待测试 |

**测试代码模板**：
```typescript
import { test, expect } from '@playwright/test';

test.describe('AI Analysis E2E Tests', () => {
  test('E2E-001: should navigate to AI analysis page', async ({ page }) => {
    await page.goto('http://localhost:3009');

    // 登录
    await page.fill('input[name="username"]', 'testuser');
    await page.fill('input[name="password"]', 'testpass');
    await page.click('button[type="submit"]');

    // 导航到AI分析页面
    await page.click('text=AI数据分析');

    // 验证页面加载
    await expect(page).toHaveURL(/\/ai-analysis/);
    await expect(page.locator('h1')).toContainText('AI数据分析');
  });

  test('E2E-002: should complete full query flow', async ({ page }) => {
    await page.goto('http://localhost:3009/websites/test-id/ai-analysis');

    // 输入问题
    await page.fill('textarea[placeholder="输入问题..."]', '查询最近7天的PV数据');

    // 发送
    await page.click('button:has-text("发送")');

    // 等待SQL生成
    await expect(page.locator('pre code')).toBeVisible();

    // 执行查询
    await page.click('button:has-text("执行查询")');

    // 等待结果
    await expect(page.locator('table')).toBeVisible();
  });

  // TODO: 添加其他测试用例
});
```

---

## 测试执行

### 运行测试命令

```bash
# 运行所有单元测试
npm run test

# 运行单元测试（watch模式）
npm run test:watch

# 运行测试覆盖率
npm run test:coverage

# 运行E2E测试
npm run test:e2e

# 运行E2E测试（UI模式）
npm run test:e2e:ui
```

### 测试配置

**vitest.config.ts**：
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/mockData',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

**playwright.config.ts**：
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3009',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3009',
    reuseExistingServer: !process.env.CI,
  },
});
```

---

## 测试结果记录

### 测试执行记录

| 执行日期 | 测试类型 | 通过/总数 | 覆盖率 | 执行人 | 备注 |
|---------|---------|----------|--------|--------|------|
| 待执行 | 单元测试 | -/- | -% | - | - |
| 待执行 | 组件测试 | -/- | -% | - | - |
| 待执行 | 集成测试 | -/- | -% | - | - |
| 待执行 | E2E测试 | -/- | -% | - | - |

### 缺陷记录

| 缺陷ID | 发现日期 | 严重程度 | 描述 | 状态 | 修复日期 |
|--------|---------|---------|------|------|---------|
| - | - | - | - | - | - |

---

## 测试最佳实践

### 1. 测试命名规范
- 测试文件：`*.test.ts` 或 `*.test.tsx`
- 测试描述：使用清晰的中文描述
- 用例ID：使用前缀标识（如QH-001、SP-001）

### 2. Mock策略
- API调用必须Mock
- 外部依赖必须Mock
- 时间相关函数使用vi.useFakeTimers()

### 3. 测试隔离
- 每个测试用例独立
- 使用beforeEach/afterEach清理状态
- 避免测试用例之间的依赖

### 4. 断言原则
- 一个测试用例测试一个功能点
- 使用语义化的断言方法
- 避免过度断言

### 5. 测试数据
- 使用工厂函数生成测试数据
- 测试数据应该有代表性
- 避免硬编码测试数据

---

## 持续集成

### CI/CD流程

```yaml
# .github/workflows/test.yml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test:coverage
      - run: npm run test:e2e
      - uses: codecov/codecov-action@v3
        with:
          files: ./coverage/coverage-final.json
```

---

## 附录

### A. 测试工具文档链接
- [Vitest官方文档](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Playwright官方文档](https://playwright.dev/)

### B. 测试数据工厂示例

```typescript
// src/test/factories/chatMessage.factory.ts
export function createChatMessage(overrides?: Partial<ChatMessage>): ChatMessage {
  return {
    id: `msg-${Date.now()}`,
    role: 'user',
    content: '测试消息',
    timestamp: Date.now(),
    type: 'text',
    ...overrides,
  };
}
```

---

**文档版本**：V1.0
**创建时间**：2026-03-13
**维护人**：前端开发团队
**最后更新**：待更新
