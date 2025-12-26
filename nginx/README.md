# Nginx 配置说明

本目录包含 Umami 的 Nginx 配置示例文件。

## 配置文件说明

### 1. `nginx.conf` - 完整配置（推荐生产环境）
- HTTPS/SSL 支持
- 安全头部设置
- 静态文件缓存优化
- 负载均衡支持
- 完整的 CORS 配置

### 2. `nginx-simple.conf` - 简单配置（适合内网/开发）
- HTTP 配置
- 基本的反向代理
- CORS 支持
- 适合快速部署

## 部署步骤

### 方式 1: 使用完整配置（生产环境）

1. **安装 SSL 证书**（如果使用 HTTPS）
   ```bash
   # 使用 Let's Encrypt
   sudo certbot certonly --standalone -d umami.example.com
   
   # 或手动放置证书
   sudo mkdir -p /etc/nginx/ssl
   sudo cp your-cert.crt /etc/nginx/ssl/umami.crt
   sudo cp your-cert.key /etc/nginx/ssl/umami.key
   ```

2. **复制配置文件**
   ```bash
   sudo cp nginx/nginx.conf /etc/nginx/sites-available/umami
   ```

3. **修改配置中的域名**
   ```bash
   sudo nano /etc/nginx/sites-available/umami
   # 将 umami.example.com 替换为你的实际域名
   ```

4. **启用配置**
   ```bash
   sudo ln -s /etc/nginx/sites-available/umami /etc/nginx/sites-enabled/
   ```

5. **测试配置**
   ```bash
   sudo nginx -t
   ```

6. **重载 Nginx**
   ```bash
   sudo systemctl reload nginx
   ```

### 方式 2: 使用简单配置（内网/开发）

1. **复制配置文件**
   ```bash
   sudo cp nginx/nginx-simple.conf /etc/nginx/sites-available/umami
   ```

2. **修改 server_name**
   ```bash
   sudo nano /etc/nginx/sites-available/umami
   # 将 umami.example.com 替换为你的域名或 IP
   ```

3. **启用并重载**
   ```bash
   sudo ln -s /etc/nginx/sites-available/umami /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

## 配置说明

### 端口配置
- **Nginx**: 监听 80 (HTTP) 和 443 (HTTPS)
- **Next.js**: 运行在 3000 端口（容器内）

### 关键路径
- `/api/*` - API 请求，不缓存
- `/script.js` - 追踪脚本，缓存 1 天
- `/_next/static/*` - Next.js 静态资源（可选静态文件服务）

### CORS 配置
Umami 需要 CORS 支持，因为追踪脚本可能从其他域名加载。配置中已包含：
- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods`
- `Access-Control-Allow-Headers`

### 静态文件优化（可选）

如果你想用 Nginx 直接提供静态文件以提高性能：

1. **修改 Next.js 构建输出路径**（在 Dockerfile 中）
   ```dockerfile
   # 将静态文件复制到共享卷
   COPY --from=builder /app/.next/static /var/www/umami/static
   COPY --from=builder /app/public /var/www/umami/public
   ```

2. **在 Nginx 配置中启用静态文件服务**
   ```nginx
   location /_next/static/ {
       alias /var/www/umami/static/;
       expires 365d;
       add_header Cache-Control "public, immutable";
   }
   
   location /images/ {
       alias /var/www/umami/public/images/;
       expires 30d;
   }
   ```

## Docker Compose 集成

项目已包含 `docker-compose.nginx.yml` 文件，可以直接使用：

### 快速启动（带 Nginx）

```bash
# 使用 Docker Compose 启动（包含 Nginx）
docker-compose -f docker-compose.yml -f docker-compose.nginx.yml up -d

# 查看日志
docker-compose -f docker-compose.yml -f docker-compose.nginx.yml logs -f

# 停止服务
docker-compose -f docker-compose.yml -f docker-compose.nginx.yml down
```

### 手动配置 Docker Compose

如果你想手动配置：

```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx-docker.conf:/etc/nginx/conf.d/default.conf:ro
      # 如果使用 HTTPS，取消下面的注释并放置证书
      # - ./nginx/ssl:/etc/nginx/ssl:ro
    depends_on:
      umami:
        condition: service_healthy
    restart: always
    networks:
      - umami-network

  umami:
    # ... 你的 umami 配置
    networks:
      - umami-network
    # 注意：不需要直接暴露 3000 端口，只通过 Nginx 访问

networks:
  umami-network:
    driver: bridge
```

### Docker 环境说明

- **服务名**: Docker Compose 中使用 `umami` 作为服务名
- **网络**: 所有服务应在同一 Docker 网络中
- **端口**: Nginx 监听 80/443，umami 内部监听 3000

## 故障排查

### 检查 Nginx 状态
```bash
sudo systemctl status nginx
sudo tail -f /var/log/nginx/umami_error.log
```

### 检查端口占用
```bash
sudo netstat -tlnp | grep :80
sudo netstat -tlnp | grep :3000
```

### 测试代理连接
```bash
curl -I http://localhost/api/heartbeat
curl -I https://umami.example.com/api/heartbeat
```

## 性能优化建议

1. **启用 Gzip 压缩**（在 http 块中添加）
   ```nginx
   gzip on;
   gzip_vary on;
   gzip_min_length 1024;
   gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss;
   ```

2. **调整 worker 进程数**（在 nginx.conf 主配置中）
   ```nginx
   worker_processes auto;
   worker_connections 1024;
   ```

3. **启用 HTTP/2**（已在配置中启用 `http2`）

4. **使用缓存**（对于静态资源）

## 安全建议

1. **使用 HTTPS**（生产环境必须）
2. **定期更新 SSL 证书**
3. **限制请求大小**（已配置 `client_max_body_size`）
4. **隐藏 Nginx 版本**（在 nginx.conf 主配置中添加 `server_tokens off;`）
5. **配置防火墙**（只开放必要端口）

