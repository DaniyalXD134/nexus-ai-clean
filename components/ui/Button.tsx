import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  size = 'md',
  className = '',
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-primary text-white shadow-[0_0_20px_-5px_rgba(99,102,241,0.5)] border border-transparent hover:bg-indigo-500 hover:shadow-[0_0_30px_5px_rgba(99,102,241,0.6)] hover:-translate-y-1 active:translate-y-0 active:shadow-[0_0_10px_-5px_rgba(99,102,241,0.5)]",
    secondary: "bg-surface border border-slate-700 text-white shadow-lg hover:border-slate-500 hover:bg-slate-800 hover:shadow-[0_0_20px_-5px_rgba(255,255,255,0.15)] hover:-translate-y-1 active:translate-y-0",
    ghost: "bg-transparent hover:bg-slate-800 text-slate-300 hover:text-white hover:scale-105",
    outline: "bg-transparent border border-primary text-primary hover:bg-primary/10 hover:shadow-[0_0_15px_-5px_rgba(99,102,241,0.4)]"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-5 py-2.5 text-base",
    lg: "px-8 py-4 text-lg"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
      {children}
    </button>
  );
};