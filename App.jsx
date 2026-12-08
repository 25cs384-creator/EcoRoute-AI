import React, { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import DashboardApp from "./pages/DashboardApp";
import { getStoredUser } from "./api";

export default function App() {
  const [user, setUser] = useState(() => getStoredUser());

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage onAuthSuccess={(u) => setUser(u)} />} />
        <Route
          path="/app"
          element={
            user ? (
              <DashboardApp user={user} onLogout={() => setUser(null)} />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
