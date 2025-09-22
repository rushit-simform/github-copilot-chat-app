import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ChatPage from "./pages/ChatPage";
import LoginPage from "./pages/LoginPage";
import { supabase } from "./lib/supabaseClient";

// Central Query Client
const queryClient = new QueryClient();

// Root App component with login state & routing
const App: React.FC = () => {
  const [userId, setUserId] = React.useState("");

  const handleLogin = React.useCallback(
    async (name: string) => {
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
    },
    [setUserId]
  );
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

// Mount application
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <App />
);

export default App;
