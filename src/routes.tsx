import React, { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LoginPage from "./pages/LoginPage";
import ChatPage from "./pages/ChatPage";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { supabase } from "./lib/supabaseClient";

const queryClient = new QueryClient();

const AppRoutes: React.FC = () => {
  const [userId, setUserId] = useState<string>("");

  // Simple name-based login: reuse or create user in Supabase users table
  const handleLogin = async (name: string) => {
    if (!name.trim()) return;

    const { data: existing, error } = await supabase
      .from("users")
      .select("*")
      .eq("name", name.trim());

    if (error) {
      console.error("Error fetching user", error);
      return;
    }

    let user = existing?.[0];
    if (!user) {
      const { data: inserted, error: insertError } = await supabase
        .from("users")
        .insert([{ name: name.trim() }])
        .select();
      if (insertError) {
        console.error("Error creating user", insertError);
        return;
      }
      user = inserted?.[0];
    }

    if (user?.id) setUserId(user.id);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              userId ? (
                <Navigate to="/chat" />
              ) : (
                <LoginPage onLogin={handleLogin} />
              )
            }
          />
          <Route
            path="/chat"
            element={
              userId ? <ChatPage userId={userId} /> : <Navigate to="/" />
            }
          />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default AppRoutes;
