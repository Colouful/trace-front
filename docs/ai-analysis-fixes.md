# AI数据分析功能 - 问题修复记录

## 修复时间
2026-03-13 19:45

## 修复的问题

### 1. API认证问题 ✅

**问题描述：**
前端调用AI查询历史API时返回"未经授权的请求"错误。

**原因分析：**
前端使用原生`fetch`调用API，没有自动添加Authorization header。

**解决方案：**
将`src/lib/query-history.ts`中的所有API调用从原生`fetch`改为项目的HTTP工具函数：
- `httpGet` - GET请求
- `httpPost` - POST请求
- `httpDelete` - DELETE请求
- `httpPatch` - PATCH请求（新增）

**修改文件：**
1. `/src/lib/query-history.ts` - 使用httpGet/httpPost/httpDelete/httpPatch
2. `/src/lib/fetch.ts` - 新增httpPatch函数

**修改前：**
```typescript
const response = await fetch(API_BASE_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ history, detail }),
});
```

**修改后：**
```typescript
const response = await httpPost(API_BASE_URL, { history, detail });
return response.data;
```

**验证方法：**
```bash
# 现在API调用会自动携带Authorization header
curl 'http://localhost:3009/api/ai-query-history?websiteId=xxx&userId=xxx' \
  -H 'authorization: Bearer YOUR_TOKEN'
```

### 2. 页面高度优化 ✅

**问题描述：**
AI数据分析页面高度太高，占满整个视口。

**解决方案：**
将Layout高度从`calc(100vh - 64px)`改为`75vh`。

**修改文件：**
`/src/app/(main)/websites/[websiteId]/ai-analysis/AIAnalysisPage.tsx`

**修改前：**
```typescript
<Layout style={{ height: 'calc(100vh - 64px)' }}>
```

**修改后：**
```typescript
<Layout style={{ height: '75vh' }}>
```

**效果：**
- 页面高度更合理，不会占满整个屏幕
- 用户可以看到页面底部的其他内容
- 更好的视觉体验

## 测试验证

### 1. 测试API认证

访问页面后，打开浏览器开发者工具：

1. 打开Network标签
2. 刷新页面
3. 查找`ai-query-history`请求
4. 检查Request Headers中是否包含`authorization: Bearer xxx`
5. 检查Response是否返回正常数据（不再是401错误）

### 2. 测试页面高度

1. 访问 http://localhost:3010/websites/{websiteId}/ai-analysis
2. 观察页面高度是否为视口的75%
3. 检查是否可以看到页面底部

## 相关文件清单

### 修改的文件（3个）
1. ✅ `/src/lib/query-history.ts` - API调用方式修改
2. ✅ `/src/lib/fetch.ts` - 新增httpPatch函数
3. ✅ `/src/app/(main)/websites/[websiteId]/ai-analysis/AIAnalysisPage.tsx` - 高度优化

### 未修改的文件
- 后端Controller保持不变（默认需要认证）
- 其他组件保持不变

## 技术细节

### HTTP工具函数的优势

项目的HTTP工具函数（httpGet/httpPost等）会自动：
1. 添加Authorization header（从localStorage获取token）
2. 添加Cache-Control header（禁用缓存）
3. 统一错误处理
4. 自动JSON序列化/反序列化

### 为什么添加httpPatch

项目原本只有：
- httpGet
- httpPost
- httpPut
- httpDelete

但AI查询历史API的"更新标题"接口使用PATCH方法（RESTful最佳实践），所以需要添加httpPatch函数。

## 下一步

现在可以正常测试AI数据分析功能了：

1. 访问 http://localhost:3010/websites/{websiteId}/ai-analysis
2. 输入问题进行查询
3. 查看历史记录是否正常保存和加载
4. 测试删除和更新标题功能

所有功能应该都能正常工作！🎉
