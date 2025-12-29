
import React, { useState, useEffect, useCallback } from 'react';
import { User, TabType, Transaction, AppNotification } from './types';
import SplashScreen from './components/SplashScreen';
import AuthScreen from './components/AuthScreen';
import BottomNav from './components/BottomNav';
import HomeHeader from './components/HomeHeader';
import GameView from './components/GameView';
import WalletView from './components/WalletView';
import HistoryView from './components/HistoryView';
import ProfileView from './components/ProfileView';
import NotificationCenter from './components/NotificationCenter';
import { Sun, Moon } from 'lucide-react';

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('GAME');
  const [darkMode, setDarkMode] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);

  // Persistence
  useEffect(() => {
    const savedUser = localStorage.getItem('win77_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    
    const savedTx = localStorage.getItem('win77_tx');
    if (savedTx) setTransactions(JSON.parse(savedTx));

    const savedTheme = localStorage.getItem('win77_theme');
    if (savedTheme) setDarkMode(savedTheme === 'dark');

    const savedNotifs = localStorage.getItem('win77_notifications');
    if (savedNotifs) {
      setNotifications(JSON.parse(savedNotifs));
    } else {
      // Initial welcome notification
      const initialNotif: AppNotification = {
        id: 'welcome',
        title: 'Welcome to Win 77!',
        message: 'Join our official telegram for daily promo codes and giveaways.',
        type: 'PROMO',
        timestamp: new Date().toLocaleString(),
        isRead: false
      };
      setNotifications([initialNotif]);
    }
  }, []);

  useEffect(() => {
    if (user) localStorage.setItem('win77_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('win77_tx', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('win77_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('win77_theme', darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const addNotification = useCallback((title: string, message: string, type: AppNotification['type']) => {
    const newNotif: AppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      type,
      timestamp: new Date().toLocaleString(),
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  }, []);

  const handleSplashEnd = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    addNotification('Login Successful', `Welcome back, ${userData.firstName}!`, 'SUCCESS');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('win77_user');
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashEnd} />;
  }

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <div className="max-w-md mx-auto relative min-h-screen pb-20 overflow-x-hidden">
        {/* Top Floating Controls */}
        <div className="fixed top-4 right-4 z-50 flex gap-2">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-lg"
          >
            {darkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-indigo-600" />}
          </button>
        </div>

        <HomeHeader 
          user={user} 
          onTabChange={setActiveTab} 
          notifications={notifications} 
          onOpenNotifications={() => setShowNotificationCenter(true)}
        />

        <div className="p-4">
          {activeTab === 'GAME' && (
            <GameView 
              user={user} 
              setUser={setUser} 
              darkMode={darkMode}
              addNotification={addNotification}
            />
          )}
          {activeTab === 'WALLET' && (
            <WalletView 
              user={user} 
              setUser={setUser} 
              onTransactionAdded={(tx) => {
                setTransactions([tx, ...transactions]);
                addNotification(
                  `${tx.type === 'DEPOSIT' ? 'Deposit' : 'Withdrawal'} Requested`,
                  `Your ৳${tx.amount} ${tx.type.toLowerCase()} via ${tx.method} is being processed.`,
                  'INFO'
                );
              }}
            />
          )}
          {activeTab === 'HISTORY' && (
            <HistoryView transactions={transactions} />
          )}
          {activeTab === 'PROFILE' && (
            <ProfileView user={user} setUser={setUser} onLogout={handleLogout} />
          )}
        </div>

        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

        {showNotificationCenter && (
          <NotificationCenter 
            notifications={notifications} 
            onClose={() => {
              setShowNotificationCenter(false);
              markAllAsRead();
            }}
          />
        )}
      </div>
    </div>
  );
};

export default App;
