# Trace-Pilot Frontend - Claude Context

## Project Overview
**百观埋点系统 (Trace-Pilot)** - Event tracking and analytics platform frontend

## Tech Stack
- **Framework**: React 19.2.3 (NOT Vue - this is a React project)
- **Build Tool**: Vite 5.4.0
- **Language**: TypeScript 5.9.3
- **Router**: React Router DOM 6.26.0
- **State Management**:
  - Zustand 5.0.9 (global state)
  - TanStack React Query 5.90.11 (server state)
- **UI Framework**:
  - HeroUI 3.0.0-beta.3
  - Umami React Zen 0.211.0
  - Ant Design 6.1.4
  - Tailwind CSS 4.1.18
- **Charts**: Chart.js 4.5.1 + ECharts 6.0.0
- **i18n**: React Intl 7.1.14 (Chinese language support)

## Project Structure
```
src/
├── app/                          # Page components (file-based routing)
│   ├── (main)/                   # Main app layout
│   │   ├── websites/[websiteId]/ # Website detail pages
│   │   │   ├── WebsiteNav.tsx    # Website navigation menu
│   │   │   └── (reports)/        # Report pages (goals, funnels, etc.)
│   │   ├── settings/             # Settings pages
│   │   ├── admin/                # Admin pages
│   │   └── SideNav.tsx           # Main navigation
│   ├── login/                    # Login pages
│   └── App.tsx                   # Route definitions
├── components/
│   ├── hooks/                    # Custom React hooks
│   │   ├── queries/              # React Query hooks
│   │   ├── context/              # Context hooks
│   │   └── useApi.ts             # API hook (CRITICAL)
│   ├── common/                   # Reusable components
│   ├── input/                    # Input components
│   └── ui/                       # UI primitives
├── lib/
│   ├── fetch.ts                  # HTTP utilities
│   ├── client.ts                 # Auth token management
│   ├── constants.ts              # App constants
│   └── storage.ts                # LocalStorage utilities
├── store/                        # Zustand stores
│   └── app.ts                    # Global app state
├── types/
│   └── models.ts                 # Data models
└── styles/                       # Global styles
```

## API Integration Pattern
**CRITICAL**: All API calls MUST use the `useApi()` hook pattern:

```typescript
// Location: src/components/hooks/useApi.ts
const { get, post, put, del } = useApi();

// API response format
{ code: 0, data: {...}, message: "..." }

// Authentication: Bearer token from localStorage
// Base URL: /api (relative) or VITE_API_URL
```

**Query Hook Pattern** (for new features):
```typescript
// Create in: src/components/hooks/queries/useXXXQuery.ts
import { useApi } from '../useApi';

export function useXXXQuery(params) {
  const { get, useQuery } = useApi();
  return useQuery({
    queryKey: ['xxx', params],
    queryFn: () => get('/endpoint', params),
  });
}
```

## Routing Pattern
Routes are defined in `src/App.tsx` with lazy-loaded components:
```typescript
<Route path="/websites/:websiteId/feature" element={<FeaturePage />} />
```

## Navigation Menu Pattern
Add menu items in `src/app/(main)/websites/[websiteId]/WebsiteNav.tsx`:
```typescript
const items = [
  {
    label: "Section Name",
    items: [
      { id: 'feature', label: 'Feature', icon: <Icon />, path: renderPath('/feature') }
    ]
  }
];
```

## Environment Variables
- `VITE_API_URL` - Backend API URL (default: `/api`)
- `VITE_BASE_PATH` - App base path
- `VITE_DEFAULT_LOCALE` - Default language (zh-CN)
- `VITE_DEFAULT_THEME` - Default theme (light/dark)
- `VITE_ADHOC_QUERY_SECRET` - 即席查询API密钥
- `VITE_DASHSCOPE_API_KEY` - 阿里千问API密钥（用于AI数据分析功能）

## Development Commands
```bash
npm run dev          # Start dev server on port 3009
npm run build        # Production build
npm run lint         # Biome linting
npm run format       # Code formatting
```

## Code Style Guidelines
- Use TypeScript for all new code
- Follow existing component patterns (see GoalsPage.tsx as reference)
- Use Tailwind CSS for styling
- Leverage HeroUI and Umami React Zen components
- Use React Query for server state management
- Use Zustand for global client state
- Follow i18n pattern with React Intl

## Important Notes
- This is a React project, NOT Vue (despite the workspace path name)
- All API calls require Bearer token authentication
- API responses follow format: `{ code: 0, data: {...}, message: "..." }`
- Use lazy loading for route components
- Follow existing patterns for consistency
- Chinese language is the primary language (zh-CN)

## Project Documentation
- [AI数据分析功能开发里程碑](./docs/ai-analysis-roadmap.md) - V1/V2/V3阶段规划和待办事项
- [AI数据分析技术设计方案](./docs/ai-analysis-technical-design.md) - V1详细技术实现方案
- [AI数据分析测试文档](./docs/ai-analysis-testing.md) - 测试策略、用例和执行记录
- [即席查询API文档](../trace-pilot-serve/docs/adhoc-query-api.md) - 后端查询接口文档

## Testing Strategy

### Frontend Testing (React Project)
**Test Framework**: Vitest (preferred) or Jest
**Component Testing**: React Testing Library (RTL)
**E2E Testing**: Playwright or Cypress

**Test Commands**:
```bash
npm run test              # Run unit tests
npm run test:watch        # Run tests in watch mode
npm run test:coverage     # Run tests with coverage
npm run test:e2e          # Run E2E tests
```

**Coverage Targets**:
- Unit Tests: ≥ 80%
- Component Tests: ≥ 70%
- E2E Tests: Core user flows

### Backend Testing (NestJS Project)
**Test Framework**: Jest
**Testing Module**: @nestjs/testing
**API Testing**: Supertest
**Database Testing**: Testcontainers (optional)

### Cross-Framework E2E Testing
**Recommended**: Playwright (modern, fast, multi-browser)
**Alternative**: Cypress (mature, developer-friendly)

### Testing Best Practices
1. **Test Isolation**: Each test should be independent
2. **Mock External Dependencies**: API calls, time functions, etc.
3. **Descriptive Test Names**: Use clear Chinese descriptions
4. **Test Data Factories**: Use factory functions for test data
5. **CI/CD Integration**: Run tests on every push/PR

### Technology Stack Reference

| Project Type | Unit Test | Component Test | E2E Test |
|--------------|-----------|----------------|----------|
| **React** | Vitest/Jest | React Testing Library | Playwright/Cypress |
| **Vue** | Vitest/Jest | Vue Test Utils/Vue Testing Library | Playwright/Cypress |
| **Java** | JUnit 5 | Mockito | REST Assured |
| **NestJS** | Jest | @nestjs/testing | Supertest |
| **Python** | Pytest/unittest | unittest.mock | Locust |

## Best Practices (从用户建议中学习)
- 创建项目功能里程碑文档，记录多阶段开发计划
- 将详细技术方案独立成文档，在CLAUDE.md中以链接形式引用，节省空间
- 使用成熟稳定的技术栈版本，避免使用实验性功能
- 文档结构化组织，便于后续维护和查阅
- 开发完成后必须编写测试用例，确保代码质量和可维护性
- 测试文档独立维护，记录测试策略、用例和执行结果
