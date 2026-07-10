# 无畏契约靶场练枪游戏 - 部署指南

## 项目结构

```
无畏合同-靶场练枪/
├── backend/          # FastAPI 后端
├── frontend/         # React + Vite 前端
└── start.bat         # 本地启动脚本
```

## 部署方案

### 方案一：前端部署到 Vercel/Netlify，后端部署到 Render

#### 1. 部署前端到 Vercel

**步骤：**

1. 访问 https://vercel.com 并登录
2. 点击 "Add New" → "Project"
3. 选择你的 GitHub/GitLab 仓库
4. 配置项目：
   - Framework Preset: React
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. 设置环境变量：
   - `VITE_API_URL`: 你的后端 API 地址（如 `https://your-api.onrender.com`）
6. 点击 "Deploy"

#### 2. 部署后端到 Render

**步骤：**

1. 访问 https://render.com 并登录
2. 点击 "New" → "Web Service"
3. 选择你的 GitHub/GitLab 仓库
4. 配置项目：
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - Environment: Python 3.11
5. 设置环境变量：
   - `SECRET_KEY`: 生成一个随机密钥（如 `openssl rand -hex 32`）
   - `ALGORITHM`: `HS256`
   - `ACCESS_TOKEN_EXPIRE_MINUTES`: `30`
6. 点击 "Create Web Service"

#### 3. 配置 CORS

确保后端的 CORS 设置允许前端域名访问。当前配置已允许所有来源：

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 方案二：使用 Replit 部署

**步骤：**

1. 访问 https://replit.com 并登录
2. 点击 "Create Repl" → "Import from GitHub"
3. 输入你的仓库地址
4. 创建两个 Repl：
   - 一个用于前端（React + Vite）
   - 一个用于后端（Python + FastAPI）

#### 前端 Repl 配置：

- Language: Node.js
- Run Command: `npm run dev`
- 环境变量：`VITE_API_URL`

#### 后端 Repl 配置：

- Language: Python
- Run Command: `uvicorn main:app --host 0.0.0.0 --port 8000`
- 环境变量：`SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES`

### 方案三：使用 ngrok 临时暴露（测试用）

**步骤：**

1. 安装 ngrok: https://ngrok.com/download
2. 启动本地服务器：
   ```bash
   # 前端
   cd frontend && npm run dev
   
   # 后端（新终端）
   cd backend && python main.py
   ```
3. 运行 ngrok:
   ```bash
   ngrok http 5173
   ```
4. 你会得到一个公共 URL，如 `https://abc123.ngrok.io`

## 环境变量说明

### 前端环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `VITE_API_URL` | 后端 API 地址 | `http://localhost:8000` |

### 后端环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `SECRET_KEY` | JWT 加密密钥 | - |
| `ALGORITHM` | JWT 算法 | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token 过期时间（分钟） | `30` |

## 生成 SECRET_KEY

在 Linux/Mac 上：
```bash
openssl rand -hex 32
```

在 Windows PowerShell 上：
```powershell
[System.BitConverter]::ToString([System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes(32)).Replace("-", "")
```

## 部署后测试

1. 打开前端 URL
2. 尝试注册新用户
3. 登录并开始游戏
4. 完成游戏后检查排行榜是否更新

## 注意事项

1. **数据库**: 当前使用 SQLite，部署到服务器时需要确保数据库文件路径正确
2. **HTTPS**: 生产环境建议使用 HTTPS，避免浏览器安全限制
3. **资源文件**: 确保音频、视频、图片资源能正常加载
4. **性能**: 免费平台可能有资源限制，高并发时可能需要升级