# AI数据分析功能 - 快速启动指南

## ✅ 当前状态

- ✅ 后端服务：运行中（端口 80）
- ✅ 前端服务：运行中（端口 3010）
- ✅ 数据库表：已创建
- ✅ 依赖安装：已完成
- ✅ 代码实现：100%完成

## 🚀 立即开始测试

### 1. 访问AI分析页面

打开浏览器访问：
```
http://localhost:3010/websites/{你的websiteId}/ai-analysis
```

**如何获取websiteId：**
1. 访问 http://localhost:3010/websites
2. 选择任意一个网站
3. URL中的ID就是websiteId

### 2. 测试AI查询

在输入框中输入以下问题进行测试：

#### 测试用例1：基础PV查询
```
最近7天的PV是多少？
```

#### 测试用例2：UV查询
```
今天有多少UV？
```

#### 测试用例3：事件查询
```
查询最近一周的点击事件
```

#### 测试用例4：按天分组
```
最近7天每天的PV趋势
```

### 3. 功能验证清单

- [ ] 页面正常加载
- [ ] 左侧历史记录侧边栏显示
- [ ] 输入问题后AI生成SQL
- [ ] SQL语法高亮正确
- [ ] 点击执行后显示查询结果
- [ ] 数据表格正确展示
- [ ] AI洞察分析显示
- [ ] 历史记录自动保存
- [ ] 点击历史记录可以加载
- [ ] 删除历史记录功能正常

## 🔧 如果遇到问题

### 问题1：页面404
**解决方案：**
```bash
# 确保前端服务运行在3010端口
lsof -i :3010
```

### 问题2：AI不生成SQL
**可能原因：**
- API密钥错误
- 网络问题

**检查方法：**
1. 打开浏览器开发者工具（F12）
2. 查看Network标签
3. 找到DashScope API请求
4. 查看错误信息

### 问题3：查询执行失败
**可能原因：**
- 后端服务未启动
- 即席查询密钥错误

**检查方法：**
```bash
# 检查后端服务
lsof -i :80

# 检查环境变量
cat .env.local | grep VITE_ADHOC_QUERY_SECRET
```

### 问题4：历史记录不显示
**可能原因：**
- 未登录
- 数据库连接问题

**检查方法：**
```bash
# 检查数据库表
mysql -u root -p
USE your_database;
SELECT * FROM ai_query_history LIMIT 5;
```

## 📊 测试数据库

### 查看保存的历史记录
```sql
-- 查看主表
SELECT * FROM ai_query_history
ORDER BY created_at DESC
LIMIT 10;

-- 查看详情表
SELECT * FROM ai_query_history_detail
ORDER BY created_at DESC
LIMIT 10;
```

### 清空测试数据
```sql
-- 清空历史记录（谨慎操作）
DELETE FROM ai_query_history_detail;
DELETE FROM ai_query_history;
```

## 🎯 核心功能演示流程

### 完整测试流程（5分钟）

1. **打开页面**
   - 访问 http://localhost:3010/websites/{websiteId}/ai-analysis

2. **第一次查询**
   - 输入："最近7天的PV是多少？"
   - 观察AI生成SQL
   - 点击执行
   - 查看结果和洞察

3. **多轮对话**
   - 输入："按天分组显示"
   - 观察AI理解上下文
   - 查看新的SQL和结果

4. **查看历史**
   - 左侧历史列表应该显示2条记录
   - 点击第一条记录
   - 验证能正确加载

5. **删除历史**
   - 点击历史记录的删除按钮
   - 确认删除
   - 验证记录消失

## 📝 API测试

### 使用测试脚本
```bash
chmod +x test-ai-api.sh
./test-ai-api.sh
```

### 手动测试API

#### 1. 保存查询历史
```bash
curl -X POST http://localhost:80/api/ai-query-history \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "history": {
      "websiteId": "test-website",
      "userId": "test-user",
      "question": "测试问题",
      "sqlPreview": "SELECT * FROM test",
      "resultCount": 10,
      "executionTime": 100
    },
    "detail": {
      "queryType": "ai_generated",
      "sqlStatement": "SELECT * FROM test",
      "sqlExplanation": "测试SQL",
      "status": "success",
      "executionTime": 100
    }
  }'
```

#### 2. 获取历史列表
```bash
curl "http://localhost:80/api/ai-query-history?websiteId=test&userId=test&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🎨 UI预览

### 页面布局
```
┌─────────────────────────────────────────────────────┐
│  AI数据分析                          [清空对话]      │
├──────────┬──────────────────────────────────────────┤
│          │                                          │
│  历史    │         聊天消息区域                      │
│  记录    │                                          │
│  列表    │  - 用户问题                              │
│          │  - AI回复（SQL + 结果 + 洞察）           │
│  [记录1] │                                          │
│  [记录2] │                                          │
│  [记录3] │                                          │
│          │                                          │
├──────────┴──────────────────────────────────────────┤
│  [输入框: 输入您的问题...]              [发送]      │
└─────────────────────────────────────────────────────┘
```

## 📚 相关文档

- [实现总结](./ai-analysis-implementation-summary.md)
- [技术设计](./ai-analysis-technical-design.md)
- [测试文档](./ai-analysis-testing.md)
- [开发里程碑](./ai-analysis-roadmap.md)

## 🎉 开始测试吧！

现在一切就绪，打开浏览器开始体验AI数据分析功能：

**http://localhost:3010/websites/{websiteId}/ai-analysis**

祝测试顺利！🚀
