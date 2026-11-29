import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const DEFAULT_SETTINGS = {
  siteName: 'Estate',
  tagline: 'Premium Luxury Real Estate',
  email: 'contact@estate.com',
  phone: '+1 (212) 555-0199',
  address: '500 Fifth Avenue, 42nd Fl, New York, NY 10110',
  officeHours: 'Monday – Friday, 9:00 AM – 6:00 PM EST',
  city: 'New York',
  state: 'NY',
  country: 'United States'
};

const SiteSettingsContext = createContext({
  siteSettings: DEFAULT_SETTINGS,
  loading: false,
  refreshSettings: () => {},
  updateLocalSettings: () => {}
});

export function SiteSettingsProvider({ children }) {
  const [siteSettings, setSiteSettings] = useState(() => {
    try {
      const cached = localStorage.getItem('siteSettings');
      return cached ? { ...DEFAULT_SETTINGS, ...JSON.parse(cached) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [loading, setLoading] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/settings');
      if (res.data && res.data.data) {
        const fresh = { ...DEFAULT_SETTINGS, ...res.data.data };
        setSiteSettings(fresh);
        localStorage.setItem('siteSettings', JSON.stringify(fresh));
      }
    } catch (err) {
      // Keep cached or fallback defaults
      console.warn('Could not fetch remote site settings, using local defaults.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const updateLocalSettings = (newSettings) => {
    setSiteSettings(prev => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem('siteSettings', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <SiteSettingsContext.Provider value={{
      siteSettings,
      loading,
      refreshSettings: fetchSettings,
      updateLocalSettings
    }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const context = useContext(SiteSettingsContext);
  if (!context) {
    throw new Error('useSiteSettings must be used within a SiteSettingsProvider');
  }
  return context;
}

export default SiteSettingsContext;

