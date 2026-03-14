/**
 * AI服务封装
 * 通过后端代理调用百炼 OpenAI 兼容接口（compatible-mode），模型 qwen3.5-plus。
 */

import type { AIQueryResponse, ChatMessage } from '@/types/ai';

/** 后端千问代理接口（由 vite proxy 或同源转发到 trace-pilot-serve） */
const AI_TEXT_GENERATION_URL = '/api/ai/text-generation';

/**
 * 流式请求：POST body 含 stream: true，解析 SSE，累积 content。
 * 每收到 delta 可调用 onChunk(accumulated)；返回完整 content。
 * 后端流式时直接写 SSE，无外层 { data, code, message }。
 */
async function fetchStreamCompletion(
  url: string,
  requestBody: Record<string, unknown>,
  onChunk?: (content: string) => void
): Promise<string> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const raw = await response.text();
    let message = `AI服务调用失败: ${response.status}`;
    try {
      const errData = JSON.parse(raw);
      message = errData?.message ?? errData?.error?.message ?? message;
    } catch {
      if (raw) message = raw;
    }
    throw new Error(message);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('响应体不可读');

  const decoder = new TextDecoder();
  let buffer = '';
  let content = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data: ')) continue;
      const payload = trimmed.slice(6);
      if (payload === '[DONE]') continue;

      try {
        const data = JSON.parse(payload);
        if (data?.error?.message) {
          throw new Error(data.error.message);
        }
        const delta = data?.choices?.[0]?.delta?.content;
        const msgContent = data?.choices?.[0]?.message?.content;
        const part = typeof delta === 'string' ? delta : typeof msgContent === 'string' ? msgContent : '';
        if (part) {
          content += part;
          onChunk?.(content);
        }
      } catch (e) {
        if (e instanceof SyntaxError) continue;
        throw e;
      }
    }
  }

  if (buffer.trim().startsWith('data: ')) {
    const payload = buffer.trim().slice(6);
    if (payload !== '[DONE]') {
      try {
        const data = JSON.parse(payload);
        const part = data?.choices?.[0]?.delta?.content ?? data?.choices?.[0]?.message?.content;
        if (typeof part === 'string') {
          content += part;
          onChunk?.(content);
        }
      } catch {
        // ignore trailing parse
      }
    }
  }

  return content;
}

/**
 * 生成SQL查询的系统提示词
 */
const SYSTEM_PROMPT = `你是专业的数据分析师，擅长将自然语言问题转换为MySQL查询语句。

数据库表结构（字段名以实际表为准，勿使用不存在的列）：
- website_event: 事件表（PV、页面浏览、用户行为事件）
  - 字段：event_id, website_id, session_id, visit_id, url_path, url_query, utm_source, utm_medium, utm_campaign, created_at等
- session: 会话表（UV、访客信息、会话数据）
  - 字段：session_id, website_id, distinct_id（访客标识，无 user_id/ip）, country, region, city, browser, os, device, screen, language, created_at
- website: 项目表（网站配置信息）
  - 字段：website_id, name, domain, created_at等
- error_list: 错误表（JS错误、API错误）
  - 字段：error_id, website_id, session_id, error_type, error_message, stack_trace, created_at等
- event_dictionary: 埋点字典（埋点事件定义）
  - 字段：id, website_id, event_key, event_name, event_type, priority, status, created_at等

重要规则：
1. 只生成SELECT查询，不要生成任何写操作（INSERT/UPDATE/DELETE）
2. 查询必须包含website_id条件，确保数据隔离
3. 时间范围查询使用created_at字段
4. 仅使用上述表与字段；session 表无 user_id、ip 列，访客标识用 distinct_id
5. 返回结果必须是严格的JSON格式

返回JSON格式（必须严格遵守）：
{
  "sql": "SELECT ...",
  "explanation": "SQL说明",
  "insights": "预期结果描述和数据洞察"
}`;

/** 从累积的 JSON 字符串中解析或抽取 sql 字段（用于流式展示） */
function extractSqlFromPartial(content: string): string | null {
  if (!content.trim()) return null;
  try {
    const parsed = JSON.parse(content);
    if (typeof parsed?.sql === 'string') return parsed.sql;
    return null;
  } catch {
    // 部分 JSON：尝试正则抽取 "sql":"... 的值（含未闭合或转义）
    const m = content.match(/"sql"\s*:\s*"((?:[^"\\]|\\.)*)/);
    return m ? m[1].replace(/\\"/g, '"') : null;
  }
}

