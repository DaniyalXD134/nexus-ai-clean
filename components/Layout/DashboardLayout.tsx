import React from "react";
import { AuthProvider } from "../../context/auth-context";

export function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();

  // ✅ Jab tak auth load ho rahi ho, kuch render mat karo
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  // ✅ Agar user hi nahi hai (login failed / logout)
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Please login again
      </div>
    );
  }

  // ✅ SAFE values (NO crash possible)
  const userName = user.name || user.email || "User";
  const firstLetter = userName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-white">
      {/* HEADER */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="text-xl font-bold">NexusAI</div>

        {/* USER AVATAR */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center font-bold">
            {firstLetter}
          </div>
          <span className="text-sm opacity-80">{userName}</span>
        </div>
      </header>

      {/* CONTENT */}
      <main className="p-6">{children}</main>
    </div>
  );
}