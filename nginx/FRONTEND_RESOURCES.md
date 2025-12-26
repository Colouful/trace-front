# 前端资源转发说明

## 当前配置（默认）

**所有前端资源都转发到 Next.js 服务器** (`umami_backend:3000`)

### 前端资源路径

根据 Next.js `standalone` 模式，前端资源包括：

| 路径 | 说明 | 当前转发目标 |
|------|------|------------|
| `/_next/static/*` | Next.js 构建的 JS、CSS 文件 | → `umami_backend:3000` |
| `/images/*` | 公共图片资源 | → `umami_backend:3000` |
| `/script.js` | 追踪脚本 | → `umami_backend:3000` |
| `/favicon.ico` | 网站图标 | → `umami_backend:3000` |
| `/public/*` | 其他公共文件 | → `umami_backend:3000` |

### 当前 Nginx 配置逻辑

```nginx
# 所有请求（包括前端资源）都转发到 Next.js
location / {
    proxy_pass http://umami_backend;  # 转发到 127.0.0.1:3000 或 umami:3000
}
```

**优点**：
- ✅ 配置简单，无需额外配置
- ✅ Next.js 自动处理所有路由和静态文件
- ✅ 支持动态路由和 SSR

**缺点**：
- ❌ 静态文件请求也会经过 Node.js，增加服务器负载
- ❌ 无法利用 Nginx 的高性能静态文件服务

---

## 方案 1：继续转发到 Next.js（当前配置）

**适用场景**：小到中型应用，简单部署

**配置**：使用 `nginx-simple.conf` 或 `nginx-docker.conf`

**请求流程**：
```
浏览器 → Nginx (80/443) → Next.js (3000) → 返回静态文件
```

---

## 方案 2：Nginx 直接提供静态文件（推荐生产环境）

**适用场景**：生产环境，高并发，需要最佳性能

**优点**：
- ✅ Nginx 直接提供静态文件，性能最佳
- ✅ 减少 Node.js 服务器负载
- ✅ 可以设置长期缓存
- ✅ 支持 Gzip 压缩

**配置步骤**：

### 2.1 修改 Dockerfile（可选，如果需要共享卷）

如果你想用 Nginx 直接提供静态文件，需要将静态文件挂载到共享卷：

```dockerfile
# 在 Dockerfile 的 runner 阶段添加
VOLUME ["/app/.next/static", "/app/public"]
```

### 2.2 修改 Nginx 配置

取消注释并修改静态文件配置：

```nginx
# Next.js 静态资源（JS、CSS）
location /_next/static/ {
    # Docker 环境：使用共享卷
    alias /var/www/umami/.next/static/;
    
    # 或宿主机环境：直接指向构建目录
    # alias /path/to/umami/.next/static/;
    
    expires 365d;
    add_header Cache-Control "public, immutable";
    access_log off;
    
    # Gzip 压缩
    gzip_static on;
}

# 公共图片资源
location /images/ {
    alias /var/www/umami/public/images/;
    expires 30d;
    add_header Cache-Control "public";
}

# Favicon 等公共文件
location ~ ^/(favicon\.ico|robots\.txt|site\.webmanifest|.*\.png|.*\.svg)$ {
    alias /var/www/umami/public$request_uri;
    expires 7d;
    add_header Cache-Control "public";
}
```

### 2.3 Docker Compose 配置（如果使用共享卷）

```yaml
services:
  umami:
    volumes:
      - umami-static:/app/.next/static
      - umami-public:/app/public
  
  nginx:
    volumes:
      - umami-static:/var/www/umami/.next/static:ro
      - umami-public:/var/www/umami/public:ro

volumes:
  umami-static:
  umami-public:
```

**请求流程**：
```
浏览器 → Nginx (80/443) → 直接返回静态文件（不经过 Node.js）
                      ↓
                  动态请求 → Next.js (3000)
```

---

## 方案对比

| 特性 | 方案1：转发到 Next.js | 方案2：Nginx 直接提供 |
|------|---------------------|---------------------|
| **配置复杂度** | ⭐ 简单 | ⭐⭐ 中等 |
| **性能** | ⭐⭐ 良好 | ⭐⭐⭐ 最佳 |
| **服务器负载** | ⭐⭐ 中等 | ⭐⭐⭐ 低 |
| **缓存控制** | ⭐⭐ Next.js 控制 | ⭐⭐⭐ Nginx 完全控制 |
| **适用场景** | 小到中型应用 | 生产环境、高并发 |

---

## 推荐配置

### 开发/测试环境
使用 **方案1**（转发到 Next.js），配置简单。

### 生产环境
使用 **方案2**（Nginx 直接提供静态文件），性能最佳。

---

## 实际文件位置（Docker 容器内）

根据 `Dockerfile`，文件位置为：

```
容器内路径：
/app/
├── .next/
│   ├── standalone/     # 服务器代码
│   └── static/         # 静态资源（JS、CSS）
│       ├── chunks/     # 代码块
│       └── css/        # CSS 文件
└── public/             # 公共文件
    ├── script.js
    ├── images/
    └── favicon.ico
```

如果使用方案2，需要将这些目录挂载到 Nginx 可访问的位置。