export interface GenerateSQLOptions {
  /** 流式返回时每解析到 sql 片段即回调，用于 UI 逐段展示 */
  onSqlChunk?: (sql: string) => void;
}

/**
 * 调用后端千问代理生成SQL（OpenAI 兼容格式，模型 qwen3.5-plus）
 */
export async function generateSQL(
  question: string,
  websiteId: string,
  previousMessages?: ChatMessage[],
  options?: GenerateSQLOptions
): Promise<AIQueryResponse> {
  const messages: Array<{ role: string; content: string }> = [
    { role: 'system', content: SYSTEM_PROMPT },
  ];

  if (previousMessages && previousMessages.length > 0) {
    const recentMessages = previousMessages.slice(-6);
    recentMessages.forEach((msg) => {
      messages.push({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content,
      });
    });
  }

  messages.push({
    role: 'user',
    content: `当前项目ID（website_id）: ${websiteId}\n\n用户问题: ${question}`,
  });

  const requestBody = {
    model: 'qwen3.5-plus',
    messages,
    temperature: 0.7,
    top_p: 0.8,
    stream: true,
  };

  const onChunk = options?.onSqlChunk
    ? (content: string) => {
        const sql = extractSqlFromPartial(content);
        if (sql) options.onSqlChunk!(sql);
      }
    : undefined;

  try {
    const aiResponse = await fetchStreamCompletion(
      AI_TEXT_GENERATION_URL,
      requestBody,
      onChunk
    );

    if (!aiResponse.trim()) {
      throw new Error('AI服务返回格式错误');
    }

    // 解析AI返回的JSON
    try {
      const parsed = JSON.parse(aiResponse);

      // 验证必需字段
      if (!parsed.sql || !parsed.explanation) {
        throw new Error('AI返回的JSON缺少必需字段');
      }

      return {
        sql: parsed.sql.trim(),
        explanation: parsed.explanation,
        insights: parsed.insights || '',
      };
    } catch (parseError) {
      // 如果AI返回的不是标准JSON，尝试从文本中提取SQL
      console.error('JSON解析失败，尝试从文本提取:', parseError);

      // 尝试提取SQL语句（查找SELECT...之间的内容）
      const sqlMatch = aiResponse.match(/SELECT[\s\S]*?(?:;|$)/i);
      if (sqlMatch) {
        return {
          sql: sqlMatch[0].replace(/;$/, '').trim(),
          explanation: 'AI生成的SQL查询',
          insights: aiResponse,
        };
      }

      throw new Error('无法从AI响应中提取有效的SQL语句');
    }
  } catch (error) {
    console.error('AI服务调用错误:', error);
    throw error;
  }
}

export interface GenerateInsightsOptions {
  /** 每收到一段内容时回调（传入当前累积的全文），用于流式更新 UI */
  onChunk?: (content: string) => void;
}

/**
 * 生成数据洞察分析（通过后端千问代理，qwen3.5-plus，流式）
 */
export async function generateInsights(
  question: string,
  sql: string,
  queryResult: any[] | { data?: any[] },
  options?: GenerateInsightsOptions
): Promise<string> {
  const rows = Array.isArray(queryResult) ? queryResult : (queryResult?.data ?? []);
  const prompt = `用户问题: ${question}

执行的SQL: ${sql}

查询结果（前10条）:
${JSON.stringify(rows.slice(0, 10), null, 2)}

总条数: ${rows.length}

请基于以上信息，生成简洁的数据洞察分析（3-5句话），包括：
1. 数据的主要发现
2. 数据趋势或异常
3. 可能的业务建议`;

  const requestBody = {
    model: 'qwen3.5-plus',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.8,
    stream: true,
  };

  try {
    const content = await fetchStreamCompletion(
      AI_TEXT_GENERATION_URL,
      requestBody,
      options?.onChunk
    );
    return content.trim() || '暂无数据洞察';
  } catch (error) {
    console.error('生成洞察错误:', error);
    return '暂无数据洞察';
  }
}
