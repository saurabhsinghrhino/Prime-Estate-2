import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { HelmetProvider } from 'react-helmet-async';

import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import ChatWidget from './components/ChatWidget.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Landing from './pages/Landing.jsx';
import About from './pages/About.jsx';
import Listings from './pages/Listings.jsx';
import PropertyDetails from './pages/PropertyDetails.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';

import CustomerDashboard from './pages/customer/CustomerDashboard.jsx';
import OwnerDashboard from './pages/owner/OwnerDashboard.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';

import { loadUser } from './store/slices/authSlice.js';
import { SocketProvider } from './context/SocketContext.jsx';

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    // Attempt to load current user if token is present
    dispatch(loadUser());
  }, [dispatch]);

  return (
    <HelmetProvider>
      <SocketProvider>
        <Router>
          <div className="flex flex-col min-h-screen bg-dark text-white selection:bg-gold selection:text-dark">
            <Navbar />
            
            <main className="flex-grow">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Landing />} />
                <Route path="/about" element={<About />} />
                <Route path="/listings" element={<Listings />} />
                <Route path="/properties/:id" element={<PropertyDetails />} />

                {/* Auth Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />

                {/* Protected Customer Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <CustomerDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Protected Owner Routes */}
                <Route
                  path="/owner"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <OwnerDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Protected Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>

            <ChatWidget />
            <Footer />
          </div>
        </Router>
      </SocketProvider>
    </HelmetProvider>
  );
}

export default App;
