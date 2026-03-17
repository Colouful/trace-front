# 环境变量配置说明

## 处理方式（在前端项目里做）

前端需要配置即席查询密钥，否则会报错：`VITE_ADHOC_QUERY_SECRET environment variable is not set`。

### 步骤

1. **打开前端项目**  
   进入运行 `npm run dev` / Vite 的目录（例如 `trace-pilot-front`、`web-watch` 等）。

2. **新建或编辑 .env 或 .env.local**  
   在**前端项目根目录**新建或编辑 `.env` 或 `.env.local`，增加：

   ```bash
   VITE_ADHOC_QUERY_SECRET=这里填和后端一致的密钥
   ```

3. **密钥要与后端一致**  
   后端使用变量名 `ADHOC_QUERY_SECRET`，前端使用 `VITE_ADHOC_QUERY_SECRET`，**取值必须与当前对接的后端环境一致**：

   - **前端连本地后端**：用当前后端项目 `.env` 里的 `ADHOC_QUERY_SECRET`。  
     例如后端为 `trace-pilot-serve` 时，来自 `trace-pilot-serve/.env` 的示例：
     ```bash
     ADHOC_QUERY_SECRET=e1dfb7568f1da3dda12b2b7c9542dfbedc5d64f5fd88615796e99815ff9b50a1
     ```
     则前端可写：
     ```bash
     VITE_ADHOC_QUERY_SECRET=e1dfb7568f1da3dda12b2b7c9542dfbedc5d64f5fd88615796e99815ff9b50a1
     ```

   - **预发 / 生产**：使用对应后端环境的 `.env.pre`、`.env.prod` 中的 `ADHOC_QUERY_SECRET`，并在前端同环境构建时使用相同值（见下方多环境说明）。

修改后需**重启** `npm run dev` 或重新构建，环境变量才会生效。

## 多环境密钥（与后端对齐）

若后端按环境使用不同密钥（如 `.env`、`.env.pre`、`.env.prod`），前端可按构建 mode 使用对应 env 文件中的 `VITE_ADHOC_QUERY_SECRET`：

| 环境   | 前端 env 文件   | 说明 |
|--------|------------------|------|
| 本地开发 | `.env.local` 或 `.env` | 与后端 `.env` 的 `ADHOC_QUERY_SECRET` 一致 |
| 预发   | `.env.pre`       | 与后端 `.env.pre` 的 `ADHOC_QUERY_SECRET` 一致 |
| 生产   | `.env.prod` 或 `.env.production` | 与后端 `.env.prod` 的 `ADHOC_QUERY_SECRET` 一致 |

构建时通过 `vite build --mode pre` 或 `vite build --mode prod` 等加载对应文件（具体以项目脚本为准）。
