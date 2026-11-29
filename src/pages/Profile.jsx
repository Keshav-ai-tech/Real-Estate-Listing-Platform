import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Search, 
  Lock, 
  Camera, 
  CheckCircle, 
  AlertCircle, 
  Save, 
  LogOut,
  Building2,
  MessageSquare,
  Plus,
  Trash2,
  Pencil,
  Phone,
  Mail,
  Globe,
  X,
  Award,
  Star,
  Eye,
  ExternalLink,
  Bed,
  Bath,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getProperties, getMyProperties, createProperty, updateProperty, deleteProperty } from '../api/properties.api';
import { getInquiries } from '../api/inquiries.api';
import InquiryList from '../components/inquiry/InquiryList';
import formatPrice from '../utils/formatPrice';
import { useCurrency } from '../context/CurrencyContext';
import AgentProfileModal from '../components/agent/AgentProfileModal';
import api from '../api/axios';

export default function Profile() {
  const navigate = useNavigate();
  const { currentUser, isAuthenticated, updateUser, logout } = useAuth();
  const { formatPrice: formatCurrencyPrice } = useCurrency();
  
  const isAgent = currentUser?.role === 'agent' || localStorage.getItem('userRole') === 'agent';
  const [showPublicProfileModal, setShowPublicProfileModal] = useState(false);

  // Dashboard & Navigation tab state: default to 'listings' for agents or /dashboard route
  const [activeTab, setActiveTab] = useState(() => {
    if (window.location.pathname.includes('dashboard') || isAgent) {
      return 'listings';
    }
    return 'info';
  });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Profile Form States
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    photo: '',
    agency: '',
    bio: '',
    yearsOfExperience: 0,
    agentType: 'broker',
    businessName: '',
    companyName: '',
    licenseNumber: '',
    taxId: '',
    panNumber: '',
    tradeLicense: '',
    specialization: '',
    country: '',
    city: '',
    state: '',
    website: '',
    portfolio: '',
    instagram: '',
    twitter: '',
    linkedin: '',
    facebook: '',
    youtube: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  // Password Form States
  const [passData, setPassData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passError, setPassError] = useState('');

  // Agent Listings and Inquiries state
  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSuccess, setModalSuccess] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState(null);
  
  // Property Add Form State
  const [propertyForm, setPropertyForm] = useState({
    title: '',
    description: '',
    price: '',
    type: 'sale',
    propertyType: 'apartment',
    bedrooms: '2',
    bathrooms: '2',
    areaSqft: '1500',
    city: '',
    street: '',
    country: '',
    lng: '-80.19179',
    lat: '25.76168',
    amenities: 'pool, parking, airConditioning'
  });

  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedBrochure, setSelectedBrochure] = useState(null);
  const [brochureError, setBrochureError] = useState('');
  const [imageError, setImageError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  // Guard routing check
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }

    if (currentUser) {
      setProfileData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        photo: currentUser.photo || '',
        agency: currentUser.agency || 'Estate Luxury Group',
        bio: currentUser.bio || '',
        yearsOfExperience: currentUser.yearsOfExperience || 0,
        agentType: currentUser.agentType || 'broker',
        businessName: currentUser.businessName || '',
        companyName: currentUser.companyName || '',
        licenseNumber: currentUser.licenseNumber || '',
        taxId: currentUser.taxId || '',
        panNumber: currentUser.panNumber || '',
        tradeLicense: currentUser.tradeLicense || '',
        specialization: currentUser.specialization || '',
        country: currentUser.country || '',
        city: currentUser.city || '',
        state: currentUser.state || '',
        website: currentUser.website || '',
        portfolio: currentUser.portfolio || '',
        instagram: currentUser.socialMedia?.instagram || '',
        twitter: currentUser.socialMedia?.twitter || '',
        linkedin: currentUser.socialMedia?.linkedin || '',
        facebook: currentUser.socialMedia?.facebook || '',
        youtube: currentUser.socialMedia?.youtube || ''
      });
      setPreviewUrl(currentUser.photo || '');
      
      if (currentUser.role === 'agent') {
        fetchAgentData();
        if (window.location.pathname.includes('dashboard') || activeTab === 'searches') {
          setActiveTab('listings');
        }
      } else if (currentUser.role === 'buyer') {
        if (activeTab === 'listings' || activeTab === 'inquiries') {
          setActiveTab('info');
        }
      }
    }
  }, [currentUser, isAuthenticated, navigate]);

  const getSafeError = (err, fallback = 'An error occurred') => {
    if (!err) return fallback;
    if (typeof err === 'string') return err;
    if (err.response?.data) {
      const d = err.response.data;
      if (typeof d === 'string') return d;
      if (typeof d.error === 'string') return d.error;
      if (d.error && typeof d.error.message === 'string') return d.error.message;
      if (typeof d.message === 'string') return d.message;
    }
    if (err.message && typeof err.message === 'string' && err.message !== '[object Object]') {
      return err.message;
    }
    return fallback;
  };

  const showToast = (message, type = 'success') => {
    const finalMsg = typeof message === 'string' ? message : getSafeError(message);
    setToast({ message: finalMsg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch Listings & Inquiries for Agents
  const fetchAgentData = async () => {
    setLoading(true);
    try {
      let agentListings = [];
      const userEmail = currentUser?.email || localStorage.getItem('userEmail');
      const userRole = currentUser?.role || localStorage.getItem('userRole');
      const userId = currentUser?.id || currentUser?._id;

      // 1. Try dedicated agent listings endpoint
      try {
        const myPropsRes = await getMyProperties();
        if (myPropsRes && Array.isArray(myPropsRes.data)) {
          agentListings = myPropsRes.data;
        }
      } catch (e) {
        console.warn('Could not fetch from /mine, trying fallback query:', e);
      }

      // 2. If empty or failed, fetch from all properties with unapproved included
      if (agentListings.length === 0) {
        const propsRes = await getProperties({ includeUnapproved: true, limit: 200 });
        const allProps = propsRes.data || [];
        agentListings = allProps.filter(p => {
          if (userRole === 'admin') return true;
          const propAgentId = p.agent?._id || p.agent?.id || p.agent;
          const propAgentEmail = p.agent?.email;
          return (
            (propAgentEmail && userEmail && propAgentEmail.toLowerCase() === userEmail.toLowerCase()) ||
            (propAgentId && userId && String(propAgentId) === String(userId)) ||
            (p.agent === userEmail)
          );
        });
      }

      setProperties(agentListings);

      const inquiriesRes = await getInquiries();
      setInquiries(inquiriesRes.data || []);
    } catch (err) {
      console.warn('API error listing fetch:', err);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    setProfileData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      data.append('name', profileData.name);
      data.append('email', profileData.email);
      data.append('phone', profileData.phone);
      
      if (currentUser.role === 'agent') {
        data.append('agency', profileData.agency);
        data.append('bio', profileData.bio);
        data.append('yearsOfExperience', profileData.yearsOfExperience);
        data.append('agentType', profileData.agentType);
        data.append('businessName', profileData.businessName);
        data.append('companyName', profileData.companyName);
        data.append('licenseNumber', profileData.licenseNumber);
        data.append('taxId', profileData.taxId);
        data.append('panNumber', profileData.panNumber);
        data.append('tradeLicense', profileData.tradeLicense);
        data.append('specialization', profileData.specialization);
        data.append('website', profileData.website || '');
        data.append('portfolio', profileData.portfolio || '');
        data.append('instagram', profileData.instagram || '');
        data.append('twitter', profileData.twitter || '');
        data.append('linkedin', profileData.linkedin || '');
        data.append('facebook', profileData.facebook || '');
        data.append('youtube', profileData.youtube || '');
      }

      if (selectedFile) {
        data.append('photo', selectedFile);
      } else {
        data.append('photo', profileData.photo);
      }

      const response = await api.put('/api/auth/updatedetails', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data && response.data.success) {
        updateUser(response.data.data);
        showToast('Profile settings updated successfully');
        setSelectedFile(null);
      }
    } catch (err) {
      console.warn('Backend details update error, saving locally:', err);
      const simulatedUpdate = {
        ...currentUser,
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone,
        photo: previewUrl || profileData.photo,
        agency: profileData.agency,
        bio: profileData.bio,
        yearsOfExperience: parseInt(profileData.yearsOfExperience),
        agentType: profileData.agentType,
        businessName: profileData.businessName,
        companyName: profileData.companyName,
        licenseNumber: profileData.licenseNumber,
        taxId: profileData.taxId,
        panNumber: profileData.panNumber,
        tradeLicense: profileData.tradeLicense,
        specialization: profileData.specialization
      };
      updateUser(simulatedUpdate);
      showToast('Profile details updated (local mode)');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassError('');

    if (passData.newPassword !== passData.confirmPassword) {
      setPassError('New passwords do not match');
      return;
    }

    if (passData.newPassword.length < 6) {
      setPassError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await api.put('/api/auth/password', {
        currentPassword: passData.currentPassword,
        newPassword: passData.newPassword
      });

      showToast('Password updated successfully');
      setPassData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err) {
      const errMsg = getSafeError(err, 'Password update failed. Verify current password.');
      setPassError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('WARNING: Are you sure you want to permanently delete your account? All your listings and profile details will be lost forever. This action cannot be undone.')) {
      return;
    }
    
    setLoading(true);
    try {
      await api.delete('/api/auth/me');
      handleLogout();
    } catch (err) {
      const errMsg = getSafeError(err, 'Account deletion failed.');
      showToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  // Agent Listings Handlers
  const handlePropertyFormChange = (e) => {
    setPropertyForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleCreateClick = () => {
    setEditingPropertyId(null);
    setPropertyForm({
      title: '',
      description: '',
      price: '',
      type: 'sale',
      propertyType: 'apartment',
      bedrooms: '2',
      bathrooms: '2',
      areaSqft: '1500',
      city: '',
      street: '',
      country: '',
      lng: '-80.19179',
      lat: '25.76168',
      amenities: 'pool, parking, airConditioning'
    });
    setSelectedImages([]);
    setSelectedBrochure(null);
    setImageError('');
    setBrochureError('');
    setIsModalOpen(true);
  };

  const handleEditClick = (property) => {
    setEditingPropertyId(property._id || property.id);
    setPropertyForm({
      title: property.title || '',
      description: property.description || '',
      price: property.price ? String(property.price) : '',
      type: property.type || 'sale',
      propertyType: property.propertyType || 'apartment',
      bedrooms: property.bedrooms ? String(property.bedrooms) : '2',
      bathrooms: property.bathrooms ? String(property.bathrooms) : '2',
      areaSqft: property.areaSqft ? String(property.areaSqft) : '1500',
      city: property.address?.city || '',
      street: property.address?.street || '',
      country: property.address?.country || '',
      lng: property.location?.coordinates?.[0] ? String(property.location.coordinates[0]) : '-80.19179',
      lat: property.location?.coordinates?.[1] ? String(property.location.coordinates[1]) : '25.76168',
      amenities: Array.isArray(property.amenities) ? property.amenities.join(', ') : ''
    });
    setSelectedImages(property.images || []);
    setSelectedBrochure(property.brochureUrl || null);
    setImageError('');
    setBrochureError('');
    setIsModalOpen(true);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      appendImages(Array.from(e.dataTransfer.files));
    }
  };

  const handleImageFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      appendImages(Array.from(e.target.files));
    }
  };

  const appendImages = (files) => {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    if (imageFiles.length !== files.length) {
      setImageError('Only image files are allowed in this zone.');
      return;
    }
    
    setSelectedImages(prev => {
      const combined = [...prev, ...imageFiles];
      if (combined.length > 10) {
        setImageError('Maximum limit of 10 images reached.');
        return combined.slice(0, 10);
      }
      if (combined.length >= 3) {
        setImageError('');
      }
      return combined;
    });
  };

  const removeImage = (index) => {
    setSelectedImages(prev => {
      const updated = prev.filter((_, i) => i !== index);
      if (updated.length < 3) {
        setImageError('Minimum of 3 images required.');
      } else {
        setImageError('');
      }
      return updated;
    });
  };

  const handleBrochureFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== 'application/pdf') {
        setBrochureError('Only PDF files are accepted for the brochure.');
        setSelectedBrochure(null);
        e.target.value = null;
      } else {
        setBrochureError('');
        setSelectedBrochure(file);
      }
    }
  };

  const handlePropertySubmit = async (e) => {
    e.preventDefault();
    
    // Validate image count
    if (selectedImages.length < 3) {
      setImageError('Minimum of 3 images required.');
      return;
    }
    if (selectedImages.length > 10) {
      setImageError('Maximum of 10 images allowed.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', propertyForm.title);
      formData.append('description', propertyForm.description);
      formData.append('price', parseFloat(propertyForm.price));
      formData.append('type', propertyForm.type);
      formData.append('propertyType', propertyForm.propertyType);
      formData.append('bedrooms', parseInt(propertyForm.bedrooms, 10));
      formData.append('bathrooms', parseFloat(propertyForm.bathrooms));
      formData.append('areaSqft', parseInt(propertyForm.areaSqft, 10));
      
      const addressObj = {
        street: propertyForm.street,
        city: propertyForm.city,
        country: propertyForm.country,
        state: '',
        zip: ''
      };
      formData.append('address', JSON.stringify(addressObj));

      const locationObj = {
        type: 'Point',
        coordinates: [parseFloat(propertyForm.lng), parseFloat(propertyForm.lat)]
      };
      formData.append('location', JSON.stringify(locationObj));

      const amenitiesArr = propertyForm.amenities.split(',').map(a => a.trim());
      formData.append('amenities', JSON.stringify(amenitiesArr));

      // Append images
      selectedImages.forEach((img) => {
        formData.append('images', img);
      });

      // Append PDF brochure if present
      if (selectedBrochure) {
        if (typeof selectedBrochure === 'string') {
          formData.append('brochureUrl', selectedBrochure);
        } else {
          formData.append('brochure', selectedBrochure);
        }
      } else {
        formData.append('brochureUrl', '');
      }

      if (editingPropertyId) {
        await updateProperty(editingPropertyId, formData);
      } else {
        await createProperty(formData);
      }
      setModalSuccess(true);
      setTimeout(() => {
        setIsModalOpen(false);
        setModalSuccess(false);
        setPropertyForm({
          title: '',
          description: '',
          price: '',
          type: 'sale',
          propertyType: 'apartment',
          bedrooms: '2',
          bathrooms: '2',
          areaSqft: '1500',
          city: '',
          street: '',
          country: '',
          lng: '-80.19179',
          lat: '25.76168',
          amenities: 'pool, parking, airConditioning'
        });
        setSelectedImages([]);
        setSelectedBrochure(null);
        setImageError('');
        setBrochureError('');
        fetchAgentData();
      }, 1500);
    } catch (err) {
      console.error('API error creating property:', err);
      const errMsg = getSafeError(err, 'Failed to create property listing');
      showToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePropertyDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await deleteProperty(id);
      fetchAgentData();
      showToast('Listing deleted successfully');
    } catch (err) {
      console.error('API delete failed:', err);
      const errMsg = getSafeError(err, 'Failed to delete listing');
      showToast(errMsg, 'error');
    }
  };

  const handleUpgradeToAgent = async () => {
    if (!window.confirm('Would you like to upgrade your account to an Agent Account? This will enable you to list properties, manage your portfolio, and receive buyer inquiries.')) {
      return;
    }
    setLoading(true);
    try {
      const response = await api.put('/api/auth/updatedetails', { role: 'agent' });
      if (response.data && response.data.success) {
        updateUser(response.data.data);
        showToast('Account successfully upgraded to Agent Account! Welcome aboard.', 'success');
        setActiveTab('listings');
        fetchAgentData();
      }
    } catch (err) {
      const errMsg = getSafeError(err, 'Upgrade failed. Please try again.');
      showToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '85vh',
      backgroundColor: 'var(--bg-offset)',
      paddingTop: '60px',
      paddingBottom: '80px'
    }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '32px' }}>
        
        {/* Toast alert banner */}
        {toast && (
          <div style={{
            position: 'fixed',
            top: '100px',
            right: '24px',
            zIndex: 9999,
            padding: '16px 24px',
            backgroundColor: toast.type === 'success' ? '#10b981' : '#ef4444',
            color: '#ffffff',
            borderRadius: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
            animation: 'fadeIn 0.3s ease'
          }}>
            {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>{toast.message}</span>
          </div>
        )}

        {/* Unified Left Sidebar */}
        <div style={{
          gridColumn: 'span 3',
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          border: '1px solid var(--border)',
          padding: '24px',
          height: 'fit-content',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          boxShadow: 'var(--shadow-sm)'
        }} className="profile-sidebar">
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              backgroundColor: isAgent ? 'rgba(16, 185, 129, 0.15)' : 'rgba(197, 160, 89, 0.15)',
              color: isAgent ? '#059669' : 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              overflow: 'hidden'
            }}>
              {previewUrl ? (
                <img src={previewUrl} alt={currentUser?.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-dark)' }}>{currentUser?.name}</span>
              <span style={{ 
                fontSize: '11px', 
                fontWeight: 700,
                color: isAgent ? '#059669' : '#2563eb',
                backgroundColor: isAgent ? 'rgba(16, 185, 129, 0.12)' : 'rgba(37, 99, 235, 0.08)',
                padding: '2px 8px',
                borderRadius: '20px',
                width: 'fit-content',
                letterSpacing: '0.3px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                {isAgent ? '★ Real Estate Agent' : '👤 Buyer Account'}
              </span>
            </div>
          </div>

          {/* Dynamic tabs based on Buyer / Agent Roles */}
          <button
            onClick={() => setActiveTab('info')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              width: '100%',
              padding: '12px 16px',
              borderRadius: '10px',
              border: 'none',
              background: activeTab === 'info' ? 'rgba(197, 160, 89, 0.1)' : 'transparent',
              color: activeTab === 'info' ? 'var(--primary)' : 'var(--text)',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s ease'
            }}
          >
            <User size={18} />
            <span>{isAgent ? 'Agent Profile' : 'Profile Info'}</span>
          </button>

          {!isAgent ? (
            <>
              <button
                onClick={() => setActiveTab('searches')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  background: activeTab === 'searches' ? 'rgba(197, 160, 89, 0.1)' : 'transparent',
                  color: activeTab === 'searches' ? 'var(--primary)' : 'var(--text)',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s ease'
                }}
              >
                <Search size={18} />
                <span>Saved Searches</span>
              </button>

              {/* Upgrade to Seller / Agent Prompt Card */}
              <div style={{
                marginTop: '12px',
                padding: '14px',
                borderRadius: '12px',
                backgroundColor: 'rgba(201, 160, 99, 0.08)',
                border: '1px solid rgba(201, 160, 99, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-dark)' }}>
                  Want to sell properties?
                </span>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.4 }}>
                  Switch to an agent account to list homes and connect directly with buyers.
                </p>
                <button
                  type="button"
                  onClick={handleUpgradeToAgent}
                  disabled={loading}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--primary, #c9a063)',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    marginTop: '4px',
                    transition: 'opacity 0.2s'
                  }}
                >
                  Become an Agent
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                onClick={() => setActiveTab('listings')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  background: activeTab === 'listings' ? 'rgba(197, 160, 89, 0.1)' : 'transparent',
                  color: activeTab === 'listings' ? 'var(--primary)' : 'var(--text)',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Building2 size={18} />
                  <span>My Listings</span>
                </div>
                {properties.length > 0 && (
                  <span style={{
                    fontSize: '11px',
                    backgroundColor: activeTab === 'listings' ? 'var(--primary)' : '#e2e8f0',
                    color: activeTab === 'listings' ? '#ffffff' : '#475569',
                    padding: '2px 8px',
                    borderRadius: '50px',
                    fontWeight: 700
                  }}>
                    {properties.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('inquiries')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  background: activeTab === 'inquiries' ? 'rgba(197, 160, 89, 0.1)' : 'transparent',
                  color: activeTab === 'inquiries' ? 'var(--primary)' : 'var(--text)',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <MessageSquare size={18} />
                  <span>Inquiries Received</span>
                </div>
                {inquiries.length > 0 && (
                  <span style={{
                    fontSize: '11px',
                    backgroundColor: '#10b981',
                    color: '#ffffff',
                    padding: '2px 8px',
                    borderRadius: '50px',
                    fontWeight: 700
                  }}>
                    {inquiries.length}
                  </span>
                )}
              </button>
            </>
          )}

          <button
            onClick={() => setActiveTab('security')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              width: '100%',
              padding: '12px 16px',
              borderRadius: '10px',
              border: 'none',
              background: activeTab === 'security' ? 'rgba(197, 160, 89, 0.1)' : 'transparent',
              color: activeTab === 'security' ? 'var(--primary)' : 'var(--text)',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s ease'
            }}
          >
            <Lock size={18} />
            <span>Password & Security</span>
          </button>

          {/* Relocated Logout sidebar option */}
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              width: '100%',
              padding: '12px 16px',
              borderRadius: '10px',
              border: 'none',
              background: 'transparent',
              color: '#ef4444',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              marginTop: '16px',
              borderTop: '1px solid var(--border)',
              paddingTop: '16px',
              transition: 'all 0.2s ease'
            }}
            className="logout-sidebar-btn"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>

        {/* Right workspace panels */}
        <div style={{
          gridColumn: 'span 9',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          border: '1px solid var(--border)',
          padding: '40px',
          boxShadow: 'var(--shadow)',
          minHeight: '450px'
        }} className="profile-content">
          
          {/* PROFILE INFO TAB */}
          {activeTab === 'info' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
              
              {/* AGENT PROFILE SHOWCASE HEADER (FOR AGENTS) */}
              {isAgent && (
                <div style={{
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, #0b1120 0%, #1e293b 100%)',
                  color: '#ffffff',
                  padding: '28px 32px',
                  boxShadow: '0 20px 40px -10px rgba(0,0,0,0.3)',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  {/* Subtle decorative glow */}
                  <div style={{
                    position: 'absolute',
                    top: '-60px',
                    right: '-60px',
                    width: '180px',
                    height: '180px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(201, 160, 99, 0.25) 0%, transparent 70%)',
                    pointerEvents: 'none'
                  }} />

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                      <div style={{
                        width: '84px',
                        height: '84px',
                        borderRadius: '50%',
                        overflow: 'hidden',
                        border: '3px solid var(--primary, #c9a063)',
                        boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
                        backgroundColor: '#1e293b',
                        flexShrink: 0
                      }}>
                        <img
                          src={previewUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'}
                          alt={profileData.name || currentUser?.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '2px 8px',
                            borderRadius: '12px',
                            backgroundColor: 'rgba(201, 160, 99, 0.2)',
                            color: 'var(--primary, #c9a063)',
                            fontSize: '11px',
                            fontWeight: 700,
                            textTransform: 'uppercase'
                          }}>
                            <Award size={12} />
                            {profileData.agentType === 'business_owner' ? '🏢 Business Owner' : profileData.agentType === 'freelancer' ? '💼 Freelancer' : '🤝 Broker'}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '12px', color: '#f59e0b', fontWeight: 700 }}>
                            <Star size={13} fill="#f59e0b" />
                            4.9 Rating
                          </span>
                        </div>
                        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 4px', color: '#ffffff', letterSpacing: '-0.3px' }}>
                          {profileData.name || currentUser?.name || 'Agent Professional'}
                        </h2>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#94a3b8', flexWrap: 'wrap' }}>
                          <span style={{ color: '#ffffff', fontWeight: 600 }}>{profileData.agentType === 'broker' ? (profileData.companyName || profileData.agency) : (profileData.businessName || profileData.agency)}</span>
                          <span>•</span>
                          <span>{profileData.yearsOfExperience || 1} Years Experience</span>
                          {profileData.licenseNumber && (
                            <>
                              <span>•</span>
                              <span style={{ color: '#34d399', fontWeight: 600 }}>Lic: {profileData.licenseNumber}</span>
                            </>
                          )}
                          {(profileData.taxId || profileData.panNumber) && (
                            <>
                              <span>•</span>
                              <span style={{ color: '#cbd5e1' }}>ID: {profileData.taxId || profileData.panNumber}</span>
                            </>
                          )}
                          {profileData.phone && (
                            <>
                              <span>•</span>
                              <span>{profileData.phone}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Preview Public Profile Button */}
                    <button
                      type="button"
                      onClick={() => setShowPublicProfileModal(true)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 18px',
                        borderRadius: '10px',
                        backgroundColor: 'var(--primary, #c9a063)',
                        color: '#ffffff',
                        border: 'none',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 4px 14px rgba(201, 160, 99, 0.35)',
                        transition: 'transform 0.15s, opacity 0.15s'
                      }}
                      onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
                      onMouseOut={e => e.currentTarget.style.opacity = '1'}
                    >
                      <Eye size={15} />
                      <span>Preview Public Profile</span>
                    </button>
                  </div>

                  {/* Bio Preview */}
                  {profileData.bio && (
                    <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#cbd5e1', lineHeight: 1.6, maxWidth: '780px' }}>
                      {profileData.bio}
                    </p>
                  )}

                  {/* Key Metrics Quick Summary */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                    gap: '12px',
                    paddingTop: '16px',
                    borderTop: '1px solid rgba(255,255,255,0.1)'
                  }}>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '10px 14px', borderRadius: '10px' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Total Listings</div>
                      <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--primary, #c9a063)' }}>{properties.length}</div>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '10px 14px', borderRadius: '10px' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>For Sale</div>
                      <div style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>{properties.filter(p => p.type === 'sale').length}</div>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '10px 14px', borderRadius: '10px' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>For Rent</div>
                      <div style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>{properties.filter(p => p.type === 'rent').length}</div>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '10px 14px', borderRadius: '10px' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Client Inquiries</div>
                      <div style={{ fontSize: '20px', fontWeight: 800, color: '#10b981' }}>{inquiries.length}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* AGENT ACTIVE LISTINGS SHOWCASE (IN PROFILE) */}
              {isAgent && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-dark)', margin: '0 0 2px' }}>
                        Active Properties & Listings ({properties.length})
                      </h3>
                      <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>
                        Properties currently published and represented under your agent profile
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCreateClick}
                      style={{
                        backgroundColor: 'var(--primary, #c9a063)',
                        color: '#ffffff',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Plus size={15} />
                      <span>Create New Listing</span>
                    </button>
                  </div>

                  {properties.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '18px' }}>
                      {properties.map(property => {
                        const img = (Array.isArray(property.images) && property.images[0]) || property.image || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';
                        return (
                          <div
                            key={property._id || property.id}
                            style={{
                              borderRadius: '14px',
                              overflow: 'hidden',
                              border: '1px solid var(--border)',
                              backgroundColor: '#ffffff',
                              boxShadow: 'var(--shadow-sm)',
                              position: 'relative',
                              display: 'flex',
                              flexDirection: 'column'
                            }}
                          >
                            <div style={{ height: '140px', position: 'relative' }}>
                              <img src={img} alt={property.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              <span style={{
                                position: 'absolute',
                                top: '8px',
                                left: '8px',
                                backgroundColor: property.type === 'rent' ? '#0f172a' : 'var(--primary, #c9a063)',
                                color: '#ffffff',
                                fontSize: '10px',
                                fontWeight: 800,
                                padding: '2px 8px',
                                borderRadius: '4px',
                                textTransform: 'uppercase'
                              }}>
                                FOR {property.type === 'rent' ? 'RENT' : 'SALE'}
                              </span>
                              <div style={{ position: 'absolute', top: '8px', right: '8px', display: 'flex', gap: '6px' }}>
                                <button
                                  type="button"
                                  onClick={() => handleEditClick(property)}
                                  title="Edit Listing"
                                  style={{
                                    backgroundColor: 'rgba(15, 23, 42, 0.85)',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '28px',
                                    height: '28px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                  }}
                                >
                                  <Pencil size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => navigate(`/properties/${property._id || property.id}`)}
                                  title="View Public Listing"
                                  style={{
                                    backgroundColor: 'rgba(201, 160, 99, 0.9)',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '28px',
                                    height: '28px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                  }}
                                >
                                  <ExternalLink size={12} />
                                </button>
                              </div>
                            </div>
                            <div style={{ padding: '12px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                              <div>
                                <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--primary, #c9a063)', marginBottom: '2px' }}>
                                  {formatCurrencyPrice(property.price)}
                                  {property.type === 'rent' && <span style={{ fontSize: '11px', fontWeight: 500, color: '#64748b' }}>/mo</span>}
                                </div>
                                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-dark)', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {property.title}
                                </h4>
                                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
                                  {property.address?.street ? `${property.address.street}, ` : ''}{property.address?.city || 'Prime Location'}
                                </p>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '11px', color: '#64748b', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                                {property.bedrooms !== undefined && <span>{property.bedrooms} Beds</span>}
                                {property.bathrooms !== undefined && <span>{property.bathrooms} Baths</span>}
                                {property.areaSqft && <span>• {property.areaSqft} sqft</span>}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div style={{
                      border: '1px dashed var(--border)',
                      borderRadius: '14px',
                      padding: '36px 20px',
                      textAlign: 'center',
                      backgroundColor: '#f8fafc'
                    }}>
                      <Building2 size={32} style={{ color: 'var(--primary, #c9a063)', margin: '0 auto 10px', opacity: 0.6 }} />
                      <h4 style={{ fontSize: '14px', fontWeight: 700, margin: '0 0 4px', color: 'var(--text-dark)' }}>
                        No Active Listings Published Yet
                      </h4>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 14px' }}>
                        Create your first luxury listing to showcase homes to buyers and investors worldwide.
                      </p>
                      <button
                        type="button"
                        onClick={handleCreateClick}
                        style={{
                          backgroundColor: 'var(--primary, #c9a063)',
                          color: '#ffffff',
                          border: 'none',
                          padding: '8px 18px',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        + Create Your First Listing
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* EDIT PROFILE DETAILS FORM */}
              <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingTop: isAgent ? '24px' : '0', borderTop: isAgent ? '1px solid var(--border)' : 'none' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', fontWeight: 700, margin: 0, color: 'var(--text-dark)' }}>
                  {isAgent ? 'Edit Professional Profile Details' : 'Profile Information'}
                </h3>

                {/* Avatar Selector block */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                  <div style={{ position: 'relative', width: '90px', height: '90px' }}>
                    <img
                      src={previewUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'}
                      alt="Avatar Preview"
                      style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }}
                    />
                    <label htmlFor="avatar-file" style={{
                      position: 'absolute',
                      bottom: '0',
                      right: '0',
                      backgroundColor: 'var(--primary)',
                      color: '#ffffff',
                      padding: '6px',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: 'var(--shadow-sm)'
                    }}>
                      <Camera size={14} />
                      <input 
                        type="file" 
                        id="avatar-file" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)' }}>Your Profile Picture</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>PNG, JPG or WebP. Max 5MB file sizes.</span>
                  </div>
                </div>

              {/* Input Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: isAgent ? '1fr 1fr' : '1fr', gap: '20px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label htmlFor="name-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Full Name</label>
                    <input
                      type="text"
                      id="name-input"
                      name="name"
                      required
                      value={profileData.name}
                      onChange={handleProfileChange}
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label htmlFor="email-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Email Address</label>
                    <input
                      type="email"
                      id="email-input"
                      name="email"
                      required
                      value={profileData.email}
                      onChange={handleProfileChange}
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: isAgent ? '1fr 1fr' : '1fr', gap: '20px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label htmlFor="phone-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Phone Number</label>
                    <input
                      type="tel"
                      id="phone-input"
                      name="phone"
                      value={profileData.phone}
                      onChange={handleProfileChange}
                      placeholder="e.g. +1 (555) 0122"
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                    />
                  </div>

                  {isAgent && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label htmlFor="agentType-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Operating Structure</label>
                      <select
                        id="agentType-input"
                        name="agentType"
                        value={profileData.agentType || 'broker'}
                        onChange={handleProfileChange}
                        style={{ padding: '10px 36px 10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none', backgroundColor: '#ffffff' }}
                      >
                        <option value="business_owner">🏢 Registered Business Owner</option>
                        <option value="broker">🤝 Licensed Broker</option>
                        <option value="freelancer">💼 Freelance Consultant</option>
                      </select>
                    </div>
                  )}
                </div>

                {isAgent && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    {profileData.agentType === 'business_owner' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label htmlFor="businessName-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Registered Business Name</label>
                        <input
                          type="text"
                          id="businessName-input"
                          name="businessName"
                          placeholder="e.g. Apex Realty & Investments Ltd."
                          value={profileData.businessName || ''}
                          onChange={(e) => {
                            handleProfileChange(e);
                            setProfileData(prev => ({ ...prev, agency: e.target.value }));
                          }}
                          style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                        />
                      </div>
                    ) : profileData.agentType === 'freelancer' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label htmlFor="businessName-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Practice / Trade Name</label>
                        <input
                          type="text"
                          id="businessName-input"
                          name="businessName"
                          placeholder="e.g. Alex Rivera Real Estate Advisory"
                          value={profileData.businessName || ''}
                          onChange={(e) => {
                            handleProfileChange(e);
                            setProfileData(prev => ({ ...prev, agency: e.target.value }));
                          }}
                          style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                        />
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label htmlFor="companyName-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Brokerage / Company Name</label>
                        <input
                          type="text"
                          id="companyName-input"
                          name="companyName"
                          placeholder="e.g. Sotheby's International Realty"
                          value={profileData.companyName || ''}
                          onChange={(e) => {
                            handleProfileChange(e);
                            setProfileData(prev => ({ ...prev, agency: e.target.value }));
                          }}
                          style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                        />
                      </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label htmlFor="licenseNumber-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>RERA / License Number</label>
                      <input
                        type="text"
                        id="licenseNumber-input"
                        name="licenseNumber"
                        placeholder="e.g. PRM/KA/RERA/... or DRE #..."
                        value={profileData.licenseNumber || ''}
                        onChange={handleProfileChange}
                        style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                      />
                    </div>
                  </div>
                )}

                {isAgent && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label htmlFor="taxId-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>GSTIN / Tax ID / EIN</label>
                      <input
                        type="text"
                        id="taxId-input"
                        name="taxId"
                        placeholder="e.g. 07AAAAA0000A1Z5"
                        value={profileData.taxId || ''}
                        onChange={handleProfileChange}
                        style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label htmlFor="panNumber-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>PAN Card / Secondary ID</label>
                      <input
                        type="text"
                        id="panNumber-input"
                        name="panNumber"
                        placeholder="e.g. ABCDE1234F"
                        value={profileData.panNumber || ''}
                        onChange={handleProfileChange}
                        style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                      />
                    </div>
                  </div>
                )}

                {isAgent && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label htmlFor="experience-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Years of Experience</label>
                      <input
                        type="number"
                        id="experience-input"
                        name="yearsOfExperience"
                        value={profileData.yearsOfExperience}
                        onChange={handleProfileChange}
                        style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                      />
                    </div>
                  </div>
                )}

                {isAgent && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label htmlFor="bio-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Biography (Bio)</label>
                    <textarea
                      id="bio-input"
                      name="bio"
                      rows={4}
                      value={profileData.bio}
                      onChange={handleProfileChange}
                      placeholder="Describe your target markets and expertise."
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none', resize: 'vertical', lineHeight: 1.5 }}
                    />
                  </div>
                )}

                {/* Online Presence & Social Media Links */}
                {isAgent && (
                  <div style={{
                    padding: '24px',
                    borderRadius: '16px',
                    backgroundColor: 'rgba(201, 160, 99, 0.05)',
                    border: '1px solid rgba(201, 160, 99, 0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                  }}>
                    <div>
                      <h4 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 700, color: 'var(--text-dark)' }}>
                        Public Links & Social Media Presence
                      </h4>
                      <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>
                        Add your official website, portfolio, and social channels. These will be visible on your public agent profile.
                      </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label htmlFor="website-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Official Website</label>
                        <input
                          type="text"
                          id="website-input"
                          name="website"
                          placeholder="https://yourwebsite.com"
                          value={profileData.website || ''}
                          onChange={handleProfileChange}
                          style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label htmlFor="portfolio-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Curated Portfolio</label>
                        <input
                          type="text"
                          id="portfolio-input"
                          name="portfolio"
                          placeholder="https://portfolio.com/me"
                          value={profileData.portfolio || ''}
                          onChange={handleProfileChange}
                          style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label htmlFor="instagram-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Instagram</label>
                        <input
                          type="text"
                          id="instagram-input"
                          name="instagram"
                          placeholder="@username or URL"
                          value={profileData.instagram || ''}
                          onChange={handleProfileChange}
                          style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label htmlFor="twitter-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>X (Twitter)</label>
                        <input
                          type="text"
                          id="twitter-input"
                          name="twitter"
                          placeholder="@username or URL"
                          value={profileData.twitter || ''}
                          onChange={handleProfileChange}
                          style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label htmlFor="linkedin-input" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>LinkedIn</label>
                        <input
                          type="text"
                          id="linkedin-input"
                          name="linkedin"
                          placeholder="https://linkedin.com/in/username"
                          value={profileData.linkedin || ''}
                          onChange={handleProfileChange}
                          style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  backgroundColor: 'var(--primary)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  width: 'fit-content',
                  transition: 'background-color 0.2s'
                }}
                className="save-btn"
              >
                <Save size={16} />
                <span>{loading ? 'Saving...' : 'Save Profile Details'}</span>
              </button>
            </form>
          </div>
          )}

          {/* SAVED SEARCHES TAB (BUYERS ONLY) */}
          {activeTab === 'searches' && !isAgent && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, margin: 0, color: 'var(--text-dark)' }}>
                Saved Searches
              </h2>
              <div style={{
                border: '1px dashed var(--border)',
                borderRadius: '16px',
                padding: '48px 24px',
                textAlign: 'center',
                color: 'var(--text-muted)',
                backgroundColor: 'var(--bg-offset)'
              }}>
                <Search size={36} style={{ color: 'var(--primary)', marginBottom: '12px', opacity: 0.8 }} />
                <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 600, color: 'var(--text-dark)' }}>Saved Searches Panel</h4>
                <p style={{ margin: 0, fontSize: '14px' }}>Feature coming soon! You will be able to save filters defined in listings.</p>
              </div>
            </div>
          )}

          {/* MY LISTINGS TAB (AGENTS ONLY) */}
          {activeTab === 'listings' && isAgent && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, margin: 0, color: 'var(--text-dark)' }}>
                  My Listed Properties
                </h2>
                <button
                  onClick={handleCreateClick}
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                  className="save-btn"
                >
                  <Plus size={16} />
                  <span>Create Listing</span>
                </button>
              </div>

              {properties.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
                  {properties.map(property => (
                    <div key={property._id || property.id} style={{ position: 'relative', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden', backgroundColor: '#ffffff', boxShadow: 'var(--shadow-sm)' }}>
                      <div style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 10, display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => handleEditClick(property)}
                          style={{
                            backgroundColor: 'var(--primary)',
                            color: '#ffffff',
                            border: 'none',
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                          }}
                          title="Edit Listing"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handlePropertyDelete(property._id || property.id)}
                          style={{
                            backgroundColor: '#ef4444',
                            color: '#ffffff',
                            border: 'none',
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                          }}
                          title="Delete Listing"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <img
                        src={property.images?.[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'}
                        alt={property.title}
                        style={{ width: '100%', height: '180px', objectFit: 'cover' }}
                      />
                      <div style={{ padding: '16px' }}>
                        <h4 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700, color: 'var(--text-dark)' }}>{property.title}</h4>
                        <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: 'var(--text-muted)' }}>
                          {property.address?.street}, {property.address?.city}
                        </p>
                        <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--primary)' }}>
                          {formatPrice(property.price, property.type)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ border: '1px dashed var(--border)', borderRadius: '16px', padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  You have not listed any properties yet. Click "Create Listing" to start.
                </div>
              )}
            </div>
          )}

          {/* INQUIRIES RECEIVED TAB (AGENTS ONLY) */}
          {activeTab === 'inquiries' && isAgent && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, margin: 0, color: 'var(--text-dark)' }}>
                Client Inquiries
              </h2>
              <InquiryList inquiries={inquiries} loading={loading} />
            </div>
          )}

          {/* PASSWORD & SECURITY TAB (BOTH) */}
          {activeTab === 'security' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
              <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 700, margin: 0, color: 'var(--text-dark)' }}>
                  Password & Security
                </h2>

                {passError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', backgroundColor: '#fef2f2', color: '#ef4444', borderRadius: '8px', fontSize: '13px' }}>
                    <AlertCircle size={16} />
                    <span>{passError}</span>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label htmlFor="cur-pass" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Current Password</label>
                    <input
                      type="password"
                      id="cur-pass"
                      required
                      value={passData.currentPassword}
                      onChange={(e) => setPassData(p => ({ ...p, currentPassword: e.target.value }))}
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label htmlFor="new-pass" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>New Password</label>
                    <input
                      type="password"
                      id="new-pass"
                      required
                      value={passData.newPassword}
                      onChange={(e) => setPassData(p => ({ ...p, newPassword: e.target.value }))}
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label htmlFor="conf-pass" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Confirm New Password</label>
                    <input
                      type="password"
                      id="conf-pass"
                      required
                      value={passData.confirmPassword}
                      onChange={(e) => setPassData(p => ({ ...p, confirmPassword: e.target.value }))}
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    width: 'fit-content',
                    transition: 'background-color 0.2s'
                  }}
                  className="save-btn"
                >
                  <Save size={16} />
                  <span>{loading ? 'Updating...' : 'Update Password'}</span>
                </button>
              </form>

              {/* DANGER ZONE - DELETE ACCOUNT */}
              <div style={{
                marginTop: '16px',
                paddingTop: '32px',
                borderTop: '1px solid #fee2e2'
              }}>
                <h3 style={{ color: '#b91c1c', fontFamily: 'var(--font-serif)', fontSize: '20px', fontWeight: 700, margin: '0 0 8px 0' }}>
                  Danger Zone
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '0 0 18px 0', lineHeight: 1.5 }}>
                  Permanently delete your profile account and all associated data. Listed properties and message inquiries will be removed from active catalogs. This action cannot be undone.
                </p>
                <button
                  onClick={handleDeleteAccount}
                  style={{
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#ef4444'}
                >
                  Delete Account
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* CREATE PROPERTY LISTING MODAL (AGENTS ONLY) */}
      {isModalOpen && isAgent && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(18, 24, 36, 0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            width: '100%',
            maxWidth: '600px',
            maxHeight: '90vh',
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '32px',
            position: 'relative',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)'
          }}>
            <button
              onClick={() => setIsModalOpen(false)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-muted)'
              }}
            >
              <X size={20} />
            </button>

            {modalSuccess ? (
              <div style={{ textAlign: 'center', padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                <CheckCircle size={54} style={{ color: '#10b981' }} />
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 700, margin: 0 }}>
                  {editingPropertyId ? 'Property Updated' : 'Property Created'}
                </h3>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                  {editingPropertyId 
                    ? 'Your property details have been successfully updated.' 
                    : 'Your property has been successfully added to listings.'}
                </p>
              </div>
            ) : (
              <form onSubmit={handlePropertySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 700, margin: 0, color: 'var(--text-dark)' }}>
                  {editingPropertyId ? 'Edit Property Listing' : 'Add New Property'}
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Property Title</label>
                  <input 
                    type="text" 
                    name="title" 
                    required 
                    value={propertyForm.title} 
                    onChange={handlePropertyFormChange}
                    placeholder="Glass Waterfront Villa"
                    style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Description</label>
                  <textarea 
                    name="description" 
                    required 
                    rows={3} 
                    value={propertyForm.description} 
                    onChange={handlePropertyFormChange}
                    placeholder="Describe highlights and amenities."
                    style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none', resize: 'vertical' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Price ($)</label>
                    <input 
                      type="number" 
                      name="price" 
                      required 
                      value={propertyForm.price} 
                      onChange={handlePropertyFormChange}
                      placeholder="1200000"
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none', width: '100%', minWidth: 0 }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Transaction Type</label>
                    <select 
                      name="type" 
                      value={propertyForm.type} 
                      onChange={handlePropertyFormChange}
                      style={{ padding: '10px 36px 10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none', height: '42px', backgroundColor: '#ffffff', width: '100%', minWidth: 0 }}
                    >
                      <option value="sale">For Sale</option>
                      <option value="rent">For Rent</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>Beds</label>
                    <input 
                      type="number" 
                      name="bedrooms" 
                      required 
                      value={propertyForm.bedrooms} 
                      onChange={handlePropertyFormChange}
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none', width: '100%', minWidth: 0 }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>Baths</label>
                    <input 
                      type="number" 
                      name="bathrooms" 
                      required 
                      value={propertyForm.bathrooms} 
                      onChange={handlePropertyFormChange}
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none', width: '100%', minWidth: 0 }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>Area (sqft)</label>
                    <input 
                      type="number" 
                      name="areaSqft" 
                      required 
                      value={propertyForm.areaSqft} 
                      onChange={handlePropertyFormChange}
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none', width: '100%', minWidth: 0 }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>Type</label>
                    <select 
                      name="propertyType" 
                      value={propertyForm.propertyType} 
                      onChange={handlePropertyFormChange}
                      style={{ padding: '10px 32px 10px 10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', outline: 'none', height: '42px', backgroundColor: '#ffffff', width: '100%', minWidth: 0 }}
                    >
                      <option value="apartment">Apartment</option>
                      <option value="house">House</option>
                      <option value="villa">Villa</option>
                      <option value="commercial">Commercial</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Street Address</label>
                    <input 
                      type="text" 
                      name="street" 
                      required 
                      value={propertyForm.street} 
                      onChange={handlePropertyFormChange}
                      placeholder="123 Ocean Blvd"
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>City</label>
                    <input 
                      type="text" 
                      name="city" 
                      required 
                      value={propertyForm.city} 
                      onChange={handlePropertyFormChange}
                      placeholder="Los Angeles"
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Country</label>
                    <input 
                      type="text" 
                      name="country" 
                      required 
                      value={propertyForm.country} 
                      onChange={handlePropertyFormChange}
                      placeholder="United States"
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Longitude</label>
                    <input 
                      type="text" 
                      name="lng" 
                      required 
                      value={propertyForm.lng} 
                      onChange={handlePropertyFormChange}
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Latitude</label>
                    <input 
                      type="text" 
                      name="lat" 
                      required 
                      value={propertyForm.lat} 
                      onChange={handlePropertyFormChange}
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                    />
                  </div>
                </div>

                {/* Drag-and-drop Image Upload Zone */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-dark)' }}>
                    Property Images (Required: 3 to 10)
                  </label>
                  
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    style={{
                      border: dragActive ? '2px dashed var(--primary)' : '2px dashed var(--border)',
                      borderRadius: '12px',
                      padding: '30px 20px',
                      textAlign: 'center',
                      backgroundColor: dragActive ? 'rgba(197, 160, 89, 0.05)' : 'var(--bg-offset)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      position: 'relative'
                    }}
                    onClick={() => document.getElementById('image-upload-input').click()}
                  >
                    <input 
                      type="file" 
                      id="image-upload-input"
                      multiple 
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleImageFileChange}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '24px' }}>📸</span>
                      <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-dark)' }}>
                        Drag & Drop your images here, or <span style={{ color: 'var(--primary)', textDecoration: 'underline' }}>browse</span>
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Supports JPG, PNG, WEBP (min 3, max 10 images)
                      </span>
                    </div>
                  </div>

                  {/* Thumbnail Previews Grid */}
                  {selectedImages.length > 0 && (
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(5, 1fr)',
                      gap: '12px',
                      marginTop: '8px'
                    }}>
                      {selectedImages.map((img, idx) => {
                        const url = typeof img === 'string' ? img : URL.createObjectURL(img);
                        return (
                          <div key={idx} style={{ position: 'relative', width: '100%', pt: '100%', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                            <img src={url} alt={`preview-${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage(idx);
                              }}
                              style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                backgroundColor: 'rgba(18, 24, 36, 0.75)',
                                color: '#ffffff',
                                border: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                fontSize: '10px',
                                fontWeight: 'bold'
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Image Counter and Errors */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                    <span style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: selectedImages.length < 3 || selectedImages.length > 10 ? '#ef4444' : '#10b981'
                    }}>
                      {selectedImages.length}/10 images
                    </span>
                    {imageError && (
                      <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: 600 }}>
                        {imageError}
                      </span>
                    )}
                  </div>
                </div>

                {/* PDF Brochure Upload Field */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-dark)' }}>
                    Property Brochure (PDF, optional)
                  </label>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--bg-offset)'
                  }}>
                    <input 
                      type="file" 
                      accept="application/pdf"
                      onChange={handleBrochureFileChange}
                      style={{ fontSize: '13px', outline: 'none', flexGrow: 1 }}
                    />
                    {selectedBrochure && (
                      <button 
                        type="button" 
                        onClick={() => setSelectedBrochure(null)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 600, fontSize: '12px' }}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {brochureError && (
                    <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: 600, marginTop: '2px' }}>
                      {brochureError}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>Amenities (comma separated)</label>
                  <input 
                    type="text" 
                    name="amenities" 
                    value={propertyForm.amenities} 
                    onChange={handlePropertyFormChange}
                    style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '12px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontSize: '15px',
                    marginTop: '10px'
                  }}
                >
                  {loading ? (editingPropertyId ? 'Saving...' : 'Creating...') : (editingPropertyId ? 'Save Changes' : 'Save Property Listing')}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Public Profile Preview Modal */}
      {showPublicProfileModal && (
        <AgentProfileModal
          initialAgent={{
            _id: currentUser?.id || currentUser?._id,
            id: currentUser?.id || currentUser?._id,
            name: profileData.name || currentUser?.name || 'Agent Professional',
            email: profileData.email || currentUser?.email || 'agent@estate.com',
            phone: profileData.phone || currentUser?.phone || '+1 (555) 0199',
            agency: profileData.agency || currentUser?.agency || 'Estate Luxury Group',
            bio: profileData.bio || currentUser?.bio || '',
            photo: previewUrl || currentUser?.photo,
            yearsOfExperience: Number(profileData.yearsOfExperience) || currentUser?.yearsOfExperience || 1,
            website: profileData.website || currentUser?.website || '',
            portfolio: profileData.portfolio || currentUser?.portfolio || '',
            socialMedia: {
              instagram: profileData.instagram || currentUser?.socialMedia?.instagram || '',
              twitter: profileData.twitter || currentUser?.socialMedia?.twitter || '',
              linkedin: profileData.linkedin || currentUser?.socialMedia?.linkedin || '',
              facebook: profileData.facebook || currentUser?.socialMedia?.facebook || '',
              youtube: profileData.youtube || currentUser?.socialMedia?.youtube || ''
            },
            listings: properties
          }}
          agentId={currentUser?.id || currentUser?._id}
          onClose={() => setShowPublicProfileModal(false)}
        />
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .save-btn:hover {
          background-color: var(--primary-hover) !important;
        }
        .logout-sidebar-btn:hover {
          background-color: rgba(239, 68, 68, 0.08) !important;
        }
        @media (max-width: 768px) {
          .profile-sidebar {
            grid-column: span 12 !important;
          }
          .profile-content {
            grid-column: span 12 !important;
          }
        }
      `}</style>
    </div>
  );
}
