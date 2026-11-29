import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield,
  Users,
  Building,
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Key,
  Edit,
  Trash2,
  Star,
  Search,
  Filter,
  Eye,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Menu,
  UserCheck,
  Briefcase,
  Mail,
  Phone,
  MapPin,
  X,
  Lock,
  ArrowRight,
  LogOut,
  UserPlus,
  Upload,
  Camera,
  Image,
  Check,
  Layers,
  Home,
  Sparkles,
  EyeOff,
  Globe,
  Settings,
  Building2,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import {
  getAdminStats,
  getAdminAgents,
  createAdminAgent,
  updateAgentStatus,
  updateAgentProfile,
  deleteAdminAgent,
  getAdminUsers,
  updateAdminUser,
  deleteAdminUser,
  changeAdminPassword,
  updateAdminProfile,
  getAdminProperties,
  togglePropertyFeatured,
  deletePropertyAdmin,
  getAdminInquiries,
  updateInquiryStatus,
  deleteInquiry,
  getAdminSettings,
  updateAdminSettings
} from '../api/admin.api';
import api from '../api/axios';

// Unified, consistent luxury section header component for all admin dashboard tabs
function AdminSectionHeader({
  badge,
  badgeIcon: BadgeIcon,
  badgeColor = 'var(--gold, #c9a063)',
  badgeBg = 'rgba(201, 160, 99, 0.12)',
  title,
  subtitle,
  actions
}) {
  return (
    <div className="admin-section-header">
      <div className="admin-section-header-text">
        {badge && (
          <div 
            className="admin-section-badge"
            style={{ 
              backgroundColor: badgeBg, 
              color: badgeColor,
              borderColor: `${badgeColor}33`
            }}
          >
            {BadgeIcon && <BadgeIcon size={12} />}
            <span>{badge}</span>
          </div>
        )}
        <h2 className="admin-section-title">
          {title}
        </h2>
        {subtitle && (
          <p className="admin-section-subtitle">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="admin-section-actions">
          {actions}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const { currentUser, isAuthenticated, login, logout, updateUser } = useAuth();
  const { siteSettings, updateLocalSettings } = useSiteSettings();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();

  // Navigation tab state
  const [activeTab, setActiveTab] = useState('overview');

  // Sidebar layout states
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Loading & notification states
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null); // { type: 'success'|'error', message }

  // Data states
  const [stats, setStats] = useState(null);
  const [agents, setAgents] = useState([]);
  const [agentFilterStatus, setAgentFilterStatus] = useState('all');
  const [agentSearch, setAgentSearch] = useState('');

  const [users, setUsers] = useState([]);
  const [userFilterRole, setUserFilterRole] = useState('all');
  const [userSearch, setUserSearch] = useState('');

  const [inquiries, setInquiries] = useState([]);
  const [inquiryTypeFilter, setInquiryTypeFilter] = useState('all'); // all, general, property
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState('all');

  const [properties, setProperties] = useState([]);
  const [propertySearch, setPropertySearch] = useState('');

  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Password visibility toggles
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showAgentPassword, setShowAgentPassword] = useState(false);

  // Admin Portal direct login state
  const [adminLoginForm, setAdminLoginForm] = useState({
    email: '',
    password: ''
  });
  const [showAdminLoginPassword, setShowAdminLoginPassword] = useState(false);
  const [adminLoginLoading, setAdminLoginLoading] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState('');

  // Site Settings state
  const [settingsForm, setSettingsForm] = useState({
    siteName: siteSettings?.siteName || 'Estate',
    tagline: siteSettings?.tagline || 'Premium Luxury Real Estate',
    email: siteSettings?.email || 'contact@estate.com',
    phone: siteSettings?.phone || '+1 (212) 555-0199',
    address: siteSettings?.address || '500 Fifth Avenue, 42nd Fl, New York, NY 10110',
    officeHours: siteSettings?.officeHours || 'Monday – Friday, 9:00 AM – 6:00 PM EST',
    city: siteSettings?.city || 'New York',
    state: siteSettings?.state || 'NY',
    country: siteSettings?.country || 'United States'
  });
  const [settingsLoading, setSettingsLoading] = useState(false);

  // Sync settingsForm with siteSettings from context
  useEffect(() => {
    if (siteSettings) {
      setSettingsForm({
        siteName: siteSettings.siteName || 'Estate',
        tagline: siteSettings.tagline || 'Premium Luxury Real Estate',
        email: siteSettings.email || 'contact@estate.com',
        phone: siteSettings.phone || '+1 (212) 555-0199',
        address: siteSettings.address || '500 Fifth Avenue, 42nd Fl, New York, NY 10110',
        officeHours: siteSettings.officeHours || 'Monday – Friday, 9:00 AM – 6:00 PM EST',
        city: siteSettings.city || 'New York',
        state: siteSettings.state || 'NY',
        country: siteSettings.country || 'United States'
      });
    }
  }, [siteSettings]);

  // Add Agent State
  const [isAddAgentOpen, setIsAddAgentOpen] = useState(false);
  const [newAgentForm, setNewAgentForm] = useState({
    name: '',
    email: '',
    phone: '',
    agency: 'Estate Luxury Group',
    yearsOfExperience: 3,
    bio: '',
    status: 'approved',
    password: 'agent@123',
    photo: '',
    country: 'India',
    state: 'Delhi',
    city: 'New Delhi',
    agentType: 'business_owner',
    businessName: '',
    companyName: '',
    licenseNumber: '',
    taxId: '',
    panNumber: '',
    tradeLicense: '',
    specialization: ''
  });
  const [newAgentPhotoFile, setNewAgentPhotoFile] = useState(null);
  const [newAgentPhotoPreview, setNewAgentPhotoPreview] = useState(null);
  const [addAgentLoading, setAddAgentLoading] = useState(false);

  // Edit Agent Photo upload state
  const [editingAgentPhotoFile, setEditingAgentPhotoFile] = useState(null);
  const [editingAgentPhotoPreview, setEditingAgentPhotoPreview] = useState(null);

  // Admin Profile & Photo state
  const [adminProfileForm, setAdminProfileForm] = useState({
    name: currentUser?.name || 'Estate Administrator',
    phone: currentUser?.phone || '',
    country: currentUser?.country || 'United States',
    state: currentUser?.state || 'New York',
    city: currentUser?.city || 'New York',
    photo: currentUser?.photo || ''
  });
  const [adminPhotoFile, setAdminPhotoFile] = useState(null);
  const [adminPhotoPreview, setAdminPhotoPreview] = useState(currentUser?.photo || null);
  const [adminProfileLoading, setAdminProfileLoading] = useState(false);

  // Synchronize admin profile form with currentUser
  useEffect(() => {
    if (currentUser) {
      setAdminProfileForm({
        name: currentUser.name || 'Estate Administrator',
        phone: currentUser.phone || '',
        country: currentUser.country || 'United States',
        state: currentUser.state || 'New York',
        city: currentUser.city || 'New York',
        photo: currentUser.photo || ''
      });
      if (currentUser.photo) {
        setAdminPhotoPreview(currentUser.photo);
      }
    }
  }, [currentUser]);

  // Modals state
  const [editingAgent, setEditingAgent] = useState(null);
  const [editingUser, setEditingUser] = useState(null);

  // Show auto-dismiss notification
  const showToast = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Check admin authorization
  const isAdmin = isAuthenticated && currentUser?.role === 'admin';

  // Fetch Stats
  const fetchStats = async () => {
    try {
      const res = await getAdminStats();
      if (res.success) setStats(res.data);
    } catch (err) {
      console.warn('Failed to load admin stats:', err);
    }
  };

  // Fetch Agents
  const fetchAgents = async () => {
    try {
      const params = {};
      if (agentFilterStatus !== 'all') params.status = agentFilterStatus;
      if (agentSearch) params.search = agentSearch;
      const res = await getAdminAgents(params);
      if (res.success) setAgents(res.data || []);
    } catch (err) {
      console.warn('Failed to load agents:', err);
    }
  };

  // Fetch Users
  const fetchUsers = async () => {
    try {
      const params = {};
      if (userFilterRole !== 'all') params.role = userFilterRole;
      if (userSearch) params.search = userSearch;
      const res = await getAdminUsers(params);
      if (res.success) setUsers(res.data || []);
    } catch (err) {
      console.warn('Failed to load users:', err);
    }
  };

  // Fetch Inquiries
  const fetchInquiries = async () => {
    try {
      const params = {};
      if (inquiryTypeFilter !== 'all') params.type = inquiryTypeFilter;
      if (inquiryStatusFilter !== 'all') params.status = inquiryStatusFilter;
      const res = await getAdminInquiries(params);
      if (res.success) setInquiries(res.data || []);
    } catch (err) {
      console.warn('Failed to load inquiries:', err);
    }
  };

  // Fetch Properties
  const fetchProperties = async () => {
    try {
      const params = { includeUnapproved: true };
      if (propertySearch) params.search = propertySearch;
      const res = await getAdminProperties(params);
      if (res.success) setProperties(res.data || []);
    } catch (err) {
      console.warn('Failed to load properties:', err);
    }
  };

  // Load data based on active tab
  useEffect(() => {
    if (!isAdmin) return;

    setLoading(true);
    const loadCurrentTab = async () => {
      if (activeTab === 'overview') {
        await Promise.all([fetchStats(), fetchAgents(), fetchInquiries()]);
      } else if (activeTab === 'agents') {
        await fetchAgents();
      } else if (activeTab === 'users') {
        await fetchUsers();
      } else if (activeTab === 'inquiries') {
        await fetchInquiries();
      } else if (activeTab === 'properties') {
        await fetchProperties();
      }
      setLoading(false);
    };

    loadCurrentTab();
  }, [activeTab, isAdmin, agentFilterStatus, agentSearch, userFilterRole, userSearch, inquiryTypeFilter, inquiryStatusFilter, propertySearch]);

  const refreshActiveTabData = async () => {
    setLoading(true);
    if (activeTab === 'overview') {
      await Promise.all([fetchStats(), fetchAgents(), fetchInquiries()]);
    } else if (activeTab === 'agents') {
      await fetchAgents();
    } else if (activeTab === 'users') {
      await fetchUsers();
    } else if (activeTab === 'inquiries') {
      await fetchInquiries();
    } else if (activeTab === 'properties') {
      await fetchProperties();
    }
    setLoading(false);
  };

  // Handle Agent Approval / Status Change
  const handleAgentStatusUpdate = async (agentId, status) => {
    try {
      const res = await updateAgentStatus(agentId, status);
      if (res.success) {
        showToast('success', `Agent status updated to ${status.toUpperCase()}`);
        fetchAgents();
        fetchStats();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to update agent status');
    }
  };

  // Handle Agent Deletion
  const handleDeleteAgent = async (agentId, agentName) => {
    if (!window.confirm(`Are you sure you want to delete agent "${agentName}"? All their listed properties will also be permanently deleted from MongoDB Atlas. This action cannot be undone.`)) return;
    try {
      const res = await deleteAdminAgent(agentId);
      if (res.success) {
        showToast('success', `Agent "${agentName}" deleted successfully`);
        fetchAgents();
        fetchProperties();
        fetchStats();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to delete agent');
    }
  };

  // Handle Logout
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out of the Estate Admin Console?')) {
      logout();
      showToast('success', 'Logged out successfully');
      navigate('/login');
    }
  };

  // Handle Create Agent (Onboard New Agent)
  const handleCreateAgent = async (e) => {
    e.preventDefault();
    if (!newAgentForm.name.trim() || !newAgentForm.email.trim()) {
      showToast('error', 'Agent name and email are required');
      return;
    }

    setAddAgentLoading(true);
    try {
      const formData = new FormData();
      Object.keys(newAgentForm).forEach((key) => {
        if (newAgentForm[key] !== null && newAgentForm[key] !== undefined) {
          formData.append(key, newAgentForm[key]);
        }
      });
      if (newAgentPhotoFile) {
        formData.append('photo', newAgentPhotoFile);
      }

      const res = await createAdminAgent(formData);
      if (res.success) {
        showToast('success', `Agent ${newAgentForm.name} onboarded successfully!`);
        setIsAddAgentOpen(false);
        setNewAgentForm({
          name: '',
          email: '',
          phone: '',
          agency: 'Estate Luxury Group',
          yearsOfExperience: 3,
          bio: '',
          status: 'approved',
          password: 'agent@123',
          photo: '',
          country: 'India',
          state: 'Delhi',
          city: 'New Delhi',
          agentType: 'business_owner',
          businessName: '',
          companyName: '',
          licenseNumber: '',
          taxId: '',
          panNumber: '',
          tradeLicense: '',
          specialization: ''
        });
        setNewAgentPhotoFile(null);
        setNewAgentPhotoPreview(null);
        fetchAgents();
        fetchStats();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to onboard agent');
    } finally {
      setAddAgentLoading(false);
    }
  };

  // Handle Admin Profile & Photo Save
  const handleSaveAdminProfile = async (e) => {
    e.preventDefault();
    setAdminProfileLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', adminProfileForm.name);
      formData.append('phone', adminProfileForm.phone);
      formData.append('country', adminProfileForm.country);
      formData.append('state', adminProfileForm.state);
      formData.append('city', adminProfileForm.city);
      if (adminPhotoFile) {
        formData.append('photo', adminPhotoFile);
      } else if (adminProfileForm.photo) {
        formData.append('photo', adminProfileForm.photo);
      }

      const res = await updateAdminProfile(formData);
      if (res.success) {
        showToast('success', 'Admin profile and photo updated successfully!');
        updateUser(res.data);
        setAdminPhotoFile(null);
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to update admin profile');
    } finally {
      setAdminProfileLoading(false);
    }
  };

  // Handle Agent Profile Edit Save
  const handleSaveAgentProfile = async (e) => {
    e.preventDefault();
    if (!editingAgent) return;
    try {
      let dataToSend;
      if (editingAgentPhotoFile) {
        dataToSend = new FormData();
        Object.keys(editingAgent).forEach(key => {
          if (editingAgent[key] !== null && editingAgent[key] !== undefined && key !== 'listings') {
            dataToSend.append(key, editingAgent[key]);
          }
        });
        if (editingAgent.website) dataToSend.append('website', editingAgent.website);
        if (editingAgent.portfolio) dataToSend.append('portfolio', editingAgent.portfolio);
        if (editingAgent.socialMedia) {
          if (editingAgent.socialMedia.instagram) dataToSend.append('instagram', editingAgent.socialMedia.instagram);
          if (editingAgent.socialMedia.twitter) dataToSend.append('twitter', editingAgent.socialMedia.twitter);
          if (editingAgent.socialMedia.linkedin) dataToSend.append('linkedin', editingAgent.socialMedia.linkedin);
        }
        dataToSend.append('photo', editingAgentPhotoFile);
      } else {
        dataToSend = editingAgent;
      }

      const res = await updateAgentProfile(editingAgent._id, dataToSend);
      if (res.success) {
        showToast('success', 'Agent profile updated successfully');
        setEditingAgent(null);
        setEditingAgentPhotoFile(null);
        setEditingAgentPhotoPreview(null);
        fetchAgents();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to save agent profile');
    }
  };

  // Handle Save Site Settings
  const handleSaveSiteSettings = async (e) => {
    e.preventDefault();
    setSettingsLoading(true);
    try {
      const res = await updateAdminSettings(settingsForm);
      if (res.success) {
        showToast('success', 'Site settings and public contact details updated successfully!');
        updateLocalSettings(res.data);
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to update site settings');
    } finally {
      setSettingsLoading(false);
    }
  };

  // Handle User Edit Save
  const handleSaveUserProfile = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      const res = await updateAdminUser(editingUser._id, editingUser);
      if (res.success) {
        showToast('success', 'User updated successfully');
        setEditingUser(null);
        fetchUsers();
        fetchStats();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to update user');
    }
  };

  // Handle User Deletion
  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"? This cannot be undone.`)) return;
    try {
      const res = await deleteAdminUser(userId);
      if (res.success) {
        showToast('success', `User "${userName}" deleted successfully`);
        fetchUsers();
        fetchStats();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to delete user');
    }
  };

  // Handle Inquiry Status Update
  const handleInquiryStatusChange = async (inquiryId, newStatus) => {
    try {
      const res = await updateInquiryStatus(inquiryId, newStatus);
      if (res.success) {
        showToast('success', `Inquiry status changed to ${newStatus}`);
        fetchInquiries();
        fetchStats();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to update inquiry');
    }
  };

  // Handle Inquiry Deletion
  const handleDeleteInquiry = async (inquiryId) => {
    if (!window.confirm('Delete this inquiry record?')) return;
    try {
      const res = await deleteInquiry(inquiryId);
      if (res.success) {
        showToast('success', 'Inquiry deleted');
        fetchInquiries();
        fetchStats();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to delete inquiry');
    }
  };

  // Handle Property Featured Toggle
  const handleToggleFeatured = async (propertyId) => {
    try {
      const res = await togglePropertyFeatured(propertyId);
      if (res.success) {
        showToast('success', 'Property featured status updated');
        fetchProperties();
        fetchStats();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to toggle featured');
    }
  };

  // Handle Property Deletion
  const handleDeleteProperty = async (propertyId, title) => {
    if (!window.confirm(`Delete property "${title}"? This cannot be undone.`)) return;
    try {
      const res = await deletePropertyAdmin(propertyId);
      if (res.success) {
        showToast('success', `Property "${title}" deleted`);
        fetchProperties();
        fetchStats();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to delete property');
    }
  };

  // Handle Password Change
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('error', 'New password and confirmation do not match');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast('error', 'Password must be at least 6 characters long');
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await changeAdminPassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      if (res.success) {
        showToast('success', 'Admin password changed successfully!');
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to update password. Check current password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  // Handle direct sign-in from Admin Portal
  const handleAdminSignIn = async (e) => {
    e.preventDefault();
    setAdminLoginError('');
    setAdminLoginLoading(true);

    try {
      const res = await api.post('/api/auth/login', {
        email: adminLoginForm.email.trim(),
        password: adminLoginForm.password
      });

      const user = res.data?.user;
      const token = res.data?.token || res.data?.jwt;

      if (!user) {
        throw new Error('Authentication failed: user profile not found.');
      }

      if (user.role !== 'admin') {
        throw new Error('Access Denied: This account does not possess administrator privileges.');
      }

      login({ user, token });
      showToast('success', `Welcome back, ${user.name || 'Administrator'}!`);
    } catch (err) {
      let msg = 'Invalid administrator credentials.';
      if (err.response?.data?.error) {
        msg = err.response.data.error;
      } else if (err.response?.data?.message) {
        msg = err.response.data.message;
      } else if (err.message) {
        msg = err.message;
      }
      setAdminLoginError(msg);
    } finally {
      setAdminLoginLoading(false);
    }
  };

  // Non-admin / Unauthorized View: Dedicated Secure Admin Portal Sign-In
  if (!isAuthenticated || currentUser?.role !== 'admin') {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 16px',
        backgroundColor: '#0a0e17',
        backgroundImage: 'radial-gradient(circle at 50% 20%, rgba(0, 108, 106, 0.15) 0%, transparent 60%)',
        position: 'relative'
      }}>
        <div style={{
          maxWidth: '440px',
          width: '100%',
          backgroundColor: '#121824',
          borderRadius: '20px',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.08)',
          padding: '40px 36px',
          color: '#ffffff',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Subtle Top Gold Accent Line */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, var(--primary, #006c6a), var(--gold, #c9a063), var(--primary, #006c6a))'
          }} />

          {/* Shield Emblem */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '56px',
            height: '56px',
            borderRadius: '14px',
            backgroundColor: 'rgba(201, 160, 99, 0.12)',
            border: '1px solid rgba(201, 160, 99, 0.3)',
            color: 'var(--gold, #c9a063)',
            margin: '0 auto 20px'
          }}>
            <Shield size={28} strokeWidth={2.2} />
          </div>

          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <h1 style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '26px',
              fontWeight: 700,
              color: '#ffffff',
              marginBottom: '8px'
            }}>
              Admin Portal
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: '1.5', margin: 0 }}>
              Authorized Administrator Command Center. Sign in with administrative credentials.
            </p>
          </div>

          {/* Current Session Conflict Banner (if logged in as non-admin) */}
          {isAuthenticated && currentUser?.role !== 'admin' && (
            <div style={{
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '10px',
              padding: '12px 14px',
              marginBottom: '20px',
              fontSize: '12px',
              color: '#fca5a5',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                <AlertCircle size={15} style={{ color: '#ef4444', flexShrink: 0 }} />
                <span>Non-Admin Account Detected</span>
              </div>
              <p style={{ margin: 0, color: '#f87171' }}>
                You are currently signed in as <strong>{currentUser.name}</strong> ({currentUser.role}). This portal requires administrator privileges.
              </p>
              <button
                type="button"
                onClick={logout}
                style={{
                  alignSelf: 'flex-start',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#ffffff',
                  fontSize: '12px',
                  fontWeight: 700,
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  marginTop: '4px'
                }}
              >
                Sign Out of Current Account
              </button>
            </div>
          )}

          {/* Error Message */}
          {adminLoginError && (
            <div style={{
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '10px',
              padding: '12px 14px',
              marginBottom: '20px',
              fontSize: '13px',
              color: '#fca5a5',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <AlertCircle size={16} style={{ color: '#ef4444', flexShrink: 0 }} />
              <span>{adminLoginError}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleAdminSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                Administrator Email
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="email"
                  required
                  placeholder="admin@estate.com"
                  value={adminLoginForm.email}
                  onChange={(e) => setAdminLoginForm(prev => ({ ...prev, email: e.target.value }))}
                  style={{
                    width: '100%',
                    backgroundColor: '#0b0f17',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '10px',
                    padding: '12px 14px 12px 42px',
                    color: '#ffffff',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--gold, #c9a063)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)'}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                Administrator Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type={showAdminLoginPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={adminLoginForm.password}
                  onChange={(e) => setAdminLoginForm(prev => ({ ...prev, password: e.target.value }))}
                  style={{
                    width: '100%',
                    backgroundColor: '#0b0f17',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '10px',
                    padding: '12px 42px 12px 42px',
                    color: '#ffffff',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--gold, #c9a063)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)'}
                />
                <button
                  type="button"
                  onClick={() => setShowAdminLoginPassword(prev => !prev)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  aria-label={showAdminLoginPassword ? 'Hide password' : 'Show password'}
                >
                  {showAdminLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={adminLoginLoading}
              style={{
                marginTop: '8px',
                width: '100%',
                padding: '13px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: 'var(--primary, #006c6a)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '14px',
                cursor: adminLoginLoading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(0, 108, 106, 0.4)',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => {
                if (!adminLoginLoading) e.currentTarget.style.backgroundColor = 'var(--primary-hover, #005352)';
              }}
              onMouseOut={(e) => {
                if (!adminLoginLoading) e.currentTarget.style.backgroundColor = 'var(--primary, #006c6a)';
              }}
            >
              {adminLoginLoading ? (
                <>
                  <RefreshCw size={16} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Admin Portal</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Footer Back link */}
          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <Link
              to="/"
              style={{
                fontSize: '12px',
                color: '#64748b',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'color 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.color = '#cbd5e1'}
              onMouseOut={(e) => e.currentTarget.style.color = '#64748b'}
            >
              <span>← Return to Public Website</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = stats?.agents?.pending || agents.filter(a => a.status === 'pending').length;
  const newInquiriesCount = stats?.inquiries?.newCount || inquiries.filter(i => i.status === 'new').length;

  // Categorized Navigation Sections
  const NAV_SECTIONS = [
    {
      group: 'OPERATIONS',
      items: [
        { id: 'overview', label: 'Overview', icon: Shield },
        { id: 'agents', label: 'Agent Management', icon: UserCheck, badge: pendingCount > 0 ? pendingCount : null, badgeColor: '#f59e0b' },
        { id: 'users', label: 'User Directory', icon: Users },
        { id: 'inquiries', label: 'Inquiries & Leads', icon: MessageSquare, badge: newInquiriesCount > 0 ? newInquiriesCount : null, badgeColor: '#3b82f6' },
        { id: 'properties', label: 'Listings Moderation', icon: Building }
      ]
    },
    {
      group: 'PLATFORM MANAGEMENT',
      items: [
        { id: 'profile', label: 'Admin Profile & Photo', icon: Camera },
        { id: 'settings', label: 'Site Settings & Info', icon: Globe },
        { id: 'security', label: 'Security & Access', icon: Lock }
      ]
    }
  ];

  const currentTabMeta = NAV_SECTIONS.flatMap(s => s.items).find(i => i.id === activeTab) || { label: 'Command Center', icon: Shield };
  const CurrentTabIcon = currentTabMeta.icon;

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: 'var(--font-sans)',
      position: 'relative',
      overflowX: 'hidden'
    }}>
      {/* Toast Notification Banner */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 20px',
          borderRadius: '12px',
          boxShadow: '0 12px 30px rgba(0,0,0,0.18)',
          backgroundColor: notification.type === 'success' ? '#10b981' : '#ef4444',
          color: '#ffffff',
          fontWeight: 600,
          fontSize: '14px',
          animation: 'fadeIn 0.2s ease'
        }}>
          {notification.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Mobile Backdrop Overlay */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(11, 15, 23, 0.7)',
            backdropFilter: 'blur(4px)',
            zIndex: 9998
          }}
        />
      )}

      {/* ===================== EXECUTIVE LEFT SIDEBAR ===================== */}
      <aside
        style={{
          width: sidebarCollapsed ? '80px' : '270px',
          backgroundColor: '#0b0f17',
          color: '#ffffff',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 9999,
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.25s ease',
          backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(0, 108, 106, 0.22) 0%, transparent 65%)',
          flexShrink: 0
        }}
        className={`admin-sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`}
      >
        {/* Desktop Collapse / Expand Toggle on Border Seam */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          style={{
            position: 'absolute',
            top: '22px',
            right: '-13px',
            width: '26px',
            height: '26px',
            borderRadius: '50%',
            backgroundColor: '#0b0f17',
            border: '1px solid rgba(201, 160, 99, 0.45)',
            color: '#e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 10001,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.45)',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            padding: 0
          }}
          className="desktop-collapse-btn"
          title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = '#1e293b';
            e.currentTarget.style.color = 'var(--gold, #c9a063)';
            e.currentTarget.style.borderColor = 'var(--gold, #c9a063)';
            e.currentTarget.style.transform = 'scale(1.1)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = '#0b0f17';
            e.currentTarget.style.color = '#e2e8f0';
            e.currentTarget.style.borderColor = 'rgba(201, 160, 99, 0.45)';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Sidebar Header: Brand Emblem & Title (No Public Site link) */}
        <div
          onClick={() => {
            if (sidebarCollapsed) {
              setSidebarCollapsed(false);
            } else {
              setActiveTab('overview');
            }
          }}
          style={{
            padding: sidebarCollapsed ? '20px 14px' : '22px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
            borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
            cursor: 'pointer',
            userSelect: 'none'
          }}
          title={sidebarCollapsed ? 'Click to expand sidebar' : 'Admin Command Center (Overview)'}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            minWidth: 0,
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
            width: sidebarCollapsed ? '100%' : 'auto'
          }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: 'var(--primary-glow, rgba(0, 108, 106, 0.3))',
              border: '1px solid rgba(201, 160, 99, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--gold, #c9a063)',
              flexShrink: 0
            }}>
              <Shield size={20} strokeWidth={2.4} />
            </div>

            {!sidebarCollapsed && (
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <span style={{
                  fontSize: '15px',
                  fontWeight: 800,
                  color: '#ffffff',
                  lineHeight: 1.2,
                  letterSpacing: '0.4px'
                }}>
                  ADMIN CONSOLE
                </span>
                <span style={{
                  fontSize: '9.5px',
                  fontWeight: 800,
                  color: 'var(--gold, #c9a063)',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  marginTop: '2px'
                }}>
                  COMMAND CENTER
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Categories */}
        <div style={{
          flexGrow: 1,
          overflowY: 'auto',
          padding: sidebarCollapsed ? '16px 8px' : '20px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }} className="hide-scrollbar">
          {NAV_SECTIONS.map((section, sIdx) => (
            <div key={sIdx}>
              {!sidebarCollapsed && (
                <div style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  color: '#64748b',
                  letterSpacing: '1.2px',
                  textTransform: 'uppercase',
                  padding: '0 12px 10px',
                  userSelect: 'none'
                }}>
                  {section.group}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {section.items.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileSidebarOpen(false);
                      }}
                      title={sidebarCollapsed ? tab.label : undefined}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: sidebarCollapsed ? 'center' : 'space-between',
                        width: '100%',
                        padding: sidebarCollapsed ? '12px 0' : '10px 14px',
                        borderRadius: '10px',
                        border: isActive ? '1px solid rgba(201, 160, 99, 0.35)' : '1px solid transparent',
                        background: isActive
                          ? 'linear-gradient(90deg, rgba(0, 108, 106, 0.25) 0%, rgba(201, 160, 99, 0.1) 100%)'
                          : 'transparent',
                        color: isActive ? '#ffffff' : '#94a3b8',
                        fontWeight: isActive ? 700 : 500,
                        fontSize: '13.5px',
                        cursor: 'pointer',
                        textAlign: 'left',
                        position: 'relative',
                        transition: 'all 0.18s ease'
                      }}
                      onMouseOver={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                          e.currentTarget.style.color = '#ffffff';
                        }
                      }}
                      onMouseOut={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.color = '#94a3b8';
                        }
                      }}
                    >
                      {/* Active Left Indicator Bar */}
                      {isActive && (
                        <span style={{
                          position: 'absolute',
                          left: 0,
                          top: '6px',
                          bottom: '6px',
                          width: '3.5px',
                          borderRadius: '0 4px 4px 0',
                          backgroundColor: 'var(--gold, #c9a063)'
                        }} />
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Icon size={18} style={{ color: isActive ? 'var(--gold, #c9a063)' : '#94a3b8', flexShrink: 0 }} />
                        {!sidebarCollapsed && <span>{tab.label}</span>}
                      </div>

                      {!sidebarCollapsed && tab.badge && (
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '10px',
                          backgroundColor: tab.badgeColor,
                          color: '#ffffff',
                          fontSize: '10.5px',
                          fontWeight: 800,
                          boxShadow: `0 2px 8px ${tab.badgeColor}40`
                        }}>
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Footer: Admin Profile & Actions */}
        <div style={{
          padding: sidebarCollapsed ? '16px 8px' : '16px',
          borderTop: '1px solid rgba(255, 255, 255, 0.07)',
          backgroundColor: 'rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {!sidebarCollapsed ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '6px 8px',
              borderRadius: '10px',
              backgroundColor: 'rgba(255, 255, 255, 0.03)'
            }}>
              <div
                onClick={() => setActiveTab('profile')}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  backgroundColor: 'var(--primary, #c9a063)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '14px',
                  flexShrink: 0,
                  cursor: 'pointer',
                  border: '1.5px solid rgba(201, 160, 99, 0.4)'
                }}
                title="Edit Admin Profile & Photo"
              >
                {currentUser?.photo ? (
                  <img src={currentUser.photo} alt={currentUser.name || 'Admin'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  (currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A')
                )}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {currentUser?.name || 'Administrator'}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--gold, #c9a063)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  SUPER ADMIN
                </div>
              </div>
            </div>
          ) : (
            <div
              onClick={() => setActiveTab('profile')}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                overflow: 'hidden',
                backgroundColor: 'var(--primary, #c9a063)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '14px',
                margin: '0 auto',
                cursor: 'pointer'
              }}
              title="Admin Profile"
            >
              {currentUser?.photo ? (
                <img src={currentUser.photo} alt="Admin" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                'A'
              )}
            </div>
          )}

          {/* Quick Actions Row */}
          <div style={{
            display: 'flex',
            gap: '8px',
            justifyContent: sidebarCollapsed ? 'center' : 'space-between'
          }}>
            <Link
              to="/"
              style={{
                flex: sidebarCollapsed ? 'none' : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#cbd5e1',
                fontSize: '12px',
                fontWeight: 600,
                textDecoration: 'none',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)')}
              title="Return to Public Website"
            >
              <ExternalLink size={14} />
              {!sidebarCollapsed && <span>Public Site</span>}
            </Link>

            <button
              onClick={handleLogout}
              style={{
                flex: sidebarCollapsed ? 'none' : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px',
                borderRadius: '8px',
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                color: '#f87171',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#ef4444';
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.12)';
                e.currentTarget.style.color = '#f87171';
              }}
              title="Sign Out of Admin Portal"
            >
              <LogOut size={14} />
              {!sidebarCollapsed && <span>Log Out</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* ===================== MAIN RIGHT WORKSPACE ===================== */}
      <div style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflowY: 'auto',
        backgroundColor: '#f8fafc'
      }}>
        {/* Top Header Bar */}
        <header className="admin-topbar">
          {/* Left: Mobile Toggle & Page Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="mobile-hamburger-btn"
              aria-label="Open Navigation"
            >
              <Menu size={20} />
            </button>

            <div style={{ minWidth: 0 }}>
              <div className="admin-topbar-breadcrumb">
                <span>Console</span>
                <span>/</span>
                <span style={{ color: 'var(--primary, #006c6a)' }}>{currentTabMeta.label}</span>
              </div>
              <h2 className="admin-topbar-title">
                <CurrentTabIcon size={20} style={{ color: 'var(--primary, #006c6a)', flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {currentTabMeta.label}
                </span>
              </h2>
            </div>
          </div>

          {/* Right: Quick Global Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            <div className="desktop-status-pill">
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
              <span>Live Console</span>
            </div>

            <button
              onClick={() => setIsAddAgentOpen(true)}
              className="topbar-onboard-btn"
              title="Onboard New Agent"
            >
              <UserPlus size={15} />
              <span>+ Onboard Agent</span>
            </button>

            <div
              onClick={() => setActiveTab('profile')}
              className="topbar-avatar-btn"
              title="Admin Profile Settings"
            >
              {currentUser?.photo ? (
                <img src={currentUser.photo} alt={currentUser.name || 'Admin'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                (currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A')
              )}
            </div>
          </div>
        </header>

        {/* Content Body Container */}
        <main className="admin-content-main">

        {/* ===================== TAB 1: OVERVIEW ===================== */}
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <AdminSectionHeader
              badge="Operations & Telemetry"
              badgeIcon={Shield}
              badgeColor="var(--gold, #c9a063)"
              badgeBg="rgba(201, 160, 99, 0.12)"
              title="Executive Command Center"
              subtitle="Real-time platform metrics, agent approval telemetry, and active administrative action items."
              actions={
                <>
                  <div className="admin-header-pill" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#059669', borderColor: 'rgba(16, 185, 129, 0.25)' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
                    <span>Live Operational</span>
                  </div>
                  <button
                    onClick={refreshActiveTabData}
                    disabled={loading}
                    title="Refresh Data"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      color: '#475569',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                  </button>
                </>
              }
            />
            
            {/* Pending Approvals Alert Banner */}
            {pendingCount > 0 && (
              <div style={{
                backgroundColor: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: '14px',
                padding: '18px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <AlertCircle size={22} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#92400e', margin: 0 }}>
                      {pendingCount} Agent Application{pendingCount > 1 ? 's' : ''} Awaiting Approval
                    </h3>
                    <p style={{ fontSize: '13px', color: '#b45309', margin: '2px 0 0' }}>
                      Review candidate licenses, agency affiliations, and verify credentials to feature them publicly.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setAgentFilterStatus('pending');
                    setActiveTab('agents');
                  }}
                  style={{
                    backgroundColor: '#d97706',
                    color: '#ffffff',
                    border: 'none',
                    padding: '8px 18px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer'
                  }}
                >
                  Review Applications &rarr;
                </button>
              </div>
            )}

            {/* KPI Metric Cards Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '20px'
            }}>
              {[
                { title: 'Total Registered Users', value: stats?.users?.total ?? 0, sub: `${stats?.users?.buyers ?? 0} Buyers · ${stats?.users?.agents ?? 0} Agents`, icon: Users, color: '#3b82f6' },
                { title: 'Properties Listed', value: stats?.properties?.total ?? 0, sub: `${stats?.properties?.forSale ?? 0} For Sale · ${stats?.properties?.forRent ?? 0} For Rent`, icon: Building, color: '#10b981' },
                { title: 'Pending Agent Approvals', value: pendingCount, sub: `${stats?.agents?.approved ?? 0} Active Agents`, icon: UserCheck, color: '#f59e0b' },
                { title: 'Inquiries & Leads', value: stats?.inquiries?.total ?? 0, sub: `${stats?.inquiries?.newsletter ?? 0} VIP Registry · ${stats?.inquiries?.general ?? 0} Contact · ${stats?.inquiries?.property ?? 0} Property`, icon: MessageSquare, color: '#8b5cf6' }
              ].map((kpi, idx) => {
                const Icon = kpi.icon;
                return (
                  <div key={idx} style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '14px',
                    padding: '24px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>{kpi.title}</span>
                      <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: `${kpi.color}15`, color: kpi.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon size={20} />
                      </div>
                    </div>
                    <div style={{ marginTop: '16px' }}>
                      <div style={{ fontSize: '32px', fontWeight: 800, color: '#0f172a' }}>{kpi.value}</div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>{kpi.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Actions & Recent Activity Two-Column Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '24px' }}>
              
              {/* Column 1: Recent Inquiries */}
              <div style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '24px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                    Recent Inquiries & Contact Forms
                  </h3>
                  <button
                    onClick={() => setActiveTab('inquiries')}
                    style={{ fontSize: '12px', color: 'var(--primary, #c9a063)', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    View All &rarr;
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(stats?.recentInquiries || inquiries.slice(0, 5)).map((inq) => (
                    <div key={inq._id} style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '13px', color: '#0f172a' }}>{inq.name}</span>
                          <span style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            padding: '2px 6px',
                            borderRadius: '4px',
                            backgroundColor: inq.inquiryType === 'general' ? '#dbeafe' : inq.inquiryType === 'newsletter' ? '#ecfdf5' : '#fef3c7',
                            color: inq.inquiryType === 'general' ? '#1d4ed8' : inq.inquiryType === 'newsletter' ? '#047857' : '#b45309',
                            border: inq.inquiryType === 'newsletter' ? '1px solid rgba(16, 185, 129, 0.3)' : 'none',
                            textTransform: 'uppercase'
                          }}>
                            {inq.inquiryType === 'general' ? 'Contact Us' : inq.inquiryType === 'newsletter' ? 'VIP Registry' : 'Property'}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>
                          {inq.subject || inq.message?.slice(0, 45) + '...'}
                        </div>
                      </div>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '12px',
                        backgroundColor: inq.status === 'new' ? '#fee2e2' : '#dcfce7',
                        color: inq.status === 'new' ? '#dc2626' : '#15803d'
                      }}>
                        {inq.status?.toUpperCase()}
                      </span>
                    </div>
                  ))}
                  {(stats?.recentInquiries?.length === 0 && inquiries.length === 0) && (
                    <div style={{ textAlign: 'center', color: '#94a3b8', padding: '24px', fontSize: '13px' }}>
                      No inquiries received yet.
                    </div>
                  )}
                </div>
              </div>

              {/* Column 2: Agent Approval Queue Preview */}
              <div style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '24px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                    Recent Agent Applications
                  </h3>
                  <button
                    onClick={() => setActiveTab('agents')}
                    style={{ fontSize: '12px', color: 'var(--primary, #c9a063)', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    Manage Agents &rarr;
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(stats?.recentAgents || agents.slice(0, 5)).map((ag) => (
                    <div key={ag._id} style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                          src={ag.photo || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=100&q=80'}
                          alt={ag.name}
                          style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '13px', color: '#0f172a' }}>{ag.name}</div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>{ag.agency}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '12px',
                          backgroundColor: ag.status === 'approved' ? '#dcfce7' : ag.status === 'pending' ? '#fef3c7' : '#fee2e2',
                          color: ag.status === 'approved' ? '#15803d' : ag.status === 'pending' ? '#b45309' : '#dc2626'
                        }}>
                          {(ag.status || 'approved').toUpperCase()}
                        </span>
                        {ag.status === 'pending' && (
                          <button
                            onClick={() => handleAgentStatusUpdate(ag._id, 'approved')}
                            style={{
                              backgroundColor: '#10b981',
                              color: '#ffffff',
                              border: 'none',
                              padding: '4px 10px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            Approve
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ===================== TAB 2: AGENT APPROVALS & PROFILES ===================== */}
        {activeTab === 'agents' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <AdminSectionHeader
              badge="Agent Directory & Licensing"
              badgeIcon={UserCheck}
              badgeColor="var(--gold, #c9a063)"
              badgeBg="rgba(201, 160, 99, 0.12)"
              title="Agent Approvals & Management"
              subtitle="Review broker applications, verify license credentials, and onboard authorized luxury real estate advisors."
              actions={
                <>
                  {pendingCount > 0 && (
                    <div className="admin-header-pill" style={{ backgroundColor: 'rgba(245, 158, 11, 0.12)', color: '#d97706', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#f59e0b', display: 'inline-block' }} />
                      <span>{pendingCount} Pending Review</span>
                    </div>
                  )}
                  <div className="admin-header-pill" style={{ backgroundColor: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' }}>
                    <span>{agents.length} Total Agents</span>
                  </div>
                  <button
                    onClick={() => setIsAddAgentOpen(true)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--primary, #006c6a)',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      boxShadow: '0 2px 6px rgba(0, 108, 106, 0.2)'
                    }}
                  >
                    <UserPlus size={14} />
                    <span>+ Onboard Agent</span>
                  </button>
                  <button
                    onClick={refreshActiveTabData}
                    disabled={loading}
                    title="Refresh Data"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      color: '#475569',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                  </button>
                </>
              }
            />
            
            {/* Header Controls */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              backgroundColor: '#ffffff',
              padding: '16px 20px',
              borderRadius: '14px',
              border: '1px solid #e2e8f0'
            }}>
              {/* Filter Pills */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { id: 'all', label: 'All Agents' },
                  { id: 'pending', label: 'Pending Approvals', count: pendingCount },
                  { id: 'approved', label: 'Approved' },
                  { id: 'rejected', label: 'Rejected' },
                  { id: 'suspended', label: 'Suspended' }
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setAgentFilterStatus(st.id)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: agentFilterStatus === st.id ? '1px solid var(--primary, #c9a063)' : '1px solid #e2e8f0',
                      backgroundColor: agentFilterStatus === st.id ? 'rgba(201, 160, 99, 0.12)' : '#ffffff',
                      color: agentFilterStatus === st.id ? 'var(--primary, #c9a063)' : '#475569',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <span>{st.label}</span>
                    {st.count !== undefined && st.count > 0 && (
                      <span style={{ backgroundColor: '#f59e0b', color: '#ffffff', padding: '1px 6px', borderRadius: '10px', fontSize: '11px', fontWeight: 800 }}>
                        {st.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Right: Search Box & Add Agent Button */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', width: '240px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="text"
                    placeholder="Search agent, email, agency..."
                    value={agentSearch}
                    onChange={(e) => setAgentSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px 8px 34px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>
                <button
                  onClick={() => setIsAddAgentOpen(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--primary, #c9a063)',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(201, 160, 99, 0.3)',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <UserPlus size={15} />
                  <span>Add New Agent</span>
                </button>
              </div>
            </div>

            {/* Agents Table */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontWeight: 700 }}>
                      <th style={{ padding: '14px 20px' }}>Agent Details</th>
                      <th style={{ padding: '14px 20px' }}>Agency & Experience</th>
                      <th style={{ padding: '14px 20px' }}>Contact</th>
                      <th style={{ padding: '14px 20px' }}>Listings</th>
                      <th style={{ padding: '14px 20px' }}>Status</th>
                      <th style={{ padding: '14px 20px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agents.map((ag) => {
                      const status = ag.status || 'approved';
                      return (
                        <tr key={ag._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <img
                                src={ag.photo || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80'}
                                alt={ag.name}
                                style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }}
                              />
                              <div>
                                <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '14px' }}>{ag.name}</div>
                                <div style={{ color: '#64748b', fontSize: '12px' }}>{ag.email}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                              <span style={{
                                fontSize: '10px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                backgroundColor: ag.agentType === 'business_owner' ? 'rgba(201, 160, 99, 0.15)' : ag.agentType === 'freelancer' ? '#e0f2fe' : '#f1f5f9',
                                color: ag.agentType === 'business_owner' ? 'var(--primary, #c9a063)' : ag.agentType === 'freelancer' ? '#0369a1' : '#475569'
                              }}>
                                {ag.agentType === 'business_owner' ? '🏢 Business Owner' : ag.agentType === 'freelancer' ? '💼 Freelancer' : '🤝 Broker'}
                              </span>
                            </div>
                            <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '13px' }}>
                              {ag.agentType === 'broker' ? (ag.companyName || ag.agency) : (ag.businessName || ag.agency)}
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                              {ag.yearsOfExperience || 0} yrs exp • {ag.city || ag.country || 'Global'}
                            </div>
                            {ag.licenseNumber && (
                              <div style={{ fontSize: '11px', color: '#15803d', fontWeight: 600, marginTop: '2px' }}>
                                Lic: {ag.licenseNumber}
                              </div>
                            )}
                            {(ag.taxId || ag.panNumber) && (
                              <div style={{ fontSize: '11px', color: '#64748b' }}>
                                Tax: {ag.taxId || ag.panNumber}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155' }}>
                              <Phone size={13} style={{ color: '#94a3b8' }} />
                              <span>{ag.phone}</span>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <span style={{ fontWeight: 700, color: 'var(--primary, #c9a063)' }}>
                              {ag.listings?.length || 0} Properties
                            </span>
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <span style={{
                              display: 'inline-block',
                              fontSize: '11px',
                              fontWeight: 800,
                              padding: '4px 10px',
                              borderRadius: '20px',
                              backgroundColor: status === 'approved' ? '#dcfce7' : status === 'pending' ? '#fef3c7' : '#fee2e2',
                              color: status === 'approved' ? '#15803d' : status === 'pending' ? '#b45309' : '#dc2626'
                            }}>
                              {status.toUpperCase()}
                            </span>
                          </td>
                          <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                              {status !== 'approved' && (
                                <button
                                  onClick={() => handleAgentStatusUpdate(ag._id, 'approved')}
                                  title="Approve Agent"
                                  style={{
                                    backgroundColor: '#10b981',
                                    color: '#ffffff',
                                    border: 'none',
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                    fontWeight: 700,
                                    fontSize: '12px',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Approve
                                </button>
                              )}
                              {status === 'pending' && (
                                <button
                                  onClick={() => handleAgentStatusUpdate(ag._id, 'rejected')}
                                  title="Reject Agent"
                                  style={{
                                    backgroundColor: '#ef4444',
                                    color: '#ffffff',
                                    border: 'none',
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                    fontWeight: 700,
                                    fontSize: '12px',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Reject
                                </button>
                              )}
                              {status === 'approved' && (
                                <button
                                  onClick={() => handleAgentStatusUpdate(ag._id, 'suspended')}
                                  title="Suspend Agent"
                                  style={{
                                    backgroundColor: '#f1f5f9',
                                    color: '#64748b',
                                    border: '1px solid #cbd5e1',
                                    padding: '6px 10px',
                                    borderRadius: '6px',
                                    fontWeight: 600,
                                    fontSize: '12px',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Suspend
                                </button>
                              )}
                              <button
                                onClick={() => setEditingAgent({ ...ag })}
                                title="Edit Agent Details"
                                style={{
                                  backgroundColor: '#f8fafc',
                                  color: 'var(--primary, #c9a063)',
                                  border: '1px solid #e2e8f0',
                                  padding: '6px 10px',
                                  borderRadius: '6px',
                                  fontWeight: 600,
                                  fontSize: '12px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <Edit size={13} />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={() => handleDeleteAgent(ag._id, ag.name)}
                                title="Delete Agent & Listings from MongoDB Atlas"
                                style={{
                                  backgroundColor: '#fff1f2',
                                  color: '#e11d48',
                                  border: '1px solid #fecdd3',
                                  padding: '6px 10px',
                                  borderRadius: '6px',
                                  fontWeight: 600,
                                  fontSize: '12px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <Trash2 size={13} />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {agents.length === 0 && (
                      <tr>
                        <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                          No agents found matching this criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ===================== TAB 3: USER MANAGEMENT ===================== */}
        {activeTab === 'users' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <AdminSectionHeader
              badge="Directory & Access Control"
              badgeIcon={Users}
              badgeColor="#3b82f6"
              badgeBg="rgba(59, 130, 246, 0.12)"
              title="User & Client Directory"
              subtitle="Inspect registered buyer and client accounts, enforce role privileges, and oversee platform security."
              actions={
                <>
                  <div className="admin-header-pill" style={{ backgroundColor: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' }}>
                    <span>{users.length} Registered Accounts</span>
                  </div>
                  <div className="admin-header-pill" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#2563eb', borderColor: 'rgba(59, 130, 246, 0.25)' }}>
                    <span>{users.filter(u => u.role === 'buyer').length} Buyers</span>
                  </div>
                  <button
                    onClick={refreshActiveTabData}
                    disabled={loading}
                    title="Refresh Data"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      color: '#475569',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                  </button>
                </>
              }
            />
            
            {/* Filter Controls */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              backgroundColor: '#ffffff',
              padding: '16px 20px',
              borderRadius: '14px',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                {['all', 'buyer', 'agent', 'admin'].map((role) => (
                  <button
                    key={role}
                    onClick={() => setUserFilterRole(role)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: userFilterRole === role ? '1px solid var(--primary, #c9a063)' : '1px solid #e2e8f0',
                      backgroundColor: userFilterRole === role ? 'rgba(201, 160, 99, 0.12)' : '#ffffff',
                      color: userFilterRole === role ? 'var(--primary, #c9a063)' : '#475569',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                      textTransform: 'capitalize'
                    }}
                  >
                    {role === 'all' ? 'All Roles' : `${role}s`}
                  </button>
                ))}
              </div>

              <div style={{ position: 'relative', width: '260px' }}>
                <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Search user, email, city..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px 8px 34px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Users Table */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontWeight: 700 }}>
                      <th style={{ padding: '14px 20px' }}>User</th>
                      <th style={{ padding: '14px 20px' }}>Role</th>
                      <th style={{ padding: '14px 20px' }}>Location</th>
                      <th style={{ padding: '14px 20px' }}>Status</th>
                      <th style={{ padding: '14px 20px' }}>Registered</th>
                      <th style={{ padding: '14px 20px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '50%',
                              backgroundColor: u.role === 'admin' ? '#3b82f6' : u.role === 'agent' ? '#10b981' : 'var(--primary, #c9a063)',
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '14px',
                              overflow: 'hidden'
                            }}>
                              {u.photo ? (
                                <img src={u.photo} alt={u.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              ) : (
                                u.name ? u.name.charAt(0).toUpperCase() : 'U'
                              )}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, color: '#0f172a' }}>{u.name}</div>
                              <div style={{ color: '#64748b', fontSize: '12px' }}>{u.email}</div>
                              {u.phone && <div style={{ color: '#94a3b8', fontSize: '11px' }}>{u.phone}</div>}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <span style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            padding: '3px 10px',
                            borderRadius: '12px',
                            backgroundColor: u.role === 'admin' ? '#dbeafe' : u.role === 'agent' ? '#dcfce7' : '#f1f5f9',
                            color: u.role === 'admin' ? '#1d4ed8' : u.role === 'agent' ? '#15803d' : '#475569',
                            textTransform: 'uppercase'
                          }}>
                            {u.role}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px', color: '#475569' }}>
                          {u.city || u.country ? (
                            <span>{[u.city, u.state, u.country].filter(Boolean).join(', ')}</span>
                          ) : (
                            <span style={{ color: '#cbd5e1' }}>Not specified</span>
                          )}
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <span style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: '12px',
                            backgroundColor: (u.status || 'active') === 'active' ? '#dcfce7' : '#fee2e2',
                            color: (u.status || 'active') === 'active' ? '#15803d' : '#dc2626'
                          }}>
                            {(u.status || 'active').toUpperCase()}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '12px' }}>
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                            <button
                              onClick={() => setEditingUser({ ...u })}
                              style={{
                                backgroundColor: '#f8fafc',
                                color: 'var(--primary, #c9a063)',
                                border: '1px solid #e2e8f0',
                                padding: '6px 12px',
                                borderRadius: '6px',
                                fontWeight: 600,
                                fontSize: '12px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <Edit size={12} />
                              <span>Edit</span>
                            </button>
                            {u.role !== 'admin' && (
                              <button
                                onClick={() => handleDeleteUser(u._id, u.name)}
                                style={{
                                  backgroundColor: '#fff1f2',
                                  color: '#e11d48',
                                  border: '1px solid #fecdd3',
                                  padding: '6px 10px',
                                  borderRadius: '6px',
                                  fontWeight: 600,
                                  fontSize: '12px',
                                  cursor: 'pointer'
                                }}
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ===================== TAB 4: INQUIRIES & CONTACT US ===================== */}
        {activeTab === 'inquiries' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <AdminSectionHeader
              badge="Lead & Communication Hub"
              badgeIcon={MessageSquare}
              badgeColor="#8b5cf6"
              badgeBg="rgba(139, 92, 246, 0.12)"
              title="Client Inquiries & Support Leads"
              subtitle="Centralized inbox for public Contact Us messages, VIP portfolio consultations, and property requests."
              actions={
                <>
                  {inquiries.filter(i => !i.resolved).length > 0 && (
                    <div className="admin-header-pill" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#dc2626', borderColor: 'rgba(239, 68, 68, 0.25)' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#ef4444', display: 'inline-block' }} />
                      <span>{inquiries.filter(i => !i.resolved).length} Unresolved Leads</span>
                    </div>
                  )}
                  <div className="admin-header-pill" style={{ backgroundColor: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' }}>
                    <span>{inquiries.length} Total Messages</span>
                  </div>
                  <button
                    onClick={refreshActiveTabData}
                    disabled={loading}
                    title="Refresh Data"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      color: '#475569',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                  </button>
                </>
              }
            />
            
            {/* Filter Bar */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              backgroundColor: '#ffffff',
              padding: '16px 20px',
              borderRadius: '14px',
              border: '1px solid #e2e8f0'
            }}>
              {/* Type Switcher */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { id: 'all', label: 'All Inquiries' },
                  { id: 'newsletter', label: 'VIP Client Registry' },
                  { id: 'general', label: 'Contact Us Forms' },
                  { id: 'property', label: 'Property Inquiries' }
                ].map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setInquiryTypeFilter(type.id)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: inquiryTypeFilter === type.id ? '1px solid var(--primary, #c9a063)' : '1px solid #e2e8f0',
                      backgroundColor: inquiryTypeFilter === type.id ? 'rgba(201, 160, 99, 0.12)' : '#ffffff',
                      color: inquiryTypeFilter === type.id ? 'var(--primary, #c9a063)' : '#475569',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    {type.label}
                  </button>
                ))}
              </div>

              {/* Status Switcher */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>Status:</span>
                <select
                  value={inquiryStatusFilter}
                  onChange={(e) => setInquiryStatusFilter(e.target.value)}
                  style={{
                    padding: '8px 34px 8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '13px',
                    fontWeight: 600,
                    outline: 'none',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            {/* Inquiries Grid / Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {inquiries.map((inq) => (
                <div key={inq._id} style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  padding: '20px 24px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          backgroundColor: inq.inquiryType === 'general' ? '#dbeafe' : inq.inquiryType === 'newsletter' ? '#ecfdf5' : '#fef3c7',
                          color: inq.inquiryType === 'general' ? '#1d4ed8' : inq.inquiryType === 'newsletter' ? '#047857' : '#b45309',
                          border: inq.inquiryType === 'newsletter' ? '1px solid rgba(16, 185, 129, 0.3)' : 'none',
                          textTransform: 'uppercase'
                        }}>
                          {inq.inquiryType === 'general' ? 'Contact Us Message' : inq.inquiryType === 'newsletter' ? 'VIP Client Registry' : 'Property Lead'}
                        </span>
                        <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                          {inq.subject || 'General Inquiry'}
                        </h4>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '6px', fontSize: '13px', color: '#64748b', flexWrap: 'wrap' }}>
                        <span>From: <strong>{inq.name}</strong></span>
                        <a href={`mailto:${inq.email}`} style={{ color: 'var(--primary, #c9a063)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Mail size={13} /> {inq.email}
                        </a>
                        {inq.phone && (
                          <a href={`tel:${inq.phone}`} style={{ color: '#475569', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Phone size={13} /> {inq.phone}
                          </a>
                        )}
                        <span style={{ color: '#94a3b8' }}>{new Date(inq.createdAt).toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Status Changer & Delete */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <select
                        className="select-sm"
                        value={inq.status || 'new'}
                        onChange={(e) => handleInquiryStatusChange(inq._id, e.target.value)}
                        style={{
                          padding: '6px 26px 6px 10px',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: 700,
                          backgroundColor: inq.status === 'new' ? '#fef2f2' : inq.status === 'contacted' ? '#eff6ff' : '#ecfdf5',
                          color: inq.status === 'new' ? '#dc2626' : inq.status === 'contacted' ? '#2563eb' : '#059669',
                          border: '1px solid #cbd5e1',
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="new">● New</option>
                        <option value="contacted">● Contacted</option>
                        <option value="resolved">● Resolved</option>
                        <option value="closed">● Closed</option>
                      </select>

                      <button
                        onClick={() => handleDeleteInquiry(inq._id)}
                        title="Delete Inquiry"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#94a3b8',
                          cursor: 'pointer',
                          padding: '4px'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.color = '#ef4444'}
                        onMouseOut={(e) => e.currentTarget.style.color = '#94a3b8'}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Message Content */}
                  <div style={{
                    backgroundColor: '#f8fafc',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '13px',
                    lineHeight: 1.6,
                    color: '#334155'
                  }}>
                    {inq.message}
                  </div>

                  {/* Attached Property Card (if property inquiry) */}
                  {inq.property && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 14px',
                      backgroundColor: 'rgba(201, 160, 99, 0.08)',
                      borderRadius: '8px',
                      border: '1px solid rgba(201, 160, 99, 0.2)'
                    }}>
                      {inq.property.images?.[0] && (
                        <img
                          src={inq.property.images[0]}
                          alt={inq.property.title}
                          style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }}
                        />
                      )}
                      <div style={{ flexGrow: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '13px', color: '#0f172a' }}>{inq.property.title}</div>
                        <div style={{ fontSize: '12px', color: 'var(--primary, #c9a063)', fontWeight: 700 }}>
                          {formatPrice(inq.property.price, inq.property.type)}
                        </div>
                      </div>
                      <Link
                        to={`/properties/${inq.property._id}`}
                        target="_blank"
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color: 'var(--primary, #c9a063)',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <span>View Listing</span>
                        <ExternalLink size={12} />
                      </Link>
                    </div>
                  )}
                </div>
              ))}

              {inquiries.length === 0 && (
                <div style={{
                  padding: '48px',
                  backgroundColor: '#ffffff',
                  borderRadius: '14px',
                  textAlign: 'center',
                  border: '1px solid #e2e8f0',
                  color: '#94a3b8'
                }}>
                  No inquiries found matching this filter.
                </div>
              )}
            </div>

          </div>
        )}

        {/* ===================== TAB 5: PROPERTIES MODERATION ===================== */}
        {activeTab === 'properties' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <AdminSectionHeader
              badge="Inventory & Catalog Control"
              badgeIcon={Building}
              badgeColor="var(--primary, #006c6a)"
              badgeBg="rgba(0, 108, 106, 0.12)"
              title="Listings Moderation & Catalog"
              subtitle="Monitor luxury listings across global markets, curate featured trophy estates, and manage property assets."
              actions={
                <>
                  <div className="admin-header-pill" style={{ backgroundColor: 'rgba(201, 160, 99, 0.12)', color: 'var(--gold, #c9a063)', borderColor: 'rgba(201, 160, 99, 0.3)' }}>
                    <span>{properties.filter(p => p.featured).length} Featured Trophy</span>
                  </div>
                  <div className="admin-header-pill" style={{ backgroundColor: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' }}>
                    <span>{properties.length} Total Residences</span>
                  </div>
                  <button
                    onClick={refreshActiveTabData}
                    disabled={loading}
                    title="Refresh Data"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      color: '#475569',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                  </button>
                </>
              }
            />
            
            {/* Search Controls */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#ffffff',
              padding: '16px 20px',
              borderRadius: '14px',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                All Platform Properties ({properties.length})
              </div>

              <div style={{ position: 'relative', width: '280px' }}>
                <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Search title, city, country..."
                  value={propertySearch}
                  onChange={(e) => setPropertySearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px 8px 34px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Properties Table */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontWeight: 700 }}>
                      <th style={{ padding: '14px 20px' }}>Property</th>
                      <th style={{ padding: '14px 20px' }}>Price & Type</th>
                      <th style={{ padding: '14px 20px' }}>Agent Info</th>
                      <th style={{ padding: '14px 20px' }}>Featured</th>
                      <th style={{ padding: '14px 20px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.map((prop) => (
                      <tr key={prop._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <img
                              src={prop.images?.[0] || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=120&q=80'}
                              alt={prop.title}
                              style={{ width: '54px', height: '54px', borderRadius: '8px', objectFit: 'cover' }}
                            />
                            <div>
                              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '14px' }}>{prop.title}</div>
                              <div style={{ color: '#64748b', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <MapPin size={12} />
                                <span>{[prop.address?.city, prop.address?.country].filter(Boolean).join(', ')}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <div style={{ fontWeight: 800, color: 'var(--primary, #c9a063)', fontSize: '15px' }}>
                            {formatPrice(prop.price, prop.type)}
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>
                            {prop.propertyType} · For {prop.type}
                          </div>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          {prop.agent ? (
                            <div>
                              <div style={{ fontWeight: 700, color: '#0f172a' }}>{prop.agent.name}</div>
                              <div style={{ fontSize: '12px', color: '#64748b' }}>{prop.agent.agency}</div>
                              <span style={{
                                fontSize: '10px',
                                fontWeight: 800,
                                padding: '2px 6px',
                                borderRadius: '4px',
                                backgroundColor: prop.agent.status === 'approved' ? '#dcfce7' : '#fef3c7',
                                color: prop.agent.status === 'approved' ? '#15803d' : '#b45309'
                              }}>
                                Agent: {(prop.agent.status || 'approved').toUpperCase()}
                              </span>
                            </div>
                          ) : (
                            <span style={{ color: '#cbd5e1' }}>Direct Owner / Unassigned</span>
                          )}
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <button
                            onClick={() => handleToggleFeatured(prop._id)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '6px 12px',
                              borderRadius: '20px',
                              border: prop.featured ? '1px solid #f59e0b' : '1px solid #cbd5e1',
                              backgroundColor: prop.featured ? '#fef3c7' : '#f8fafc',
                              color: prop.featured ? '#d97706' : '#64748b',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            <Star size={13} style={{ fill: prop.featured ? '#f59e0b' : 'none' }} />
                            <span>{prop.featured ? 'Featured' : 'Standard'}</span>
                          </button>
                        </td>
                        <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                            <Link
                              to={`/properties/${prop._id}`}
                              target="_blank"
                              style={{
                                backgroundColor: '#f8fafc',
                                color: '#475569',
                                border: '1px solid #e2e8f0',
                                padding: '6px 10px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: 600,
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <Eye size={12} />
                              <span>View</span>
                            </Link>
                            <button
                              onClick={() => handleDeleteProperty(prop._id, prop.title)}
                              style={{
                                backgroundColor: '#fff1f2',
                                color: '#e11d48',
                                border: '1px solid #fecdd3',
                                padding: '6px 10px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer'
                              }}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ===================== TAB 6: ADMIN PROFILE & PHOTO UPLOAD ===================== */}
        {activeTab === 'profile' && (
          <div style={{ maxWidth: '840px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Header info card */}
            <AdminSectionHeader
              badge="Super Administrator"
              badgeIcon={Shield}
              badgeColor="var(--gold, #c9a063)"
              badgeBg="rgba(201, 160, 99, 0.12)"
              title="Administrator Profile & Official Photo"
              subtitle="Upload your executive administrator photo and manage your public contact and regional location details."
              actions={
                <>
                  <div className="admin-header-pill" style={{ backgroundColor: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' }}>
                    <span>Account: {currentUser?.email || 'admin@estate.com'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('security')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#f1f5f9',
                      color: '#334155',
                      border: '1px solid #cbd5e1',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <Key size={13} />
                    <span>Security & Password</span>
                  </button>
                </>
              }
            />

            {/* Profile Form */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              padding: '28px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <form onSubmit={handleSaveAdminProfile} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* Photo Upload Area */}
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                    Administrator Photo / Avatar
                  </label>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '24px',
                    flexWrap: 'wrap',
                    padding: '20px',
                    backgroundColor: '#f8fafc',
                    borderRadius: '12px',
                    border: '1px dashed #cbd5e1'
                  }}>
                    {/* Live Preview Avatar */}
                    <div style={{ position: 'relative' }}>
                      <div style={{
                        width: '110px',
                        height: '110px',
                        borderRadius: '50%',
                        overflow: 'hidden',
                        border: '3px solid var(--primary, #c9a063)',
                        boxShadow: '0 4px 14px rgba(201, 160, 99, 0.25)',
                        backgroundColor: '#0f172a',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontSize: '36px',
                        fontWeight: 800
                      }}>
                        {adminPhotoPreview ? (
                          <img
                            src={adminPhotoPreview}
                            alt="Admin Preview"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          (adminProfileForm.name ? adminProfileForm.name.charAt(0).toUpperCase() : 'A')
                        )}
                      </div>
                      <div style={{
                        position: 'absolute',
                        bottom: '2px',
                        right: '2px',
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--primary, #c9a063)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
                      }}>
                        <Camera size={16} />
                      </div>
                    </div>

                    {/* Upload Controls */}
                    <div style={{ flex: 1, minWidth: '240px' }}>
                      <div style={{ marginBottom: '10px' }}>
                        <label
                          htmlFor="admin-photo-input"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            backgroundColor: 'var(--primary, #c9a063)',
                            color: '#ffffff',
                            padding: '10px 20px',
                            borderRadius: '8px',
                            fontWeight: 700,
                            fontSize: '13px',
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(201, 160, 99, 0.3)',
                            transition: 'all 0.2s'
                          }}
                        >
                          <Upload size={15} />
                          <span>Choose New Photo</span>
                        </label>
                        <input
                          id="admin-photo-input"
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              setAdminPhotoFile(file);
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                setAdminPhotoPreview(event.target.result);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                        {adminPhotoFile && (
                          <span style={{ marginLeft: '12px', fontSize: '13px', color: '#10b981', fontWeight: 600 }}>
                            ✓ Selected: {adminPhotoFile.name}
                          </span>
                        )}
                      </div>

                      <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 10px 0' }}>
                        Accepts JPG, PNG, WEBP files up to 5MB. Square aspect ratio recommended.
                      </p>

                      {/* Direct URL input fallback */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '12px', color: '#64748b', whiteSpace: 'nowrap' }}>Or Photo URL:</span>
                        <input
                          type="text"
                          placeholder="https://images.unsplash.com/..."
                          value={adminProfileForm.photo}
                          onChange={(e) => {
                            setAdminProfileForm({ ...adminProfileForm, photo: e.target.value });
                            if (!adminPhotoFile) {
                              setAdminPhotoPreview(e.target.value);
                            }
                          }}
                          style={{
                            flex: 1,
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            fontSize: '12px'
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Personal & Contact Details */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Administrator Name
                    </label>
                    <input
                      type="text"
                      required
                      value={adminProfileForm.name}
                      onChange={(e) => setAdminProfileForm({ ...adminProfileForm, name: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Official Phone
                    </label>
                    <input
                      type="text"
                      value={adminProfileForm.phone}
                      onChange={(e) => setAdminProfileForm({ ...adminProfileForm, phone: e.target.value })}
                      placeholder="+1 (212) 555-0199"
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                </div>

                {/* Regional Location Details */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Country
                    </label>
                    <input
                      type="text"
                      value={adminProfileForm.country}
                      onChange={(e) => setAdminProfileForm({ ...adminProfileForm, country: e.target.value })}
                      placeholder="e.g. United States"
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      State / Province
                    </label>
                    <input
                      type="text"
                      value={adminProfileForm.state}
                      onChange={(e) => setAdminProfileForm({ ...adminProfileForm, state: e.target.value })}
                      placeholder="e.g. New York"
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      City
                    </label>
                    <input
                      type="text"
                      value={adminProfileForm.city}
                      onChange={(e) => setAdminProfileForm({ ...adminProfileForm, city: e.target.value })}
                      placeholder="e.g. New York"
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                </div>

                {/* Save Button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                  <button
                    type="submit"
                    disabled={adminProfileLoading}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: 'var(--primary, #c9a063)',
                      color: '#ffffff',
                      border: 'none',
                      padding: '12px 28px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '14px',
                      cursor: adminProfileLoading ? 'not-allowed' : 'pointer',
                      boxShadow: '0 4px 12px rgba(201, 160, 99, 0.3)'
                    }}
                  >
                    <Check size={16} />
                    <span>{adminProfileLoading ? 'Saving Profile...' : 'Save Profile & Photo'}</span>
                  </button>
                </div>
              </form>
            </div>

          </div>
        )}

        {/* ===================== TAB 7: SITE SETTINGS & BASIC DETAILS ===================== */}
        {activeTab === 'settings' && (
          <div style={{ maxWidth: '840px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Header info card */}
            <AdminSectionHeader
              badge="Global Platform Configuration"
              badgeIcon={Globe}
              badgeColor="var(--primary, #006c6a)"
              badgeBg="rgba(0, 108, 106, 0.12)"
              title="Site Settings & Public Branding"
              subtitle="Update official platform branding, concierge headquarters address, customer support telephone, and office hours."
              actions={
                <a
                  href="/contact"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 14px',
                    borderRadius: '8px',
                    backgroundColor: '#f1f5f9',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    textDecoration: 'none',
                    transition: 'all 0.2s'
                  }}
                >
                  <ExternalLink size={13} />
                  <span>Preview Contact Us</span>
                </a>
              }
            />

            {/* Settings Form */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              padding: '28px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <form onSubmit={handleSaveSiteSettings} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Brand & Platform Info */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Website / Brand Name
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.siteName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, siteName: e.target.value })}
                      placeholder="e.g. Estate"
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Brand Tagline
                    </label>
                    <input
                      type="text"
                      value={settingsForm.tagline}
                      onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                      placeholder="e.g. Premium Luxury Real Estate"
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
                    />
                  </div>
                </div>

                {/* Primary Contact Channels */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Official Contact Email (Appears on Footer & Contact Page) *
                    </label>
                    <input
                      type="email"
                      required
                      value={settingsForm.email}
                      onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                      placeholder="contact@estate.com"
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
                    />
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Users will see and mail to this address</span>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Customer Support Phone Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.phone}
                      onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                      placeholder="+1 (212) 555-0199"
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
                    />
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Clickable for callers on web & mobile</span>
                  </div>
                </div>

                {/* Physical Headquarters Address */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Headquarters Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    placeholder="500 Fifth Avenue, 42nd Fl, New York, NY 10110"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
                  />
                </div>

                {/* Regional Geographic Info */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      City
                    </label>
                    <input
                      type="text"
                      value={settingsForm.city}
                      onChange={(e) => setSettingsForm({ ...settingsForm, city: e.target.value })}
                      placeholder="New York"
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      State / Region
                    </label>
                    <input
                      type="text"
                      value={settingsForm.state}
                      onChange={(e) => setSettingsForm({ ...settingsForm, state: e.target.value })}
                      placeholder="NY"
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Country
                    </label>
                    <input
                      type="text"
                      value={settingsForm.country}
                      onChange={(e) => setSettingsForm({ ...settingsForm, country: e.target.value })}
                      placeholder="United States"
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                </div>

                {/* Operating / Office Hours */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Business / Office Operating Hours
                  </label>
                  <input
                    type="text"
                    value={settingsForm.officeHours}
                    onChange={(e) => setSettingsForm({ ...settingsForm, officeHours: e.target.value })}
                    placeholder="Monday – Friday, 9:00 AM – 6:00 PM EST"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
                  />
                  <span style={{ fontSize: '11px', color: '#64748b' }}>Displayed in the contact page sidebar</span>
                </div>

                {/* Save Button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                  <button
                    type="submit"
                    disabled={settingsLoading}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: 'var(--primary, #c9a063)',
                      color: '#ffffff',
                      border: 'none',
                      padding: '12px 28px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '14px',
                      cursor: settingsLoading ? 'not-allowed' : 'pointer',
                      boxShadow: '0 4px 12px rgba(201, 160, 99, 0.3)'
                    }}
                  >
                    <Check size={16} />
                    <span>{settingsLoading ? 'Applying Site Updates...' : 'Apply & Save Site Details'}</span>
                  </button>
                </div>

              </form>
            </div>

          </div>
        )}

        {/* ===================== TAB 8: ADMIN SECURITY & PASSWORD ===================== */}
        {activeTab === 'security' && (
          <div style={{ maxWidth: '840px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <AdminSectionHeader
              badge="System Security & Credentials"
              badgeIcon={Lock}
              badgeColor="#dc2626"
              badgeBg="rgba(239, 68, 68, 0.12)"
              title="Security & Access Credentials"
              subtitle="Manage administrator cryptographic credentials, inspect authentication clearances, and update password."
              actions={
                <div className="admin-header-pill" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#059669', borderColor: 'rgba(16, 185, 129, 0.25)' }}>
                  <Shield size={12} />
                  <span>BCrypt Encrypted</span>
                </div>
              }
            />
            
            {/* Account Overview Box */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              padding: '24px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', marginBottom: '16px' }}>
                Administrator Profile Credentials
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '13px' }}>
                <div>
                  <div style={{ color: '#64748b' }}>Admin Name:</div>
                  <div style={{ fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>{currentUser?.name || 'Estate Administrator'}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b' }}>Admin Login Email:</div>
                  <div style={{ fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>{currentUser?.email || 'admin@estate.com'}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b' }}>Authorization Role:</div>
                  <div style={{ fontWeight: 700, color: '#10b981', marginTop: '2px' }}>Super Administrator</div>
                </div>
                <div>
                  <div style={{ color: '#64748b' }}>Status:</div>
                  <div style={{ fontWeight: 700, color: '#10b981', marginTop: '2px' }}>Active & Verified</div>
                </div>
              </div>
            </div>

            {/* Change Password Form */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              padding: '28px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <Key size={20} style={{ color: 'var(--primary, #c9a063)' }} />
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  Change Administrator Password
                </h3>
              </div>
              <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>
                Update your administrative password. Choose a strong, secure passphrase.
              </p>

              <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Current Password
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      placeholder="Enter current admin password"
                      style={{
                        width: '100%',
                        padding: '10px 40px 10px 14px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '14px',
                        outline: 'none'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      style={{
                        position: 'absolute',
                        right: '12px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#94a3b8',
                        padding: '2px'
                      }}
                      title={showCurrentPassword ? 'Hide password' : 'Show password'}
                    >
                      {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    New Password
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      placeholder="Minimum 6 characters"
                      style={{
                        width: '100%',
                        padding: '10px 40px 10px 14px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '14px',
                        outline: 'none'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      style={{
                        position: 'absolute',
                        right: '12px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#94a3b8',
                        padding: '2px'
                      }}
                      title={showNewPassword ? 'Hide password' : 'Show password'}
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Confirm New Password
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      placeholder="Re-enter new password"
                      style={{
                        width: '100%',
                        padding: '10px 40px 10px 14px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '14px',
                        outline: 'none'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{
                        position: 'absolute',
                        right: '12px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#94a3b8',
                        padding: '2px'
                      }}
                      title={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={passwordLoading}
                  style={{
                    backgroundColor: 'var(--primary, #c9a063)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '14px',
                    cursor: passwordLoading ? 'not-allowed' : 'pointer',
                    marginTop: '8px',
                    boxShadow: '0 4px 12px rgba(201, 160, 99, 0.3)'
                  }}
                >
                  {passwordLoading ? 'Updating Password...' : 'Save New Password'}
                </button>
              </form>
            </div>

          </div>
        )}

      </main>
      </div> {/* End Main Right Workspace */}

      {/* ===================== MODAL: EDIT AGENT ===================== */}
      {editingAgent && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            maxWidth: '560px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '28px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Edit & Customize Agent Profile
              </h3>
              <button
                onClick={() => setEditingAgent(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveAgentProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Full Name</label>
                  <input
                    type="text"
                    required
                    value={editingAgent.name || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, name: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Operating Structure</label>
                  <select
                    value={editingAgent.agentType || 'broker'}
                    onChange={(e) => setEditingAgent({ ...editingAgent, agentType: e.target.value })}
                    style={{ width: '100%', padding: '8px 34px 8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="business_owner">🏢 Business Owner</option>
                    <option value="broker">🤝 Broker</option>
                    <option value="freelancer">💼 Freelancer / Consultant</option>
                  </select>
                </div>
              </div>

              {editingAgent.agentType === 'business_owner' && (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Registered Business Name</label>
                  <input
                    type="text"
                    value={editingAgent.businessName || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, businessName: e.target.value, agency: e.target.value })}
                    placeholder="e.g. Apex Realty & Investments Ltd."
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              )}

              {editingAgent.agentType === 'broker' && (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Brokerage / Company Name</label>
                  <input
                    type="text"
                    value={editingAgent.companyName || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, companyName: e.target.value, agency: e.target.value })}
                    placeholder="e.g. Sotheby's International Realty"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              )}

              {editingAgent.agentType === 'freelancer' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Practice / Brand Name</label>
                    <input
                      type="text"
                      value={editingAgent.businessName || ''}
                      onChange={(e) => setEditingAgent({ ...editingAgent, businessName: e.target.value, agency: e.target.value })}
                      placeholder="e.g. Alex Rivera Real Estate Advisory"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Consulting Specialization</label>
                    <input
                      type="text"
                      value={editingAgent.specialization || ''}
                      onChange={(e) => setEditingAgent({ ...editingAgent, specialization: e.target.value })}
                      placeholder="e.g. Luxury Penthouses"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Agency Display / Title</label>
                <input
                  type="text"
                  required
                  value={editingAgent.agency || ''}
                  onChange={(e) => setEditingAgent({ ...editingAgent, agency: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              {/* Regulatory & Tax Credentials */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>License / RERA Registration #</label>
                  <input
                    type="text"
                    value={editingAgent.licenseNumber || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, licenseNumber: e.target.value })}
                    placeholder="e.g. PRM/KA/RERA/... or CA DRE #..."
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>GSTIN / Tax ID / EIN</label>
                  <input
                    type="text"
                    value={editingAgent.taxId || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, taxId: e.target.value })}
                    placeholder="e.g. 07AAAAA0000A1Z5 or 12-3456789"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>PAN Card / Secondary ID</label>
                  <input
                    type="text"
                    value={editingAgent.panNumber || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, panNumber: e.target.value })}
                    placeholder="e.g. ABCDE1234F"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Trade License / ORN</label>
                  <input
                    type="text"
                    value={editingAgent.tradeLicense || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, tradeLicense: e.target.value })}
                    placeholder="e.g. CN-1082910 or ORN-1289"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Phone</label>
                  <input
                    type="text"
                    value={editingAgent.phone || ''}
                    onChange={(e) => setEditingAgent({ ...editingAgent, phone: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Years Experience</label>
                  <input
                    type="number"
                    value={editingAgent.yearsOfExperience ?? 0}
                    onChange={(e) => setEditingAgent({ ...editingAgent, yearsOfExperience: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Status</label>
                <select
                  value={editingAgent.status || 'pending'}
                  onChange={(e) => setEditingAgent({ ...editingAgent, status: e.target.value })}
                  style={{ width: '100%', padding: '8px 34px 8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="pending">Pending Review</option>
                  <option value="approved">Approved & Verified</option>
                  <option value="rejected">Rejected</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Profile Photo</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', overflow: 'hidden', backgroundColor: '#e2e8f0', flexShrink: 0 }}>
                    <img
                      src={editingAgentPhotoPreview || editingAgent.photo || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80'}
                      alt="Preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-agent-photo-file"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        backgroundColor: '#f1f5f9',
                        border: '1px solid #cbd5e1',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      <Upload size={13} />
                      <span>Upload New Image</span>
                    </label>
                    <input
                      id="edit-agent-photo-file"
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setEditingAgentPhotoFile(file);
                          const reader = new FileReader();
                          reader.onload = (ev) => setEditingAgentPhotoPreview(ev.target.result);
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    {editingAgentPhotoFile && (
                      <span style={{ marginLeft: '8px', fontSize: '12px', color: '#10b981', fontWeight: 600 }}>
                        ✓ {editingAgentPhotoFile.name}
                      </span>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Or photo URL: https://images.unsplash.com/..."
                  value={editingAgent.photo || ''}
                  onChange={(e) => {
                    setEditingAgent({ ...editingAgent, photo: e.target.value });
                    if (!editingAgentPhotoFile) setEditingAgentPhotoPreview(e.target.value);
                  }}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Professional Biography</label>
                <textarea
                  rows={3}
                  value={editingAgent.bio || ''}
                  onChange={(e) => setEditingAgent({ ...editingAgent, bio: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', resize: 'vertical' }}
                />
              </div>

              {/* Online Presence & Social Links */}
              <div style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#1e293b' }}>Online Presence & Social Links</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Website</label>
                    <input
                      type="text"
                      placeholder="https://..."
                      value={editingAgent.website || ''}
                      onChange={(e) => setEditingAgent({ ...editingAgent, website: e.target.value })}
                      style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Portfolio</label>
                    <input
                      type="text"
                      placeholder="https://..."
                      value={editingAgent.portfolio || ''}
                      onChange={(e) => setEditingAgent({ ...editingAgent, portfolio: e.target.value })}
                      style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Instagram</label>
                    <input
                      type="text"
                      placeholder="@handle or URL"
                      value={editingAgent.socialMedia?.instagram || ''}
                      onChange={(e) => setEditingAgent({
                        ...editingAgent,
                        socialMedia: { ...(editingAgent.socialMedia || {}), instagram: e.target.value }
                      })}
                      style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Twitter / X</label>
                    <input
                      type="text"
                      placeholder="@handle or URL"
                      value={editingAgent.socialMedia?.twitter || ''}
                      onChange={(e) => setEditingAgent({
                        ...editingAgent,
                        socialMedia: { ...(editingAgent.socialMedia || {}), twitter: e.target.value }
                      })}
                      style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setEditingAgent(null);
                    setEditingAgentPhotoFile(null);
                    setEditingAgentPhotoPreview(null);
                  }}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', backgroundColor: 'var(--primary, #c9a063)', color: '#ffffff', border: 'none', fontWeight: 700, cursor: 'pointer' }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== MODAL: ADD NEW AGENT ===================== */}
      {isAddAgentOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            maxWidth: '620px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '28px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(201, 160, 99, 0.15)',
                    color: 'var(--primary, #c9a063)',
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase'
                  }}>
                    <UserPlus size={12} />
                    Agent Onboarding
                  </span>
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  Add & Register New Agent
                </h3>
                <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0 0' }}>
                  Create an agent profile and generate login credentials for the agent dashboard.
                </p>
              </div>
              <button
                onClick={() => {
                  setIsAddAgentOpen(false);
                  setNewAgentPhotoFile(null);
                  setNewAgentPhotoPreview(null);
                }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateAgent} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Photo Upload with Preview */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Agent Profile Photo
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px dashed #cbd5e1' }}>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    backgroundColor: '#e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {newAgentPhotoPreview ? (
                      <img src={newAgentPhotoPreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Camera size={24} style={{ color: '#94a3b8' }} />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <label
                        htmlFor="new-agent-photo"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 14px',
                          borderRadius: '6px',
                          backgroundColor: '#ffffff',
                          border: '1px solid #cbd5e1',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        <Upload size={13} />
                        <span>Upload Photo</span>
                      </label>
                      <input
                        id="new-agent-photo"
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setNewAgentPhotoFile(file);
                            const reader = new FileReader();
                            reader.onload = (event) => setNewAgentPhotoPreview(event.target.result);
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      {newAgentPhotoFile && (
                        <span style={{ fontSize: '12px', color: '#10b981', fontWeight: 600 }}>
                          ✓ {newAgentPhotoFile.name}
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="Or paste photo URL..."
                      value={newAgentForm.photo}
                      onChange={(e) => {
                        setNewAgentForm({ ...newAgentForm, photo: e.target.value });
                        if (!newAgentPhotoFile) setNewAgentPhotoPreview(e.target.value);
                      }}
                      style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    />
                  </div>
                </div>
              </div>

              {/* Name & Email */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Robert Sterling"
                    value={newAgentForm.name}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, name: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Email (Login ID) *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. robert.sterling@estate.com"
                    value={newAgentForm.email}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, email: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              {/* Operating Structure Selector */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Operating Structure *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                  {[
                    { id: 'business_owner', label: 'Business Owner', desc: 'Owns agency/firm' },
                    { id: 'broker', label: 'Broker', desc: 'Represents company' },
                    { id: 'freelancer', label: 'Freelancer', desc: 'Independent advisor' }
                  ].map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setNewAgentForm({ ...newAgentForm, agentType: t.id })}
                      style={{
                        padding: '8px',
                        borderRadius: '8px',
                        border: newAgentForm.agentType === t.id ? '2px solid var(--primary, #c9a063)' : '1px solid #cbd5e1',
                        backgroundColor: newAgentForm.agentType === t.id ? '#ffffff' : '#f8fafc',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>{t.label}</div>
                      <div style={{ fontSize: '10px', color: '#64748b' }}>{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Adaptive Entity Name */}
              {newAgentForm.agentType === 'business_owner' && (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Registered Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Realty & Investments Ltd."
                    value={newAgentForm.businessName}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, businessName: e.target.value, agency: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              )}

              {newAgentForm.agentType === 'broker' && (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Brokerage / Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sotheby's International Realty"
                    value={newAgentForm.companyName}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, companyName: e.target.value, agency: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              )}

              {newAgentForm.agentType === 'freelancer' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                      Practice / Brand Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Rivera Real Estate Advisory"
                      value={newAgentForm.businessName}
                      onChange={(e) => setNewAgentForm({ ...newAgentForm, businessName: e.target.value, agency: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                      Consulting Specialization
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Luxury Penthouses"
                      value={newAgentForm.specialization}
                      onChange={(e) => setNewAgentForm({ ...newAgentForm, specialization: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>
                </div>
              )}

              {/* Regulatory Compliance Inputs */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    License / RERA Registration # *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. PRM/KA/RERA/... or DRE #..."
                    value={newAgentForm.licenseNumber}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, licenseNumber: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    GSTIN / Tax ID / EIN
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 07AAAAA0000A1Z5"
                    value={newAgentForm.taxId}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, taxId: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    PAN Card Number / National ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ABCDE1234F"
                    value={newAgentForm.panNumber}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, panNumber: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Trade License / Office Reg (ORN)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. CN-1082910 or ORN-1289"
                    value={newAgentForm.tradeLicense}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, tradeLicense: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              {/* Phone & Agency */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. +1 (555) 0188"
                    value={newAgentForm.phone}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, phone: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Agency / Display Name
                  </label>
                  <input
                    type="text"
                    placeholder="Estate Luxury Group"
                    value={newAgentForm.agency}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, agency: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              {/* Password & Initial Status */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Initial Login Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showAgentPassword ? 'text' : 'password'}
                      placeholder="agent@123"
                      value={newAgentForm.password}
                      onChange={(e) => setNewAgentForm({ ...newAgentForm, password: e.target.value })}
                      style={{ width: '100%', padding: '8px 36px 8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowAgentPassword(!showAgentPassword)}
                      aria-label={showAgentPassword ? "Hide password" : "Show password"}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        color: '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {showAgentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>Agent will use this to sign in</span>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Approval Status
                  </label>
                  <select
                    value={newAgentForm.status}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, status: e.target.value })}
                    style={{ width: '100%', padding: '8px 34px 8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="approved">Approved & Verified (Active)</option>
                    <option value="pending">Pending Review</option>
                  </select>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>Approved agents can publish public listings</span>
                </div>
              </div>

              {/* Location */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Country</label>
                  <input
                    type="text"
                    value={newAgentForm.country}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, country: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>State</label>
                  <input
                    type="text"
                    value={newAgentForm.state}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, state: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>City</label>
                  <input
                    type="text"
                    value={newAgentForm.city}
                    onChange={(e) => setNewAgentForm({ ...newAgentForm, city: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              {/* Experience & Bio */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Years of Experience
                </label>
                <input
                  type="number"
                  min="0"
                  value={newAgentForm.yearsOfExperience}
                  onChange={(e) => setNewAgentForm({ ...newAgentForm, yearsOfExperience: e.target.value })}
                  style={{ width: '120px', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Professional Biography & Focus Areas
                </label>
                <textarea
                  rows={3}
                  placeholder="Senior broker specializing in luxury penthouses and waterfront properties..."
                  value={newAgentForm.bio}
                  onChange={(e) => setNewAgentForm({ ...newAgentForm, bio: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', resize: 'vertical' }}
                />
              </div>

              {/* Submit Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddAgentOpen(false);
                    setNewAgentPhotoFile(null);
                    setNewAgentPhotoPreview(null);
                  }}
                  style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addAgentLoading}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '9px 24px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--primary, #c9a063)',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: addAgentLoading ? 'not-allowed' : 'pointer',
                    boxShadow: '0 2px 8px rgba(201, 160, 99, 0.3)'
                  }}
                >
                  <UserPlus size={15} />
                  <span>{addAgentLoading ? 'Creating Agent...' : 'Create & Onboard Agent'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== MODAL: EDIT USER ===================== */}
      {editingUser && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            maxWidth: '520px',
            width: '100%',
            padding: '28px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Edit User Account
              </h3>
              <button
                onClick={() => setEditingUser(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveUserProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Full Name</label>
                <input
                  type="text"
                  required
                  value={editingUser.name || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Email</label>
                <input
                  type="email"
                  required
                  value={editingUser.email || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Role</label>
                  <select
                    value={editingUser.role || 'buyer'}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                    style={{ width: '100%', padding: '8px 34px 8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="buyer">Buyer / Renter</option>
                    <option value="agent">Real Estate Agent</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Status</label>
                  <select
                    value={editingUser.status || 'active'}
                    onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value })}
                    style={{ width: '100%', padding: '8px 34px 8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>City</label>
                  <input
                    type="text"
                    value={editingUser.city || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, city: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Country</label>
                  <input
                    type="text"
                    value={editingUser.country || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, country: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', backgroundColor: 'var(--primary, #c9a063)', color: '#ffffff', border: 'none', fontWeight: 700, cursor: 'pointer' }}
                >
                  Save User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dynamic Responsive Styles for Admin Dashboard Layout */}
      <style>{`
        .admin-sidebar {
          scrollbar-width: none;
        }
        .admin-sidebar::-webkit-scrollbar {
          display: none;
        }

        /* Sticky Top Header Bar */
        .admin-topbar {
          height: 70px;
          background-color: #ffffff;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 32px;
          position: sticky;
          top: 0;
          z-index: 100;
          flex-shrink: 0;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
          box-sizing: border-box;
        }

        .admin-topbar-breadcrumb {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11.5px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          margin-bottom: 2px;
        }

        .admin-topbar-title {
          font-size: 18px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-playfair, 'Playfair Display', serif);
          letter-spacing: -0.2px;
        }

        .desktop-status-pill {
          display: inline-flex !important;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 20px;
          background-color: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.25);
          color: #059669;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.2px;
          white-space: nowrap;
        }

        .topbar-onboard-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: 9px;
          background-color: var(--primary, #006c6a);
          color: #ffffff;
          border: none;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          white-space: nowrap;
          box-shadow: 0 2px 6px rgba(0, 108, 106, 0.25);
        }
        .topbar-onboard-btn:hover {
          opacity: 0.92;
          transform: translateY(-1px);
          box-shadow: 0 4px 10px rgba(0, 108, 106, 0.35);
        }

        .topbar-avatar-btn {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: var(--gold, #c9a063);
          font-weight: 800;
          font-size: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          border: 2px solid rgba(201, 160, 99, 0.5);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
          overflow: hidden;
          flex-shrink: 0;
          transition: all 0.2s ease;
        }
        .topbar-avatar-btn:hover {
          transform: scale(1.05);
          border-color: var(--gold, #c9a063);
        }

        .desktop-collapse-btn {
          display: flex !important;
        }

        .mobile-hamburger-btn {
          display: none !important;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          border-radius: 8px;
          background-color: #f1f5f9;
          border: 1px solid #e2e8f0;
          color: #0f172a;
          cursor: pointer;
          flex-shrink: 0;
        }

        /* Workspace Content Body */
        .admin-content-main {
          flex: 1;
          padding: 32px;
          max-width: 1600px;
          width: 100%;
          margin: 0 auto;
          box-sizing: border-box;
        }

        /* Unified Section Header Styling */
        .admin-section-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 24px;
          padding-bottom: 20px;
          border-bottom: 1px solid #e2e8f0;
          box-sizing: border-box;
        }

        .admin-section-header-text {
          display: flex;
          flex-direction: column;
          gap: 6px;
          max-width: 780px;
          min-width: 0;
        }

        .admin-section-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.3px;
          text-transform: uppercase;
          width: fit-content;
          border: 1px solid transparent;
        }

        .admin-section-title {
          font-family: var(--font-playfair, 'Playfair Display', serif);
          font-size: clamp(20px, 2.5vw, 26px);
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          line-height: 1.25;
          letter-spacing: -0.3px;
        }

        .admin-section-subtitle {
          font-size: 13.5px;
          color: #64748b;
          margin: 0;
          line-height: 1.5;
          font-family: var(--font-sans, 'Plus Jakarta Sans', sans-serif);
        }

        .admin-section-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .admin-header-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          border: 1px solid;
          white-space: nowrap;
        }

        /* Tablet Responsive Breakpoint */
        @media (max-width: 1024px) {
          .admin-topbar {
            padding: 0 20px;
            height: 64px;
          }
          .admin-content-main {
            padding: 24px 20px;
          }
          .desktop-collapse-btn {
            display: none !important;
          }
          .mobile-hamburger-btn {
            display: flex !important;
          }
          .desktop-status-pill {
            display: none !important;
          }
          .admin-sidebar {
            position: fixed !important;
            top: 0 !important;
            bottom: 0 !important;
            left: 0 !important;
            width: 270px !important;
            transform: translateX(-100%);
            z-index: 9999 !important;
            box-shadow: 10px 0 30px rgba(0, 0, 0, 0.4);
          }
          .admin-sidebar.mobile-open {
            transform: translateX(0) !important;
          }
        }

        /* Mobile Responsive Breakpoint */
        @media (max-width: 640px) {
          .admin-topbar {
            padding: 0 14px;
            height: 58px;
          }
          .admin-topbar-breadcrumb {
            display: none !important;
          }
          .admin-topbar-title {
            font-size: 16px;
          }
          .topbar-onboard-btn span {
            display: none !important;
          }
          .topbar-onboard-btn {
            padding: 7px 10px !important;
          }
          .admin-content-main {
            padding: 16px 12px;
          }
          .admin-section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
            margin-bottom: 18px;
            padding-bottom: 16px;
          }
          .admin-section-actions {
            width: 100%;
            justify-content: flex-start;
          }
        }
      `}</style>

    </div>
  );
}

