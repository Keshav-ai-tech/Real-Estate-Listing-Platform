import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { CurrencyProvider } from './context/CurrencyContext';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Listings from './pages/Listings';
import PropertyDetail from './pages/PropertyDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Contact from './pages/Contact';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';
import ScrollToTop from './components/common/ScrollToTop';

export default function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <CurrencyProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Standalone Auth Routes (without shared Header/Footer Layout) */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Main Layout Routes with Navbar and Footer */}
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="listings" element={<Listings />} />
                <Route path="properties/:id" element={<PropertyDetail />} />
                <Route path="property/:id" element={<PropertyDetail />} />
                <Route path="favorites" element={<Favorites />} />
                <Route path="dashboard" element={<Profile />} />
                <Route path="profile" element={<Profile />} />
                <Route path="contact" element={<Contact />} />
                {/* Catch-all route */}
                <Route path="*" element={<Home />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </CurrencyProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}

