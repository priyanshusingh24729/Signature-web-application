import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute';
import useAuthStore from './contexts/authStore';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import UploadPage from './pages/UploadPage';
import DocumentDetailPage from './pages/DocumentDetailPage';
import SigningPage from './pages/SigningPage';
import MySignaturesPage from './pages/MySignaturesPage';

import './index.css';

function App() {
  const { user } = useAuthStore();

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      // User session is already active
    }
  }, []);

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen">
        {user && <Navbar />}

        <main className="flex-grow">
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <RegisterPage />
                </PublicRoute>
              }
            />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/upload"
              element={
                <ProtectedRoute>
                  <UploadPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/documents/:documentId"
              element={
                <ProtectedRoute>
                  <DocumentDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/signature"
              element={
                <ProtectedRoute>
                  <MySignaturesPage />
                </ProtectedRoute>
              }
            />

            {/* Public Signing Route (no auth required) */}
            <Route path="/sign" element={<SigningPage />} />

            {/* Catch-all */}
            <Route
              path="/"
              element={
                user ? (
                  <div className="max-w-7xl mx-auto px-4 py-8">
                    Dashboard
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-screen">
                    <div className="text-center">
                      <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        Welcome to DocuSign Clone
                      </h1>
                      <p className="text-gray-600 mb-8">
                        Sign documents digitally, securely, and with ease
                      </p>
                      <div className="flex gap-4 justify-center">
                        <a
                          href="/login"
                          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Sign In
                        </a>
                        <a
                          href="/register"
                          className="px-6 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300"
                        >
                          Sign Up
                        </a>
                      </div>
                    </div>
                  </div>
                )
              }
            />
          </Routes>
        </main>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
        }}
      />
    </BrowserRouter>
  );
}

export default App;
