#!/bin/bash

# AI查询历史API测试脚本

BASE_URL="http://localhost:80/api"

echo "=== AI查询历史API测试 ==="
echo ""

# 测试数据
WEBSITE_ID="test-website-$(date +%s)"
USER_ID="test-user-$(date +%s)"

echo "1. 测试保存查询历史..."
SAVE_RESPONSE=$(curl -s -X POST "${BASE_URL}/ai-query-history" \
  -H "Content-Type: application/json" \
  -d "{
    \"history\": {
      \"websiteId\": \"${WEBSITE_ID}\",
      \"userId\": \"${USER_ID}\",
      \"question\": \"最近7天的PV是多少？\",
      \"sqlPreview\": \"SELECT COUNT(*) FROM website_event...\",
      \"resultCount\": 1,
      \"executionTime\": 150
    },
    \"detail\": {
      \"queryType\": \"ai_generated\",
      \"sqlStatement\": \"SELECT COUNT(*) FROM website_event WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)\",
      \"sqlExplanation\": \"查询最近7天的PV总数\",
      \"status\": \"success\",
      \"executionTime\": 150
    }
  }")

echo "保存结果: $SAVE_RESPONSE"
HISTORY_ID=$(echo $SAVE_RESPONSE | grep -o '"historyId":"[^"]*"' | cut -d'"' -f4)
echo "History ID: $HISTORY_ID"
echo ""

if [ -z "$HISTORY_ID" ]; then
  echo "❌ 保存失败，无法获取historyId"
  exit 1
fi

echo "2. 测试获取查询历史列表..."
LIST_RESPONSE=$(curl -s "${BASE_URL}/ai-query-history?websiteId=${WEBSITE_ID}&userId=${USER_ID}&limit=10")
echo "列表结果: $LIST_RESPONSE"
echo ""

echo "3. 测试获取查询历史详情..."
DETAIL_RESPONSE=$(curl -s "${BASE_URL}/ai-query-history/${HISTORY_ID}/detail")
echo "详情结果: $DETAIL_RESPONSE"
echo ""

echo "4. 测试更新查询标题..."
UPDATE_RESPONSE=$(curl -s -X PATCH "${BASE_URL}/ai-query-history/${HISTORY_ID}" \
  -H "Content-Type: application/json" \
  -d '{"title": "PV趋势分析"}')
echo "更新结果: $UPDATE_RESPONSE"
echo ""

echo "5. 测试删除查询历史..."
DELETE_RESPONSE=$(curl -s -X DELETE "${BASE_URL}/ai-query-history/${HISTORY_ID}")
echo "删除结果: $DELETE_RESPONSE"
echo ""

echo "=== 测试完成 ==="
