import React from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

import { useAuth } from "./context/AuthContext";
import { Landing } from './pages/Landing';
import { Auth } from './pages/Auth';
import { DashboardLayout } from './components/Layout/DashboardLayout';
import { Dashboard } from './pages/Dashboard';
import { YoutubeSeo } from './pages/tools/YoutubeSeo';
import { Chatbot } from './pages/tools/Chatbot';
import ImageGen from './pages/tools/ImageGen';

import { Settings } from './pages/Settings';



// --- Protected Route Wrapper ---
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/auth" />;

  return (
    <DashboardLayout>
      {children}
    </DashboardLayout>
  );
};

// --- Animated Routes Component ---
const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <Routes location={location} key={location.pathname}>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />

      {/* Dashboard Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/dashboard/seo" element={<ProtectedRoute><YoutubeSeo /></ProtectedRoute>} />
      <Route path="/dashboard/chat" element={<ProtectedRoute><Chatbot /></ProtectedRoute>} />
      <Route path="/dashboard/chat" element={<ProtectedRoute><Chatbot /></ProtectedRoute>} />
      <Route path="/dashboard/image-gen" element={<ProtectedRoute><ImageGen /></ProtectedRoute>} />

      <Route path="/dashboard/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
    </Routes>
  );
};

// --- App Component ---
const App: React.FC = () => {
  const { loading } = useAuth();

  if (loading) {
    return <div className="text-white p-4">Loading NexusAI...</div>;
  }

  return (
    <HashRouter>
      <AnimatedRoutes />
    </HashRouter>
  );
};

export default App;

// Re-export useAuth for backward compatibility if any files still import from App
export { useAuth };
