# 无畏契约靶场练枪游戏 - 腾讯云服务器部署指南

## 项目结构

```
无畏合同-靶场练枪/
├── backend/          # FastAPI 后端
├── frontend/         # React + Vite 前端
├── deploy_server.sh  # 一键部署脚本
├── .gitignore        # Git 忽略文件
└── DEPLOYMENT.md     # 部署指南
```

## 部署方案

**一台服务器同时运行前端和后端：**
- **前端**: Nginx 托管静态文件
- **后端**: Uvicorn 运行 FastAPI
- **数据库**: SQLite（本地文件）
- **反向代理**: Nginx 把 API 请求转发到后端

---

## 步骤 1：购买腾讯云轻量应用服务器

1. 访问 https://cloud.tencent.com/product/lighthouse
2. 选择配置：
   - **地区**: 上海/广州（离你最近）
   - **镜像**: Ubuntu Server 22.04 LTS
   - **配置**: 2核2G 内存 / 40G SSD / 5M 带宽
   - **费用**: 约 50-100 元/月
3. 购买后记录服务器公网 IP

---

## 步骤 2：创建 Gitee 仓库

1. 访问 https://gitee.com/new 创建仓库
2. 仓库名称: `valorant-training-range`
3. 推送代码：
   ```bash
   git remote add gitee git@gitee.com:你的用户名/valorant-training-range.git
   git push -u gitee main
   ```

---

## 步骤 3：配置服务器安全组

1. 登录腾讯云控制台 → 轻量应用服务器 → 你的服务器
2. 点击 "防火墙"
3. 添加入站规则：
   | 协议 | 端口 | 来源 | 说明 |
   |------|------|------|------|
   | TCP | 80 | 0.0.0.0/0 | HTTP 访问 |
   | TCP | 22 | 0.0.0.0/0 | SSH 连接 |

---

## 步骤 4：一键部署

### 方式一：使用部署脚本（推荐）

1. 在本地修改 `deploy_server.sh`，替换 Gitee 仓库地址
2. 上传脚本到服务器：
   ```bash
   scp deploy_server.sh ubuntu@你的服务器IP:/home/ubuntu/
   ```
3. 登录服务器并执行：
   ```bash
   ssh ubuntu@你的服务器IP
   chmod +x deploy_server.sh
   ./deploy_server.sh
   ```

### 方式二：手动部署

#### 4.1 登录服务器

```bash
ssh ubuntu@你的服务器IP
```

#### 4.2 安装依赖

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx python3 python3-pip python3-venv nodejs npm git
```

#### 4.3 克隆项目

```bash
cd /var/www
sudo mkdir valorant-training
sudo chown ubuntu:ubuntu valorant-training
cd valorant-training
git clone https://gitee.com/你的用户名/valorant-training-range.git .
```

#### 4.4 部署后端

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

cat > .env << EOF
DATABASE_URL=sqlite:///./valorant_training.db
SECRET_KEY=$(openssl rand -hex 32)
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
EOF

python3 -c "from app.database import engine, Base; Base.metadata.create_all(bind=engine)"
```

#### 4.5 构建前端

```bash
cd ../frontend
npm install
npm run build
```

#### 4.6 配置 Nginx

```bash
sudo rm -f /etc/nginx/sites-enabled/default
sudo cat > /etc/nginx/sites-available/valorant-training << EOF
server {
    listen 80;
    server_name _;

    location / {
        root /var/www/valorant-training/frontend/dist;
        index index.html;
        try_files \$uri \$uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }

    location /auth/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }

    location /scores/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }
}
EOF

sudo ln -sf /etc/nginx/sites-available/valorant-training /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl restart nginx
```

#### 4.7 创建后端服务

```bash
sudo cat > /etc/systemd/system/valorant-backend.service << EOF
[Unit]
Description=Valorant Training Range Backend
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/var/www/valorant-training/backend
Environment="PATH=/var/www/valorant-training/backend/venv/bin"
ExecStart=/var/www/valorant-training/backend/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable valorant-backend
sudo systemctl start valorant-backend
```

---

## 步骤 5：配置前端 API 地址

由于使用 Nginx 反向代理，前端 API 请求会自动转发到后端，无需修改代码。

---

## 步骤 6：测试部署

打开浏览器访问：`http://你的服务器IP`

1. 尝试注册新用户
2. 登录并开始游戏
3. 完成游戏后检查排行榜是否更新

---

## 服务管理

### 查看状态

```bash
# 后端服务
sudo systemctl status valorant-backend

# Nginx
sudo systemctl status nginx
```

### 重启服务

```bash
# 重启后端
sudo systemctl restart valorant-backend

# 重启 Nginx
sudo systemctl restart nginx
```

### 查看日志

```bash
# 后端日志
sudo journalctl -u valorant-backend -f

# Nginx 日志
sudo tail -f /var/log/nginx/access.log
```

---

## 代码更新

```bash
# 登录服务器
ssh ubuntu@你的服务器IP

# 拉取最新代码
cd /var/www/valorant-training
git pull

# 更新后端
cd backend
source venv/bin/activate
pip install -r requirements.txt
sudo systemctl restart valorant-backend

# 更新前端
cd ../frontend
npm install
npm run build
sudo systemctl reload nginx
```

---

## 注意事项

1. **IP 访问**: 可用服务器公网 IP 直接访问，无需 ICP 备案
2. **HTTPS**: 如果需要 HTTPS，可申请免费 SSL 证书（如 Let's Encrypt）
3. **备份**: 定期备份数据库文件 `valorant_training.db`
4. **性能**: 2核2G 配置足够支撑 50-100 人同时在线
5. **安全**: 建议定期更新系统和依赖

---

## 常见问题

### Q: 网站无法访问？
A: 检查安全组是否开放 80 端口，检查 Nginx 是否运行

### Q: 前端页面能打开但无法登录？
A: 检查后端服务是否运行，查看后端日志

### Q: 游戏画面黑屏？
A: 检查浏览器控制台是否有错误，可能是资源加载失败

### Q: 排行榜不更新？
A: 检查数据库文件权限，确保后端有写入权限

---

## SSL 证书配置（可选）

使用 Let's Encrypt 免费证书：

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

配置完成后，HTTP 请求会自动重定向到 HTTPS。