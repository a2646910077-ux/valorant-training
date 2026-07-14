#!/bin/bash

echo "=========================================="
echo "  无畏契约靶场练枪游戏 - 服务器部署脚本"
echo "=========================================="

SERVER_IP=""
SERVER_USER="ubuntu"
PROJECT_DIR="/var/www/valorant-training"
SECRET_KEY=""

echo ""
echo "请输入服务器IP地址:"
read SERVER_IP

echo ""
echo "请输入服务器用户名(默认ubuntu):"
read input_user
SERVER_USER=${input_user:-ubuntu}

echo ""
echo "请输入SECRET_KEY(留空自动生成):"
read input_key
if [ -z "$input_key" ]; then
    SECRET_KEY=$(openssl rand -hex 32)
    echo "自动生成SECRET_KEY: $SECRET_KEY"
else
    SECRET_KEY=$input_key
fi

echo ""
echo "=========================================="
echo "开始部署到 $SERVER_USER@$SERVER_IP"
echo "=========================================="

ssh $SERVER_USER@$SERVER_IP << EOF
    echo "更新系统..."
    sudo apt update && sudo apt upgrade -y

    echo ""
    echo "安装依赖..."
    sudo apt install -y nginx python3 python3-pip python3-venv nodejs npm git

    echo ""
    echo "创建项目目录..."
    sudo mkdir -p $PROJECT_DIR
    sudo chown $USER:$USER $PROJECT_DIR

    echo ""
    echo "克隆项目..."
    cd $PROJECT_DIR
    if [ -d ".git" ]; then
        git pull
    else
        git clone https://gitee.com/YagamiYue/yagamiyue.git .
    fi

    echo ""
    echo "安装后端依赖..."
    cd $PROJECT_DIR/backend
    if [ ! -d "venv" ]; then
        python3 -m venv venv
    fi
    source venv/bin/activate
    pip install --upgrade pip
    pip install -r requirements.txt

    echo ""
    echo "创建后端环境配置..."
    cat > $PROJECT_DIR/backend/.env << ENVEOF
DATABASE_URL=sqlite:///$PROJECT_DIR/backend/valorant_training.db
SECRET_KEY=$SECRET_KEY
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
ENVEOF

    echo ""
    echo "初始化数据库..."
    python3 -c "from app.database import engine, Base; Base.metadata.create_all(bind=engine)"

    echo ""
    echo "安装前端依赖..."
    cd $PROJECT_DIR/frontend
    npm install

    echo ""
    echo "构建前端..."
    npm run build

    echo ""
    echo "配置Nginx..."
    sudo rm -f /etc/nginx/sites-enabled/default
    sudo cat > /etc/nginx/sites-available/valorant-training << NGINXEOF
server {
    listen 80;
    server_name _;

    location / {
        root $PROJECT_DIR/frontend/dist;
        index index.html;
        try_files \$uri \$uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /auth/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /scores/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
NGINXEOF

    sudo ln -sf /etc/nginx/sites-available/valorant-training /etc/nginx/sites-enabled/
    sudo nginx -t && sudo systemctl restart nginx

    echo ""
    echo "创建后端服务..."
    sudo cat > /etc/systemd/system/valorant-backend.service << SERVICEEOF
[Unit]
Description=Valorant Training Range Backend
After=network.target

[Service]
User=$USER
WorkingDirectory=$PROJECT_DIR/backend
Environment="PATH=$PROJECT_DIR/backend/venv/bin"
ExecStart=$PROJECT_DIR/backend/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000

[Install]
WantedBy=multi-user.target
SERVICEEOF

    sudo systemctl daemon-reload
    sudo systemctl enable valorant-backend
    sudo systemctl start valorant-backend

    echo ""
    echo "=========================================="
    echo "部署完成!"
    echo "=========================================="
    echo ""
    echo "访问地址: http://$SERVER_IP"
    echo ""
    echo "服务管理命令:"
    echo "  查看后端状态: sudo systemctl status valorant-backend"
    echo "  重启后端: sudo systemctl restart valorant-backend"
    echo "  查看Nginx状态: sudo systemctl status nginx"
    echo "  查看日志: sudo journalctl -u valorant-backend -f"
EOF

echo ""
echo "部署脚本执行完毕!"