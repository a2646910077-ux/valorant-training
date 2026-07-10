import { useState } from 'react';
import { User, Lock, Eye, EyeOff, Trophy, Play, LogIn, UserPlus } from 'lucide-react';
import { useGame } from '../context/GameContext';

export const MainMenu = () => {
  const { user, login, register, logout, isLoading, startGame, setGameState } = useGame();
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(loginForm.username, loginForm.password);
      setShowLogin(false);
      setLoginForm({ username: '', password: '' });
    } catch (err) {
      setError(err.message || '登录失败');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(registerForm);
      setShowRegister(false);
      setRegisterForm({ username: '', email: '', password: '' });
      setShowLogin(true);
    } catch (err) {
      setError(err.message || '注册失败');
    }
  };

  const handleStartGame = (mode) => {
    startGame(mode);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-valorant-dark relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-valorant-dark via-gray-900 to-valorant-dark" />
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-full h-full" style={{
          backgroundImage: 'radial-gradient(circle at 20% 80%, #FF4655 0%, transparent 50%)'
        }} />
      </div>

      <div className="relative z-10 text-center">
        <h1 className="text-6xl font-bold text-valorant-red mb-4 tracking-wider" style={{ fontFamily: 'Valorant, sans-serif' }}>
          VALORANT
        </h1>
        <h2 className="text-3xl text-valorant-accent mb-12 tracking-wide">
          靶场练枪
        </h2>

        {!user ? (
          <div className="flex flex-col gap-4">
            {!showLogin && !showRegister && (
              <>
                <button
                  onClick={() => { setShowLogin(true); setShowRegister(false); }}
                  className="btn-primary flex items-center justify-center gap-2 mx-auto w-64"
                >
                  <LogIn size={20} />
                  登录
                </button>
                <button
                  onClick={() => { setShowRegister(true); setShowLogin(false); }}
                  className="btn-secondary flex items-center justify-center gap-2 mx-auto w-64"
                >
                  <UserPlus size={20} />
                  注册
                </button>
              </>
            )}

            {showLogin && (
              <div className="card w-96 mx-auto">
                <h3 className="text-xl font-bold text-valorant-red mb-6">登录</h3>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="用户名"
                      value={loginForm.username}
                      onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                      className="input-field w-full pl-10"
                      required
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="密码"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      className="input-field w-full pl-10 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-valorant-accent"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  <button type="submit" className="btn-primary w-full" disabled={isLoading}>
                    {isLoading ? '登录中...' : '登录'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowLogin(false); setShowRegister(false); }}
                    className="text-gray-400 hover:text-valorant-accent mt-2"
                  >
                    返回
                  </button>
                </form>
              </div>
            )}

            {showRegister && (
              <div className="card w-96 mx-auto">
                <h3 className="text-xl font-bold text-valorant-red mb-6">注册</h3>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="用户名"
                      value={registerForm.username}
                      onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                      className="input-field w-full pl-10"
                      required
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="email"
                      placeholder="邮箱"
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                      className="input-field w-full pl-10"
                      required
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="密码"
                      value={registerForm.password}
                      onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                      className="input-field w-full pl-10 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-valorant-accent"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  <button type="submit" className="btn-primary w-full" disabled={isLoading}>
                    {isLoading ? '注册中...' : '注册'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowLogin(false); setShowRegister(false); }}
                    className="text-gray-400 hover:text-valorant-accent mt-2"
                  >
                    返回
                  </button>
                </form>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="text-gray-400 mb-4">欢迎, <span className="text-valorant-red font-bold">{user.username}</span></div>
            
            <button
              onClick={() => handleStartGame('fixed')}
              className="btn-primary flex items-center justify-center gap-2 mx-auto w-64"
            >
              <Play size={20} />
              固定目标挑战
            </button>
            
            <button
              onClick={() => handleStartGame('timed')}
              className="btn-primary flex items-center justify-center gap-2 mx-auto w-64"
            >
              <Play size={20} />
              计时挑战模式
            </button>

            <button
              onClick={() => handleStartGame('moving')}
              className="btn-primary flex items-center justify-center gap-2 mx-auto w-64"
            >
              <Play size={20} />
              移动靶模式
            </button>

            <button
              onClick={() => setGameState('leaderboard')}
              className="btn-primary flex items-center justify-center gap-2 mx-auto w-64"
            >
              <Trophy size={20} />
              排行榜
            </button>

            <button
              onClick={logout}
              className="text-gray-400 hover:text-valorant-accent mt-4"
            >
              退出登录
            </button>
          </div>
        )}
      </div>
    </div>
  );
};