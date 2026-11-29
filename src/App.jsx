import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import Layout from './components/layout/Layout';
import ScrollToTop from './components/common/ScrollToTop';

// Code-split route components with dynamic import()
const Home = lazy(() => import('./pages/Home'));
const Listings = lazy(() => import('./pages/Listings'));
const PropertyDetail = lazy(() => import('./pages/PropertyDetail'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Contact = lazy(() => import('./pages/Contact'));
const Favorites = lazy(() => import('./pages/Favorites'));
const Profile = lazy(() => import('./pages/Profile'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AgentProfilePage = lazy(() => import('./pages/AgentProfilePage'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));

// Elegant luxury page loading fallback
function PageLoader() {
  return (
    <div style={{
      minHeight: '60vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '14px'
    }}>
      <div style={{
        width: '38px',
        height: '38px',
        border: '3px solid rgba(201, 160, 99, 0.2)',
        borderTopColor: 'var(--primary, #c9a063)',
        borderRadius: '50%',
        animation: 'estateSpin 0.75s linear infinite'
      }} />
      <style>{`
        @keyframes estateSpin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <CurrencyProvider>
          <SiteSettingsProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Standalone Auth & Admin Portal Routes (dedicated Admin Console layout) */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/admin" element={<AdminDashboard />} />

                  {/* Main Layout Routes with Consumer Navbar and Footer */}
                  <Route path="/" element={<Layout />}>
                    <Route index element={<Home />} />
                    <Route path="listings" element={<Listings />} />
                    <Route path="properties/:id" element={<PropertyDetail />} />
                    <Route path="property/:id" element={<PropertyDetail />} />
                    <Route path="favorites" element={<Favorites />} />
                    <Route path="dashboard" element={<Profile />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="agents/:id" element={<AgentProfilePage />} />
                    <Route path="agent/:id" element={<AgentProfilePage />} />
                    <Route path="contact" element={<Contact />} />
                    <Route path="privacy" element={<PrivacyPolicy />} />
                    <Route path="privacy-policy" element={<PrivacyPolicy />} />
                    <Route path="terms" element={<TermsOfService />} />
                    <Route path="terms-of-service" element={<TermsOfService />} />
                    {/* Catch-all route */}
                    <Route path="*" element={<Home />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </SiteSettingsProvider>
        </CurrencyProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}

