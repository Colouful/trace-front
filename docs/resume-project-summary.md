# Trace-Pilot（百观埋点）项目 · 简历文案

> 本文档用于简历撰写，提供可直接复制的项目描述、技术亮点、量化指标与 STAR 式 bullet。
> 内容基于 `trace-pilot-front`（前端）与 `trace-pilot-serve`（后端）两个仓库的实际代码梳理，
> 项目整体基于开源项目 [Umami](https://github.com/umami-software/umami) 二次开发与重构。

---

## 一、一句话定位

> 企业级埋点与数据分析平台（基于 Umami 二次开发），在保留 Umami 网站分析能力的基础上，
> 自研「AI 对话式数据分析」「埋点字典治理」「即席查询」「AI 开发可观测」等模块，
> 后端由 Next.js API 重构为 NestJS 单体服务。

---

## 二、技术栈关键词（可直接放在简历技能栏）

**前端**：`React 19` `TypeScript` `Vite` `React Router 6` `TanStack React Query` `Zustand` `Ant Design` `HeroUI` `Tailwind CSS` `Chart.js` `ECharts` `react-intl` `SSE 流式` `Prompt Engineering`

**后端**：`NestJS 10` `TypeScript` `TypeORM` `MySQL` `Redis` `JWT` `Swagger` `MaxMind GeoIP` `OpenAI SDK（通义千问 qwen3.5-plus）`

**工程化**：`Biome` `多环境配置` `版本化 DDL 迁移` `统一响应协议` `限流/风控`

---

## 三、可量化指标（简历数字参考）

| 维度 | 指标 |
|------|------|
| 前端代码规模 | 约 **2.3 万行** TS/TSX（约 532 个文件） |
| 前端页面模块 | 约 **250+** 页面组件 |
| 前端数据查询 Hooks | **50+** 个 React Query Hooks |
| 国际化语言包 | **50+** 种 locale |
| 自研埋点 SDK | 约 **3,000 行** 独立构建产物 |
| 后端模块 | **22** 个 NestJS 业务模块 |
| 后端 TS 文件 | 约 **167** 个 |
| 后端 REST 接口 | **100+** 个（Swagger 文档化） |
| 数据表 | **19** 张核心表 + **3** 张自研扩展表 |
| 最大单体服务 | analytics 服务约 **2,400+** 行查询聚合逻辑 |

> 提示：以上数字来自代码统计，写简历时按本人实际负责范围取用，避免笼统夸大。

---

## 四、简历项目描述（按岗位选用）

### 4.1 全栈版（综合，约 5–6 行）

> **百观埋点 · 企业级数据分析平台**（基于 Umami 二次开发） · 全栈
> - 主导平台从开源 Umami 的二次开发与重构：前端维护 **2.3 万+ 行** React 19 / TypeScript 代码（250+ 页面、50+ 数据查询 Hooks）；后端将原 Next.js API 重构为 **NestJS 单体服务**（22 模块、100+ REST 接口、19+ 数据表）。
> - 从 0 到 1 设计并实现 **AI 对话式数据分析**：自然语言 → SQL → 即席查询 → 流式洞察的端到端链路，对接通义千问（qwen3.5-plus），采用 **SSE 流式**输出打字机式交互，多轮会话与查询历史双表持久化。
> - 自研 **埋点字典治理**（埋点 Key 生命周期、参数字典、审计日志、SDK 侧 Key 校验）与 **即席只读 SQL 接口**（密钥鉴权、SQL 白名单、结果上限），支撑 AI Agent 与运维脚本安全查数。
> - 实现 CAS 单点登录、图形验证码 + 登录风控、上报域名强校验、多租户维度查询等企业级能力。

### 4.2 前端版（约 4–5 行）

> **百观埋点平台前端**（基于 Umami 二次开发） · React 19 / TypeScript / Vite
> - 维护 **2.3 万+ 行** 前端代码，涵盖 250+ 页面组件与 50+ React Query 数据查询 Hooks，覆盖流量、事件、会话、实时、漏斗、留存、用户路径等分析报表。
> - 主导 **AI 对话式数据分析** 模块（从 0 到 1，18+ 文件）：基于 Fetch ReadableStream 解析 **SSE 流式**响应实现打字机式 UI，设计 Prompt 工程与 NL→SQL→洞察流程编排；使用 Zustand 管理会话状态、React Query 管理查询历史。
> - 自研 **3k 行埋点 SDK**（事件委托采集、blur 上报、页面卸载 sendBeacon、与埋点字典联动校验），独立 Vite 构建管线产出 tracking.js。
> - 优化 Vite manualChunks 分包，落地 Chart.js + ECharts 双引擎可视化（含中国省份热力地图组件）；统一适配 NestJS `{ code, data, message }` 响应协议。

### 4.3 后端版（约 4–5 行）

> **百观埋点平台后端**（基于 Umami 二次开发） · NestJS / TypeORM / MySQL / Redis
> - 将原 Umami 的 Next.js API 重构为 **NestJS 单体服务**（167+ TS 文件、22 业务模块、100+ REST 接口），保持对 Umami 数据模型与上报协议兼容。
> - 设计 **即席只读 SQL 接口**（`X-Adhoc-Query-Key` 密钥鉴权、SELECT 白名单校验、10K 字符 / 5K 行上限），供 AI Agent 与脚本安全查数；接入 **通义千问 LLM 代理**（OpenAI 兼容 + SSE 流式 + 超时/重试/出网代理）。
> - 自研 **埋点字典**（draft/active/deprecated/archived 生命周期 + 审计 + SDK Key 校验）、**AI 查询历史双表持久化**、**AI 开发可观测批量 ingest**（200 条/批、16KB 清洗、敏感字段黑名单、ingest key 哈希存储）。
> - 实现 JWT 鉴权 + 全局限流（300 req/min）、CAS 单点登录、登录验证码与失败封禁、上报域名校验、Redis 缓存热路径、MaxMind 离线 GeoIP；核心 analytics 服务 **2,400+ 行** QueryBuilder 聚合。

---

## 五、核心亮点（bullet 素材，按需挑选）

### 5.1 AI 对话式数据分析（最大亮点）

- **端到端链路**：用户提问 → 流式生成 SQL → 即席查询执行 → 流式生成业务洞察 → 持久化查询历史。
- **流式体验**：前端用 Fetch ReadableStream 逐行解析 SSE（`data: {...}` / `[DONE]`），累积 `choices[0].delta.content` 实现打字机式 UI；后端用 OpenAI SDK 代理 DashScope，`Content-Type: text/event-stream` 输出。
- **Prompt 工程**：系统 Prompt 内置数据表 Schema 与安全约束（仅 SELECT、按 `website_id` 隔离、严格 JSON 输出），降低幻觉与越权风险。
- **防御式集成**：从「前端直连大模型」演进为「后端代理调用」，API Key 由后端持有；请求超时 60s、`maxRetries: 2`、记录耗时与 token。
- **状态分层**：Zustand 管理多轮会话消息，React Query 管理查询历史列表与失效刷新。

### 5.2 埋点字典治理（企业级埋点规范化）

- 按 `website_id` 管理埋点 Key，支持生命周期状态、中英文名称、页面/模块编码、优先级、负责人、版本。
- 提供参数字典、审计日志、字典全量同步与 SDK / CI 侧 Key 校验接口，解决「埋点混乱、口径不统一」问题。

### 5.3 即席查询（Adhoc Query）

- 独立密钥鉴权（与 JWT 隔离），面向 AI Agent / 运维脚本设计。
- 安全：去注释后首词白名单（SELECT/SHOW/DESCRIBE/EXPLAIN）、SQL 10K 字符上限、结果 5K 行上限、应用层分页。

### 5.4 AI 开发可观测（Telemetry）

- 批量 ingest（1–200 条/请求），部分失败不阻断；独立限流 120 req/min。
- 数据清洗：JSON ≤ 16KB、深度 ≤ 6，递归剔除 password/token/code 等敏感字段；ingest key 仅存 SHA-256。

### 5.5 工程化与安全

- 多环境 ConfigModule + Swagger 可开关；统一 `{ code, message, data }` 响应包装与中文异常消息。
- 版本化 `dbsql/` DDL 迁移 + `synchronize: false` 保障生产安全。
- Redis 缓存站点域名与 GeoIP、上报域名强校验、登录验证码 + 失败封禁、全局 Throttler 防刷。

---

## 六、STAR 式描述（面试/简历深挖用）

**S（背景）**：团队需要一套可治理、可自助分析的埋点平台，开源 Umami 缺少 AI 查数、埋点规范治理与企业级 SSO/多租户能力。

**T（目标）**：在 Umami 基础上二次开发，落地 AI 对话式数据分析与埋点字典治理，并将后端重构为更易维护的 NestJS 架构。

**A（行动）**：
- 设计 NL→SQL→即席查询→流式洞察的完整链路，前后端均实现 SSE 流式，提升首字响应体验。
- 设计即席只读 SQL 接口与密钥鉴权，保证 AI/脚本查数安全；编写 Prompt 约束与表结构注入。
- 自研埋点字典与 SDK 校验，统一埋点口径；实现 CAS SSO、验证码风控、域名校验等企业能力。
- 将 Next.js API 重构为 22 个 NestJS 模块，统一响应协议，落地版本化 DDL 迁移。

**R（结果）**：
- 用户可用自然语言直接查数并获得业务洞察，降低数据分析门槛。
- 埋点治理与查询安全得到结构化保障，平台具备多租户与企业集成能力。
- （可补充本人负责范围内的量化收益，如查询效率提升、埋点错误率下降等真实数据。）

---

## 七、写简历注意事项（避免夸大 / 与代码事实保持一致）

1. **AI 调用路径**：表述为「经后端代理调用通义千问（SSE 流式）」更准确，避免写「前端直连大模型」。
2. **报表能力归属**：Goals / Funnels / Retention 等报表主体继承自 Umami，简历应突出 **AI 分析、埋点字典、即席查询、AI 可观测、SSO/多租户** 等自研增量。
3. **测试覆盖率**：项目文档规划了 Vitest / Playwright，但当前未落地完整 CI，**不建议**写「已达 80% 覆盖率」，除非另有真实数据。
4. **按实际分工取用**：若仅参与前端或仅 AI 模块，请删减无关 bullet，仅保留本人实际负责部分。

---

## 八、附：相对 Umami 的自研/增强一览（区分继承与自研）

| 能力 | 来源 |
|------|------|
| 网站/事件/会话/实时分析、漏斗/目标/留存/路径报表、团队/分享/短链/像素 | 继承自 Umami（重构保留） |
| **AI 对话式数据分析（NL→SQL→洞察 + SSE 流式）** | 自研 |
| **埋点字典治理（生命周期 + 审计 + SDK 校验）** | 自研 |
| **即席只读 SQL 接口（密钥鉴权 + 安全校验）** | 自研 |
| **AI 查询历史双表持久化 + 多轮会话** | 自研 |
| **AI 开发可观测批量 ingest** | 自研 |
| **CAS 单点登录 / 验证码风控 / 上报域名校验 / 多租户维度查询** | 自研增强 |
| **中国省份热力地图可视化、品牌化登录** | 自研增强 |
| **后端 Next.js → NestJS 架构重构** | 自研重构 |
