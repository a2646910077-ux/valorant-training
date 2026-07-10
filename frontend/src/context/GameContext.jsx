import { createContext, useContext, useState, useCallback } from 'react';
import { authService } from '../services/api';

const GameContext = createContext(null);

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};

export const GameProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [gameState, setGameState] = useState('menu');
  const [gameMode, setGameMode] = useState(null);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(0);
  const [targetsHit, setTargetsHit] = useState(0);
  const [totalTargets, setTotalTargets] = useState(0);
  const [accuracy, setAccuracy] = useState(0);

  const login = useCallback(async (username, password) => {
    setIsLoading(true);
    try {
      const response = await authService.login(username, password);
      if (response.access_token) {
        localStorage.setItem('token', response.access_token);
        const userData = await authService.getMe();
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data) => {
    setIsLoading(true);
    try {
      await authService.register(data);
      return true;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const startGame = useCallback((mode) => {
    setGameMode(mode);
    setScore(0);
    setTime(0);
    setTargetsHit(0);
    setTotalTargets(0);
    setAccuracy(0);
    setGameState('playing');
  }, []);

  const endGame = useCallback(() => {
    setGameState('result');
  }, []);

  const updateScore = useCallback((points) => {
    setScore(prev => prev + points);
  }, []);

  const recordHit = useCallback(() => {
    setTargetsHit(prev => prev + 1);
    setTotalTargets(prev => prev + 1);
  }, []);

  const recordMiss = useCallback(() => {
    setTotalTargets(prev => prev + 1);
  }, []);

  const updateAccuracy = useCallback(() => {
    setAccuracy(prev => {
      if (totalTargets === 0) return 0;
      return Math.round((targetsHit / totalTargets) * 100);
    });
  }, [targetsHit, totalTargets]);

  const resetGame = useCallback(() => {
    setGameState('menu');
    setGameMode(null);
    setScore(0);
    setTime(0);
    setTargetsHit(0);
    setTotalTargets(0);
    setAccuracy(0);
  }, []);

  const value = {
    user,
    isLoading,
    gameState,
    gameMode,
    score,
    time,
    targetsHit,
    totalTargets,
    accuracy,
    setTime,
    setGameState,
    login,
    register,
    logout,
    startGame,
    endGame,
    updateScore,
    recordHit,
    recordMiss,
    updateAccuracy,
    resetGame,
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
};
