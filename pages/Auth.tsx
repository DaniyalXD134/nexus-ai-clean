import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ArrowLeft } from 'lucide-react';

export const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin() {
    setError("");

    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      const userStr = localStorage.getItem("user");
      let user = userStr ? JSON.parse(userStr) : null;

      if (user && user.email === email && user.password === password) {
        // Login Success
        // Ensure session is set (already in 'user' key)
        // Make sure plan exists for legacy/partial data
        if (!user.plan) {
          user = { ...user, plan: 'free', name: user.name || user.email.split('@')[0], id: user.id || 'mock-id' };
          localStorage.setItem("user", JSON.stringify(user));
        }

        // Force reload to update AuthContext
        window.location.href = "/#/dashboard";
        window.location.reload();
      } else {
        setError("Invalid email or password");
      }

    } catch (err) {
      setError("Login failed");
    }
  }

  async function handleRegister() {
    setError("");

    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      if (!email || !password) {
        setError("Email and password are required");
        return;
      }

      // Save user to localStorage (Mock Backend)
      const newUser = {
        id: Date.now().toString(),
        email,
        name: email.split('@')[0],
        plan: 'free',
        avatar: '',
        password // Storing password locally is not secure but fine for this mock
      };
      localStorage.setItem("user", JSON.stringify(newUser));

      alert("Registered successfully! You can now login.");
      setIsLogin(true);
    } catch (err) {
      setError("Registration failed");
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    if (isLogin) {
      await handleLogin();
    } else {
      await handleRegister();
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden px-4">
      {/* Ambient Backgound */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md relative z-10"
      >
        <button onClick={() => navigate('/')} className="mb-6 flex items-center text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={16} className="mr-2" /> Back to Home
        </button>

        <Card className="border-t border-white/10 shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2 tracking-tight">{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
            <p className="text-slate-400">Enter your credentials to access NexusAI</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/50 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/50 text-white"
                required
              />
            </div>

            {error && <p className="text-red-400 text-sm text-center">{error}</p>}

            <Button type="submit" className="w-full" isLoading={isLoading}>
              {isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-400 text-sm">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-primary hover:text-indigo-400 font-medium transition-colors"
              >
                {isLogin ? 'Sign Up' : 'Log In'}
              </button>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};