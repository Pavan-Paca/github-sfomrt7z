import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import {
  Home, TrendingUp, BarChart3, Bot, Briefcase, Calendar,
  Search, Moon, Sun, Menu, X, AlertTriangle, DollarSign, Brain, PieChart, LogOut, User, Activity
} from 'lucide-react';

// Import components
import RealTimeDashboard from './components/RealTimeDashboard';
import SentimentAnalysis from './components/SentimentAnalysis';
import Portfolio from './components/Portfolio';
import AIChat from './components/AIChat';
import EnhancedEconomicCalendar from './components/EnhancedEconomicCalendar';
import TechnicalAnalysis from './components/TechnicalAnalysis';
import AlertSystem from './components/AlertSystem';
import Predictions from './components/Predictions';
import RealTimeETFDashboard from './components/RealTimeETFDashboard';
import LoginPage from './components/Auth/LoginPage';
import SignupPage from './components/Auth/SignupPage';
import { AuthProvider, useAuth } from './components/Auth/AuthContext';

interface NavigationProps {
  darkMode: boolean;
  setDarkMode: (mode: boolean) => void;
}

const Navigation: React.FC<NavigationProps> = ({ darkMode, setDarkMode }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { path: '/', icon: Activity, label: 'Real-Time Dashboard' },
    { path: '/sentiment', icon: TrendingUp, label: 'AI Analysis' },
    { path: '/predictions', icon: Brain, label: 'ML Predictions' },
    { path: '/etf', icon: PieChart, label: 'ETF/Funds' },
    { path: '/portfolio', icon: Briefcase, label: 'Portfolio' },
    { path: '/technical', icon: BarChart3, label: 'Technical' },
    { path: '/calendar', icon: Calendar, label: 'Economic Calendar' },
    { path: '/chat', icon: Bot, label: 'AI Chat' },
  ];

  return (
    <nav className={`${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border-b sticky top-0 z-50 transition-colors duration-300 backdrop-blur-lg bg-opacity-95`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="relative">
                <DollarSign className={`h-8 w-8 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              <span className={`text-xl font-bold bg-gradient-to-r ${darkMode ? 'from-blue-400 to-purple-400' : 'from-blue-600 to-purple-600'} bg-clip-text text-transparent`}>
                StockVerse AI
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                  location.pathname === path
                    ? darkMode
                      ? 'bg-blue-900 text-blue-200 shadow-lg'
                      : 'bg-blue-100 text-blue-700 shadow-lg'
                    : darkMode
                      ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </Link>
            ))}
          </div>

          {/* User Menu & Theme Toggle */}
          <div className="flex items-center space-x-2">
            {user && (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <div className="relative">
                    <User size={16} className={darkMode ? 'text-gray-400' : 'text-gray-600'} />
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
                  </div>
                  <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {user.name}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className={`p-2 rounded-md ${
                    darkMode
                      ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  } transition-colors duration-200`}
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </div>
            )}
            
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-md ${
                darkMode
                  ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              } transition-colors duration-200`}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`md:hidden p-2 rounded-md ${
                darkMode
                  ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              } transition-colors duration-200`}
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className={`px-2 pt-2 pb-3 space-y-1 ${darkMode ? 'bg-gray-800' : 'bg-gray-50'} rounded-lg mt-2`}>
              {navItems.map(({ path, icon: Icon, label }) => (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
                    location.pathname === path
                      ? darkMode
                        ? 'bg-blue-900 text-blue-200'
                        : 'bg-blue-100 text-blue-700'
                      : darkMode
                        ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                        : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <DollarSign className="animate-pulse mx-auto mb-4 text-blue-600" size={48} />
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
          <p className="text-lg text-gray-600">Loading StockVerse AI...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const AppContent: React.FC = () => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('stockverse-theme');
    return saved ? JSON.parse(saved) : false;
  });

  const { user } = useAuth();

  useEffect(() => {
    localStorage.setItem('stockverse-theme', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  if (!user) {
    return (
      <div className={`min-h-screen transition-colors duration-300 ${
        darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
      }`}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      <Navigation darkMode={darkMode} setDarkMode={setDarkMode} />
      
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={
            <ProtectedRoute>
              <RealTimeDashboard darkMode={darkMode} />
            </ProtectedRoute>
          } />
          <Route path="/sentiment" element={
            <ProtectedRoute>
              <SentimentAnalysis darkMode={darkMode} />
            </ProtectedRoute>
          } />
          <Route path="/predictions" element={
            <ProtectedRoute>
              <Predictions darkMode={darkMode} />
            </ProtectedRoute>
          } />
          <Route path="/etf" element={
            <ProtectedRoute>
              <RealTimeETFDashboard darkMode={darkMode} />
            </ProtectedRoute>
          } />
          <Route path="/portfolio" element={
            <ProtectedRoute>
              <Portfolio darkMode={darkMode} />
            </ProtectedRoute>
          } />
          <Route path="/technical" element={
            <ProtectedRoute>
              <TechnicalAnalysis darkMode={darkMode} />
            </ProtectedRoute>
          } />
          <Route path="/calendar" element={
            <ProtectedRoute>
              <EnhancedEconomicCalendar darkMode={darkMode} />
            </ProtectedRoute>
          } />
          <Route path="/chat" element={
            <ProtectedRoute>
              <AIChat darkMode={darkMode} />
            </ProtectedRoute>
          } />
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/signup" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Alert System - Global */}
      <AlertSystem darkMode={darkMode} />
      
      {/* Floating AI Chat Button */}
      <Link
        to="/chat"
        className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white p-4 rounded-full shadow-lg transform hover:scale-110 transition-all duration-300 z-40"
      >
        <Bot size={24} />
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
      </Link>

      {/* Live Data Indicator */}
      <div className="fixed bottom-6 left-6 bg-green-500 text-white px-3 py-2 rounded-full text-sm font-medium shadow-lg z-40">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          <span>Live Data</span>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
};

export default App;