import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import "@/App.css";
import Landing from "@/pages/Landing";
import AuthModal from "@/components/AuthModal";
import BuyerDashboard from "@/pages/BuyerDashboard";
import PhotographerDashboard from "@/pages/PhotographerDashboard";
import PhotoGallery from "@/pages/PhotoGallery";
import DirectPurchase from "@/pages/DirectPurchase";
import { Toaster } from "@/components/ui/sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me')
        .then(res => setUser(res.data))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-peach-50 to-ocean-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-ocean-500"></div>
      </div>
    );
  }

  return (
    <div className="App">
      <Toaster position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={!user ? <Landing setUser={setUser} /> : <Navigate to="/gallery" />} />
          <Route path="/purchase/:photoId" element={<DirectPurchase />} />
          <Route path="/gallery" element={user ? <PhotoGallery user={user} onLogout={handleLogout} /> : <Navigate to="/" />} />
          <Route path="/dashboard" element={
            user ? (
              user.role === 'buyer' ? <BuyerDashboard user={user} onLogout={handleLogout} /> : <PhotographerDashboard user={user} onLogout={handleLogout} />
            ) : <Navigate to="/" />
          } />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
