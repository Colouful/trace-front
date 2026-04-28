import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function readProjectFile(relativePath) {
  try {
    return await readFile(path.join(rootDir, relativePath), "utf8");
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(
      `读取项目文件失败：rootDir=${rootDir}, relativePath=${relativePath}, reason=${reason}`
    );
  }
}

function assertMatches(content, pattern, filePath, message) {
  if (!pattern.test(content)) {
    throw new Error(`${filePath} 缺少：${message}`);
  }
}

const appPath = "src/App.tsx";
const ssoPagePath = "src/app/sso/SSOPage.tsx";

const [appContent, ssoPageContent] = await Promise.all([
  readProjectFile(appPath),
  readProjectFile(ssoPagePath),
]);

assertMatches(
  appContent,
  /import\s*\{[^}]*\bSSOPage\b[^}]*\}\s*from\s*["']@\/app\/sso\/SSOPage["']\s*;?/,
  appPath,
  "导入 SSOPage 并接入 /sso 相关实现"
);

assertMatches(
  appContent,
  /<Route\b[\s\S]*?\bpath\s*=\s*["']\/sso["'][\s\S]*?\belement\s*=\s*\{\s*<SSOPage\s*\/>\s*\}[\s\S]*?\/>/,
  appPath,
  "注册 /sso 路由并渲染 SSOPage"
);

assertMatches(
  ssoPageContent,
  /searchParams\s*\.\s*get\s*\(\s*["']ticket["']\s*\)/,
  ssoPagePath,
  "读取 CAS ticket(票据)"
);

assertMatches(
  ssoPageContent,
  /\bget\s*\(\s*["']\/auth\/ticket-login["']\s*,\s*\{[\s\S]*?\bticket\b[\s\S]*?\}\s*\)/,
  ssoPagePath,
  "调用 ticket-login(票据登录) 接口"
);

assertMatches(
  ssoPageContent,
  /setClientAuthToken\s*\(\s*token\s*\)/,
  ssoPagePath,
  "写入客户端认证 token(令牌)"
);

console.log("SSO 免密登录静态检查通过。");
