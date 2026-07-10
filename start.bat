@echo off
echo 正在启动无畏契约靶场练枪游戏...
echo ================================

echo 启动前端服务器...
start "前端服务器" cmd /k "cd /d C:\Users\26469\Desktop\无畏合同-靶场练枪\frontend && npm run dev"

timeout /t 3 /nobreak >nul

echo 启动后端服务器...
start "后端服务器" cmd /k "cd /d C:\Users\26469\Desktop\无畏合同-靶场练枪\backend && python main.py"

timeout /t 5 /nobreak >nul

echo 打开浏览器...
start http://localhost:5173

echo 游戏已启动！
echo 如果浏览器没有自动打开，请手动访问: http://localhost:5173
pause
