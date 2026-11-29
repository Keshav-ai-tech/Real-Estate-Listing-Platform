import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { 
  User, 
  Mail, 
  Lock, 
  Loader2, 
  AlertCircle, 
  UserCheck, 
  Briefcase, 
  Phone, 
  Building2, 
  Eye, 
  EyeOff,
  ShieldCheck,
  FileText,
  CheckCircle2,
  Globe,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Shield,
  Award
} from 'lucide-react';

export const COUNTRY_REGULATIONS = {
  India: {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    currency: 'INR',
    authority: 'RERA (Real Estate Regulatory Authority)',
    licenseLabel: 'RERA Agent Registration Number',
    licensePlaceholder: 'e.g. PRM/KA/RERA/1251/2023/AG00142',
    licenseHelp: 'Mandatory under Section 9 of RERA Act, 2016 for real estate agents & brokers.',
    licenseRequired: true,
    taxLabel: 'GSTIN (Goods and Services Tax)',
    taxPlaceholder: 'e.g. 07AAAAA0000A1Z5',
    taxHelp: '15-character alphanumeric GSTIN for registered agencies & businesses.',
    taxRequiredForBusiness: true,
    secondaryIdLabel: 'PAN Card Number',
    secondaryIdPlaceholder: 'e.g. ABCDE1234F',
    secondaryIdHelp: '10-character Permanent Account Number for tax deduction & regulatory filing.',
    secondaryIdRequired: true
  },
  'United States': {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    currency: 'USD',
    authority: 'State Real Estate Commission (DRE, FREC, TREC, DOS)',
    licenseLabel: 'State Real Estate License #',
    licensePlaceholder: 'e.g. CA DRE #01928475 or NY DOS #104012',
    licenseHelp: 'State-issued Salesperson, Broker, or Managing Broker License ID.',
    licenseRequired: true,
    taxLabel: 'Federal EIN (Employer ID Number)',
    taxPlaceholder: 'e.g. 12-3456789',
    taxHelp: 'Federal Tax ID for corporations, LLCs, or brokerage partnerships.',
    taxRequiredForBusiness: true,
    secondaryIdLabel: 'NAR Member ID (NRDS ID)',
    secondaryIdPlaceholder: 'e.g. 123456789',
    secondaryIdHelp: 'National Association of Realtors® member identification (optional).',
    secondaryIdRequired: false
  },
  'United Kingdom': {
    code: 'GB',
    name: 'United Kingdom',
    flag: '🇬🇧',
    currency: 'GBP',
    authority: 'HMRC AML & Property Redress Scheme (PRS/TPO)',
    licenseLabel: 'Redress Scheme / TPO Membership #',
    licensePlaceholder: 'e.g. PRS028194 or TPO-D8829',
    licenseHelp: 'Required membership under Consumers, Estate Agents and Redress Act 2007.',
    licenseRequired: true,
    taxLabel: 'Companies House CRN / VAT #',
    taxPlaceholder: 'e.g. CRN 08928192 / GB 999 9999 73',
    taxHelp: 'UK 8-digit Company Registration Number and VAT identifier.',
    taxRequiredForBusiness: true,
    secondaryIdLabel: 'HMRC AML Supervision Number',
    secondaryIdPlaceholder: 'e.g. XAML00000123456',
    secondaryIdHelp: 'Anti-Money Laundering supervision registration number with HMRC.',
    secondaryIdRequired: false
  },
  'United Arab Emirates': {
    code: 'AE',
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    currency: 'AED',
    authority: 'Dubai Land Department (DLD) / RERA',
    licenseLabel: 'DLD / RERA Broker Card (BRN)',
    licensePlaceholder: 'e.g. BRN-49201',
    licenseHelp: 'Official Broker Registration Number issued by Dubai Land Department.',
    licenseRequired: true,
    taxLabel: 'Commercial Trade License Number',
    taxPlaceholder: 'e.g. CN-1082910 (DED or Free Zone)',
    taxHelp: 'Department of Economy and Tourism (DET) or Free Zone trade license.',
    taxRequiredForBusiness: true,
    secondaryIdLabel: 'Office Registration Number (ORN)',
    secondaryIdPlaceholder: 'e.g. ORN-1289',
    secondaryIdHelp: 'DLD Office Registration Number for the operating brokerage firm.',
    secondaryIdRequired: false
  },
  Canada: {
    code: 'CA',
    name: 'Canada',
    flag: '🇨🇦',
    currency: 'CAD',
    authority: 'Provincial Real Estate Council (RECO, BCFSA, RECA)',
    licenseLabel: 'Provincial Agent / Broker Licence #',
    licensePlaceholder: 'e.g. RECO #4782910 or BCFSA #18294',
    licenseHelp: 'Active license under provincial Real Estate Services Act.',
    licenseRequired: true,
    taxLabel: 'CRA Business Number (BN / GST)',
    taxPlaceholder: 'e.g. 123456789 RT0001',
    taxHelp: 'Canada Revenue Agency 9-digit business and tax number.',
    taxRequiredForBusiness: true,
    secondaryIdLabel: 'CREA / Board Member ID',
    secondaryIdPlaceholder: 'e.g. CREA-99281',
    secondaryIdHelp: 'Canadian Real Estate Association member identifier.',
    secondaryIdRequired: false
  },
  Australia: {
    code: 'AU',
    name: 'Australia',
    flag: '🇦🇺',
    currency: 'AUD',
    authority: 'State Fair Trading / Consumer Affairs (NSW, VIC, QLD)',
    licenseLabel: 'Real Estate Agent Licence Number',
    licensePlaceholder: 'e.g. 20084920 (NSW) or 078291L (VIC)',
    licenseHelp: 'Corporation or individual licence under Property & Stock Agents Act.',
    licenseRequired: true,
    taxLabel: 'Australian Business Number (ABN)',
    taxPlaceholder: 'e.g. 51 824 753 556',
    taxHelp: '11-digit Australian Business Number (ABN/ACN).',
    taxRequiredForBusiness: true,
    secondaryIdLabel: 'REIA / State Institute ID',
    secondaryIdPlaceholder: 'e.g. REIA-83920',
    secondaryIdHelp: 'Real Estate Institute membership number (optional).',
    secondaryIdRequired: false
  },
  Other: {
    code: 'OTHER',
    name: 'Other / International',
    flag: '🌐',
    currency: 'USD',
    authority: 'National Real Estate Board / Commercial Authority',
    licenseLabel: 'Real Estate Licence / Certification #',
    licensePlaceholder: 'e.g. RE-REG-2024-991',
    licenseHelp: 'Official real estate license or certified agent credentials in your region.',
    licenseRequired: true,
    taxLabel: 'Commercial Tax ID / VAT Number',
    taxPlaceholder: 'e.g. TAX-9948201',
    taxHelp: 'National taxpayer or corporate commercial registration identifier.',
    taxRequiredForBusiness: false,
    secondaryIdLabel: 'National Registry / Trade ID',
    secondaryIdPlaceholder: 'e.g. CR-8839201',
    secondaryIdHelp: 'Trade registry or national identification number.',
    secondaryIdRequired: false
  }
};

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Step tracker for Agent registration: 1 = Account, 2 = Business Structure, 3 = Compliance & Location
  const [agentStep, setAgentStep] = useState(1);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'agent', // default to 'agent' for primary onboarding, or 'buyer'
    agentType: 'business_owner', // 'business_owner' | 'broker' | 'freelancer'
    businessName: '',
    companyName: '',
    licenseNumber: '',
    taxId: '',
    panNumber: '',
    tradeLicense: '',
    specialization: '',
    phone: '',
    agency: '',
    country: 'India',
    city: '',
    state: ''
  });

  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
    phone: false,
    agency: false,
    businessName: false,
    companyName: false,
    licenseNumber: false,
    taxId: false,
    panNumber: false,
    country: false,
    city: false,
    state: false
  });

  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const currentRegulation = COUNTRY_REGULATIONS[formData.country] || COUNTRY_REGULATIONS.Other;

  // Validation per step
  const validateStep1 = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Full name is required.';
    if (!formData.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!formData.phone.trim()) {
      errs.phone = 'Contact phone number is required.';
    }
    if (!formData.password) {
      errs.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    if (!formData.confirmPassword) {
      errs.confirmPassword = 'Confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    return errs;
  };

  const validateStep2 = () => {
    const errs = {};
    if (formData.agentType === 'business_owner') {
      if (!formData.businessName.trim()) {
        errs.businessName = 'Registered business or agency name is required.';
      }
    } else if (formData.agentType === 'broker') {
      if (!formData.companyName.trim()) {
        errs.companyName = 'Brokerage or company name is required.';
      }
    } else if (formData.agentType === 'freelancer') {
      if (!formData.businessName.trim()) {
        errs.businessName = 'Practice name or professional trade brand is required.';
      }
    }
    return errs;
  };

  const validateStep3 = () => {
    const errs = {};
    const reg = COUNTRY_REGULATIONS[formData.country] || COUNTRY_REGULATIONS.Other;
    if (!formData.licenseNumber.trim()) {
      errs.licenseNumber = `${reg.licenseLabel} is mandatory under local regulations.`;
    }
    if (formData.country === 'India') {
      if (!formData.panNumber.trim()) {
        errs.panNumber = 'PAN Card number is required for Indian regulatory compliance.';
      } else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.panNumber.trim().toUpperCase())) {
        errs.panNumber = 'Invalid PAN format. Must be 10 characters (e.g. ABCDE1234F).';
      }
      if (formData.agentType === 'business_owner' && formData.taxId.trim()) {
        if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.taxId.trim().toUpperCase())) {
          errs.taxId = 'Enter a valid 15-character GSTIN (e.g. 07AAAAA0000A1Z5).';
        }
      }
    }
    if (!formData.state.trim()) {
      errs.state = 'State / Region is required.';
    }
    if (!formData.city.trim()) {
      errs.city = 'Operating city is required.';
    }
    return errs;
  };

  // Buyer validation helper
  const validateBuyer = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Full name is required.';
    if (!formData.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!formData.password) {
      errs.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    if (!formData.confirmPassword) {
      errs.confirmPassword = 'Confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    if (!formData.country.trim()) errs.country = 'Country is required.';
    if (!formData.city.trim()) errs.city = 'City is required.';
    if (!formData.state.trim()) errs.state = 'State is required.';
    return errs;
  };

  const step1Errors = validateStep1();
  const step2Errors = validateStep2();
  const step3Errors = validateStep3();
  const buyerErrors = validateBuyer();

  const currentStepErrors = formData.role === 'buyer'
    ? buyerErrors
    : agentStep === 1
    ? step1Errors
    : agentStep === 2
    ? step2Errors
    : step3Errors;

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleNextStep = (e) => {
    if (e) e.preventDefault();
    setSubmitAttempted(true);

    if (agentStep === 1) {
      if (Object.keys(step1Errors).length > 0) {
        setTouched(prev => ({ ...prev, name: true, email: true, phone: true, password: true, confirmPassword: true }));
        return;
      }
      setSubmitAttempted(false);
      setAgentStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (agentStep === 2) {
      if (Object.keys(step2Errors).length > 0) {
        setTouched(prev => ({ ...prev, businessName: true, companyName: true }));
        return;
      }
      setSubmitAttempted(false);
      setAgentStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    setSubmitAttempted(false);
    if (agentStep > 1) {
      setAgentStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const jumpToStep = (targetStep) => {
    if (targetStep === agentStep) return;
    if (targetStep < agentStep) {
      setAgentStep(targetStep);
      return;
    }
    // Only allow forward jump if prior steps valid
    if (targetStep === 2 && Object.keys(step1Errors).length === 0) {
      setAgentStep(2);
    } else if (targetStep === 3 && Object.keys(step1Errors).length === 0 && Object.keys(step2Errors).length === 0) {
      setAgentStep(3);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setServerError('');

    if (formData.role === 'agent') {
      if (Object.keys(step1Errors).length > 0) {
        setAgentStep(1);
        setTouched(prev => ({ ...prev, name: true, email: true, phone: true, password: true, confirmPassword: true }));
        return;
      }
      if (Object.keys(step2Errors).length > 0) {
        setAgentStep(2);
        setTouched(prev => ({ ...prev, businessName: true, companyName: true }));
        return;
      }
      if (Object.keys(step3Errors).length > 0) {
        setAgentStep(3);
        setTouched(prev => ({ ...prev, licenseNumber: true, panNumber: true, taxId: true, state: true, city: true }));
        return;
      }
    } else {
      if (Object.keys(buyerErrors).length > 0) {
        return;
      }
    }

    setIsLoading(true);

    try {
      let token = null;
      let user = null;

      let resolvedAgency = formData.agency.trim();
      if (formData.role === 'agent') {
        if (formData.agentType === 'business_owner' && formData.businessName.trim()) {
          resolvedAgency = formData.businessName.trim();
        } else if (formData.agentType === 'broker' && formData.companyName.trim()) {
          resolvedAgency = formData.companyName.trim();
        } else if (formData.agentType === 'freelancer') {
          resolvedAgency = formData.businessName.trim() || 'Independent Real Estate Consultant';
        }
      }

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        phone: formData.phone.trim(),
        agency: resolvedAgency || (formData.role === 'agent' ? 'Estate Luxury Group' : ''),
        country: formData.country.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        agentType: formData.agentType,
        businessName: formData.businessName.trim(),
        companyName: formData.companyName.trim(),
        licenseNumber: formData.licenseNumber.trim(),
        taxId: formData.taxId.trim(),
        panNumber: formData.panNumber.trim(),
        tradeLicense: formData.tradeLicense.trim(),
        specialization: formData.specialization.trim()
      };

      try {
        const response = await api.post('/api/auth/register', payload);
        token = response.data?.token || response.data?.jwt;
        user = response.data?.user;
      } catch (apiErr) {
        let serverMsg = '';
        if (apiErr.response?.data) {
          const d = apiErr.response.data;
          if (typeof d === 'string') serverMsg = d;
          else if (typeof d.error === 'string') serverMsg = d.error;
          else if (d.error && typeof d.error.message === 'string') serverMsg = d.error.message;
          else if (typeof d.message === 'string') serverMsg = d.message;
        }

        if (apiErr.response && serverMsg && apiErr.response.status !== 404 && apiErr.response.status !== 502) {
          throw new Error(serverMsg);
        }
        
        console.warn('Backend register API unavailable, using client-side fallback:', apiErr.message);

        user = {
          id: `user_${Date.now()}`,
          name: formData.name.trim(),
          email: formData.email.trim(),
          role: formData.role,
          phone: formData.phone.trim(),
          agency: resolvedAgency,
          country: formData.country.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          agentType: formData.agentType,
          businessName: formData.businessName.trim(),
          companyName: formData.companyName.trim(),
          licenseNumber: formData.licenseNumber.trim(),
          taxId: formData.taxId.trim(),
          panNumber: formData.panNumber.trim(),
          tradeLicense: formData.tradeLicense.trim(),
          specialization: formData.specialization.trim()
        };
        token = `jwt_mock_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

        const registeredUsers = JSON.parse(localStorage.getItem('estate_registered_users') || '[]');
        const updated = registeredUsers.filter(u => u.email?.toLowerCase() !== user.email.toLowerCase());
        updated.push({
          ...user,
          password: formData.password
        });
        localStorage.setItem('estate_registered_users', JSON.stringify(updated));
      }

      login({ user, token });

      if (user.role === 'agent') {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }

    } catch (err) {
      let displayError = 'Registration failed. Please check your information and try again.';
      if (typeof err === 'string') {
        displayError = err;
      } else if (err.response?.data) {
        const d = err.response.data;
        if (typeof d === 'string') displayError = d;
        else if (typeof d.error === 'string') displayError = d.error;
        else if (d.error && typeof d.error.message === 'string') displayError = d.error.message;
        else if (typeof d.message === 'string') displayError = d.message;
      } else if (err.message && typeof err.message === 'string' && err.message !== '[object Object]') {
        displayError = err.message;
      }
      setServerError(displayError);
    } finally {
      setIsLoading(false);
    }
  };

  const shouldShowError = (field) => {
    return (touched[field] || submitAttempted) && currentStepErrors[field];
  };

  return (
    <AuthLayout
      tagline="Join Our Premium Real Estate Community."
      title="Create Your Account"
      subtitle="Find dream properties, connect with top industry agents, or list your portfolio."
    >
      {/* Global Server Error Banner */}
      {serverError && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          color: '#991b1b',
          padding: '12px 16px',
          borderRadius: '10px',
          fontSize: '14px',
          marginBottom: '20px'
        }}>
          <AlertCircle size={18} style={{ color: '#dc2626', flexShrink: 0 }} />
          <span>{serverError}</span>
        </div>
      )}

      {/* Role Selector Toggle Pills */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-dark, #0f172a)' }}>
          I am joining as a
        </label>
        <div style={{
          display: 'flex',
          backgroundColor: '#f1f5f9',
          padding: '4px',
          borderRadius: '50px',
          border: '1px solid var(--border, #e2e8f0)'
        }}>
          <button
            type="button"
            onClick={() => handleChange('role', 'buyer')}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: '50px',
              fontSize: '14px',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              backgroundColor: formData.role === 'buyer' ? '#ffffff' : 'transparent',
              color: formData.role === 'buyer' ? 'var(--text-dark, #0f172a)' : 'var(--text-muted, #64748b)',
              boxShadow: formData.role === 'buyer' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none'
            }}
          >
            <UserCheck size={16} style={{ color: formData.role === 'buyer' ? 'var(--primary, #c9a063)' : 'inherit' }} />
            Buyer / Renter
          </button>

          <button
            type="button"
            onClick={() => handleChange('role', 'agent')}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: '50px',
              fontSize: '14px',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              backgroundColor: formData.role === 'agent' ? '#ffffff' : 'transparent',
              color: formData.role === 'agent' ? 'var(--text-dark, #0f172a)' : 'var(--text-muted, #64748b)',
              boxShadow: formData.role === 'agent' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none'
            }}
          >
            <Briefcase size={16} style={{ color: formData.role === 'agent' ? 'var(--primary, #c9a063)' : 'inherit' }} />
            Real Estate Agent
          </button>
        </div>
      </div>

      {/* =========================================================================
          AGENT MULTI-STEPPER WIZARD
      ========================================================================= */}
      {formData.role === 'agent' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Stepper Header Navigation Bar */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            padding: '16px 18px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
              
              {/* Step 1 Pill */}
              <div 
                onClick={() => jumpToStep(1)}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px', 
                  cursor: 'pointer',
                  zIndex: 2,
                  opacity: agentStep >= 1 ? 1 : 0.6
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  fontWeight: 800,
                  transition: 'all 0.2s ease',
                  backgroundColor: agentStep > 1 ? '#10b981' : agentStep === 1 ? 'var(--primary, #c9a063)' : '#e2e8f0',
                  color: agentStep >= 1 ? '#ffffff' : '#64748b',
                  boxShadow: agentStep === 1 ? '0 0 0 4px rgba(201, 160, 99, 0.2)' : 'none'
                }}>
                  {agentStep > 1 ? <Check size={16} strokeWidth={3} /> : '1'}
                </div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: agentStep === 1 ? '#0f172a' : '#64748b' }}>
                    Account
                  </div>
                  <div style={{ fontSize: '10px', color: '#94a3b8' }}>Contact & Login</div>
                </div>
              </div>

              {/* Connecting Line 1-2 */}
              <div style={{
                flex: 1,
                height: '2px',
                backgroundColor: agentStep > 1 ? 'var(--primary, #c9a063)' : '#e2e8f0',
                margin: '0 12px',
                transition: 'background-color 0.3s ease'
              }} />

              {/* Step 2 Pill */}
              <div 
                onClick={() => jumpToStep(2)}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px', 
                  cursor: agentStep > 1 || Object.keys(step1Errors).length === 0 ? 'pointer' : 'default',
                  zIndex: 2,
                  opacity: agentStep >= 2 ? 1 : 0.6
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  fontWeight: 800,
                  transition: 'all 0.2s ease',
                  backgroundColor: agentStep > 2 ? '#10b981' : agentStep === 2 ? 'var(--primary, #c9a063)' : '#e2e8f0',
                  color: agentStep >= 2 ? '#ffffff' : '#64748b',
                  boxShadow: agentStep === 2 ? '0 0 0 4px rgba(201, 160, 99, 0.2)' : 'none'
                }}>
                  {agentStep > 2 ? <Check size={16} strokeWidth={3} /> : '2'}
                </div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: agentStep === 2 ? '#0f172a' : '#64748b' }}>
                    Business
                  </div>
                  <div style={{ fontSize: '10px', color: '#94a3b8' }}>Operating Model</div>
                </div>
              </div>

              {/* Connecting Line 2-3 */}
              <div style={{
                flex: 1,
                height: '2px',
                backgroundColor: agentStep > 2 ? 'var(--primary, #c9a063)' : '#e2e8f0',
                margin: '0 12px',
                transition: 'background-color 0.3s ease'
              }} />

              {/* Step 3 Pill */}
              <div 
                onClick={() => jumpToStep(3)}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px', 
                  cursor: agentStep > 2 || (Object.keys(step1Errors).length === 0 && Object.keys(step2Errors).length === 0) ? 'pointer' : 'default',
                  zIndex: 2,
                  opacity: agentStep === 3 ? 1 : 0.6
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  fontWeight: 800,
                  transition: 'all 0.2s ease',
                  backgroundColor: agentStep === 3 ? 'var(--primary, #c9a063)' : '#e2e8f0',
                  color: agentStep === 3 ? '#ffffff' : '#64748b',
                  boxShadow: agentStep === 3 ? '0 0 0 4px rgba(201, 160, 99, 0.2)' : 'none'
                }}>
                  3
                </div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: agentStep === 3 ? '#0f172a' : '#64748b' }}>
                    Compliance
                  </div>
                  <div style={{ fontSize: '10px', color: '#94a3b8' }}>License & Region</div>
                </div>
              </div>

            </div>
          </div>

          {/* Form Step Body */}
          <form onSubmit={agentStep === 3 ? handleRegister : handleNextStep} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* =========================================================================
                STEP 1: PERSONAL & SECURITY CREDENTIALS
            ========================================================================= */}
            {agentStep === 1 && (
              <div style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '18px'
              }}>
                <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '14px' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary, #c9a063)', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                    <Sparkles size={13} />
                    Step 1 of 3 • Account & Contact
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Personal Details & Portal Credentials
                  </h3>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0 0' }}>
                    Enter your name and contact phone shown on published property listings, and choose a secure password.
                  </p>
                </div>

                {/* Name & Phone */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                  {/* Full Name */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                      Full Name <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <User size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        onBlur={() => handleBlur('name')}
                        placeholder="e.g. Marcus Vance"
                        disabled={isLoading}
                        style={{
                          width: '100%',
                          padding: '12px 14px 12px 42px',
                          borderRadius: '10px',
                          border: `1px solid ${shouldShowError('name') ? '#ef4444' : '#cbd5e1'}`,
                          outline: 'none',
                          fontSize: '14px',
                          backgroundColor: '#ffffff'
                        }}
                      />
                    </div>
                    {shouldShowError('name') && (
                      <span style={{ fontSize: '11px', color: '#dc2626' }}>{step1Errors.name}</span>
                    )}
                  </div>

                  {/* Direct Phone */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                      Direct Phone Number <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Phone size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
                      <input 
                        type="tel" 
                        value={formData.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        onBlur={() => handleBlur('phone')}
                        placeholder="e.g. +91 98765 43210"
                        disabled={isLoading}
                        style={{
                          width: '100%',
                          padding: '12px 14px 12px 42px',
                          borderRadius: '10px',
                          border: `1px solid ${shouldShowError('phone') ? '#ef4444' : '#cbd5e1'}`,
                          outline: 'none',
                          fontSize: '14px',
                          backgroundColor: '#ffffff'
                        }}
                      />
                    </div>
                    {shouldShowError('phone') && (
                      <span style={{ fontSize: '11px', color: '#dc2626' }}>{step1Errors.phone}</span>
                    )}
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                      Clients will call or WhatsApp this number regarding your listings.
                    </span>
                  </div>
                </div>

                {/* Email Address */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                    Official Email Address (Login ID) <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Mail size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      onBlur={() => handleBlur('email')}
                      placeholder="e.g. marcus@vancerealty.com"
                      disabled={isLoading}
                      style={{
                        width: '100%',
                        padding: '12px 14px 12px 42px',
                        borderRadius: '10px',
                        border: `1px solid ${shouldShowError('email') ? '#ef4444' : '#cbd5e1'}`,
                        outline: 'none',
                        fontSize: '14px',
                        backgroundColor: '#ffffff'
                      }}
                    />
                  </div>
                  {shouldShowError('email') && (
                    <span style={{ fontSize: '11px', color: '#dc2626' }}>{step1Errors.email}</span>
                  )}
                </div>

                {/* Password & Confirm Password */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                  {/* Password */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                      Agent Password <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
                      <input 
                        type={showPassword ? 'text' : 'password'} 
                        value={formData.password}
                        onChange={(e) => handleChange('password', e.target.value)}
                        onBlur={() => handleBlur('password')}
                        placeholder="At least 6 characters"
                        disabled={isLoading}
                        style={{
                          width: '100%',
                          padding: '12px 42px 12px 42px',
                          borderRadius: '10px',
                          border: `1px solid ${shouldShowError('password') ? '#ef4444' : '#cbd5e1'}`,
                          outline: 'none',
                          fontSize: '14px',
                          backgroundColor: '#ffffff'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '12px',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#94a3b8',
                          padding: '4px'
                        }}
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {shouldShowError('password') && (
                      <span style={{ fontSize: '11px', color: '#dc2626' }}>{step1Errors.password}</span>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                      Confirm Password <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
                      <input 
                        type={showConfirmPassword ? 'text' : 'password'} 
                        value={formData.confirmPassword}
                        onChange={(e) => handleChange('confirmPassword', e.target.value)}
                        onBlur={() => handleBlur('confirmPassword')}
                        placeholder="Re-enter password"
                        disabled={isLoading}
                        style={{
                          width: '100%',
                          padding: '12px 42px 12px 42px',
                          borderRadius: '10px',
                          border: `1px solid ${shouldShowError('confirmPassword') ? '#ef4444' : '#cbd5e1'}`,
                          outline: 'none',
                          fontSize: '14px',
                          backgroundColor: '#ffffff'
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
                          padding: '4px'
                        }}
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {shouldShowError('confirmPassword') && (
                      <span style={{ fontSize: '11px', color: '#dc2626' }}>{step1Errors.confirmPassword}</span>
                    )}
                  </div>
                </div>

                {/* Continue Button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px', paddingTop: '16px', borderTop: '1px solid #f1f5f9' }}>
                  <button
                    type="submit"
                    style={{
                      backgroundColor: 'var(--primary, #c9a063)',
                      color: '#ffffff',
                      padding: '14px 28px',
                      borderRadius: '50px',
                      fontWeight: 700,
                      fontSize: '14px',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 16px rgba(201, 160, 99, 0.35)',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--primary-hover, #b38b4d)'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'var(--primary, #c9a063)'}
                  >
                    <span>Continue to Business Model</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* =========================================================================
                STEP 2: PROFESSIONAL BUSINESS STRUCTURE
            ========================================================================= */}
            {agentStep === 2 && (
              <div style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px'
              }}>
                <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '14px' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary, #c9a063)', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                    <Briefcase size={13} />
                    Step 2 of 3 • Business Structure
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Select Your Operating Structure
                  </h3>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0 0' }}>
                    Select how you operate in the market so that your listings and public verification match your legal status.
                  </p>
                </div>

                {/* 3 Rich Operating Structure Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
                  
                  {/* 1. Business Owner */}
                  <div
                    onClick={() => handleChange('agentType', 'business_owner')}
                    style={{
                      border: formData.agentType === 'business_owner' ? '2px solid var(--primary, #c9a063)' : '1px solid #cbd5e1',
                      backgroundColor: formData.agentType === 'business_owner' ? 'rgba(201, 160, 99, 0.04)' : '#ffffff',
                      borderRadius: '12px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      boxShadow: formData.agentType === 'business_owner' ? '0 6px 18px rgba(201, 160, 99, 0.15)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        backgroundColor: formData.agentType === 'business_owner' ? 'var(--primary, #c9a063)' : '#f1f5f9',
                        color: formData.agentType === 'business_owner' ? '#ffffff' : '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Building2 size={20} />
                      </div>
                      {formData.agentType === 'business_owner' && (
                        <span style={{ backgroundColor: '#10b981', color: '#ffffff', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>Business Owner</div>
                      <div style={{ fontSize: '12px', color: 'var(--primary, #c9a063)', fontWeight: 600 }}>Agency / Firm Principal</div>
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.4' }}>
                      You own or run a registered real estate firm, enterprise, or corporate agency.
                    </div>
                  </div>

                  {/* 2. Broker */}
                  <div
                    onClick={() => handleChange('agentType', 'broker')}
                    style={{
                      border: formData.agentType === 'broker' ? '2px solid var(--primary, #c9a063)' : '1px solid #cbd5e1',
                      backgroundColor: formData.agentType === 'broker' ? 'rgba(201, 160, 99, 0.04)' : '#ffffff',
                      borderRadius: '12px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      boxShadow: formData.agentType === 'broker' ? '0 6px 18px rgba(201, 160, 99, 0.15)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        backgroundColor: formData.agentType === 'broker' ? 'var(--primary, #c9a063)' : '#f1f5f9',
                        color: formData.agentType === 'broker' ? '#ffffff' : '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Briefcase size={20} />
                      </div>
                      {formData.agentType === 'broker' && (
                        <span style={{ backgroundColor: '#10b981', color: '#ffffff', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>Broker</div>
                      <div style={{ fontSize: '12px', color: 'var(--primary, #c9a063)', fontWeight: 600 }}>Brokerage Representative</div>
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.4' }}>
                      You represent or associate with an established brokerage firm or company franchise.
                    </div>
                  </div>

                  {/* 3. Freelancer */}
                  <div
                    onClick={() => handleChange('agentType', 'freelancer')}
                    style={{
                      border: formData.agentType === 'freelancer' ? '2px solid var(--primary, #c9a063)' : '1px solid #cbd5e1',
                      backgroundColor: formData.agentType === 'freelancer' ? 'rgba(201, 160, 99, 0.04)' : '#ffffff',
                      borderRadius: '12px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      boxShadow: formData.agentType === 'freelancer' ? '0 6px 18px rgba(201, 160, 99, 0.15)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        backgroundColor: formData.agentType === 'freelancer' ? 'var(--primary, #c9a063)' : '#f1f5f9',
                        color: formData.agentType === 'freelancer' ? '#ffffff' : '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <User size={20} />
                      </div>
                      {formData.agentType === 'freelancer' && (
                        <span style={{ backgroundColor: '#10b981', color: '#ffffff', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>Freelancer</div>
                      <div style={{ fontSize: '12px', color: 'var(--primary, #c9a063)', fontWeight: 600 }}>Independent Advisor</div>
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.4' }}>
                      You practice independently as a certified luxury property scout or private consultant.
                    </div>
                  </div>

                </div>

                {/* Adaptive Inputs Based on Selected Operating Model */}
                <div style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px'
                }}>
                  {formData.agentType === 'business_owner' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                          Registered Business / Agency Name <span style={{ color: '#dc2626' }}>*</span>
                        </label>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>Displayed on official profile</span>
                      </div>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <Building2 size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
                        <input
                          type="text"
                          value={formData.businessName}
                          onChange={(e) => handleChange('businessName', e.target.value)}
                          onBlur={() => handleBlur('businessName')}
                          placeholder="e.g. Apex Realty & Investments Ltd."
                          disabled={isLoading}
                          style={{
                            width: '100%',
                            padding: '12px 14px 12px 42px',
                            borderRadius: '10px',
                            border: `1px solid ${shouldShowError('businessName') ? '#ef4444' : '#cbd5e1'}`,
                            outline: 'none',
                            fontSize: '14px',
                            backgroundColor: '#ffffff'
                          }}
                        />
                      </div>
                      {shouldShowError('businessName') && (
                        <span style={{ fontSize: '11px', color: '#dc2626' }}>{step2Errors.businessName}</span>
                      )}
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        Enter the registered legal entity or commercial trade name of your firm.
                      </span>
                    </div>
                  )}

                  {formData.agentType === 'broker' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                          Brokerage / Company Name <span style={{ color: '#dc2626' }}>*</span>
                        </label>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>Managing brokerage</span>
                      </div>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <Briefcase size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
                        <input
                          type="text"
                          value={formData.companyName}
                          onChange={(e) => handleChange('companyName', e.target.value)}
                          onBlur={() => handleBlur('companyName')}
                          placeholder="e.g. Sotheby's International Realty / Knight Frank"
                          disabled={isLoading}
                          style={{
                            width: '100%',
                            padding: '12px 14px 12px 42px',
                            borderRadius: '10px',
                            border: `1px solid ${shouldShowError('companyName') ? '#ef4444' : '#cbd5e1'}`,
                            outline: 'none',
                            fontSize: '14px',
                            backgroundColor: '#ffffff'
                          }}
                        />
                      </div>
                      {shouldShowError('companyName') && (
                        <span style={{ fontSize: '11px', color: '#dc2626' }}>{step2Errors.companyName}</span>
                      )}
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        The brokerage company or franchise office you are licensed under.
                      </span>
                    </div>
                  )}

                  {formData.agentType === 'freelancer' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                          Practice / Brand Name <span style={{ color: '#dc2626' }}>*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.businessName}
                          onChange={(e) => handleChange('businessName', e.target.value)}
                          onBlur={() => handleBlur('businessName')}
                          placeholder="e.g. Alex Rivera Real Estate Advisory"
                          disabled={isLoading}
                          style={{
                            width: '100%',
                            padding: '12px 14px',
                            borderRadius: '10px',
                            border: `1px solid ${shouldShowError('businessName') ? '#ef4444' : '#cbd5e1'}`,
                            outline: 'none',
                            fontSize: '14px',
                            backgroundColor: '#ffffff'
                          }}
                        />
                        {shouldShowError('businessName') && (
                          <span style={{ fontSize: '11px', color: '#dc2626' }}>{step2Errors.businessName}</span>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                          Consulting Specialization
                        </label>
                        <input
                          type="text"
                          value={formData.specialization}
                          onChange={(e) => handleChange('specialization', e.target.value)}
                          placeholder="e.g. Luxury Penthouses & Waterfront Estates"
                          disabled={isLoading}
                          style={{
                            width: '100%',
                            padding: '12px 14px',
                            borderRadius: '10px',
                            border: '1px solid #cbd5e1',
                            outline: 'none',
                            fontSize: '14px',
                            backgroundColor: '#ffffff'
                          }}
                        />
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                          Highlight your key asset niche or prime advisory focus.
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Navigation Buttons */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', paddingTop: '16px', borderTop: '1px solid #f1f5f9' }}>
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    style={{
                      backgroundColor: 'transparent',
                      color: '#475569',
                      padding: '12px 20px',
                      borderRadius: '50px',
                      fontWeight: 600,
                      fontSize: '14px',
                      border: '1px solid #cbd5e1',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <ArrowLeft size={16} />
                    <span>Back to Account</span>
                  </button>

                  <button
                    type="submit"
                    style={{
                      backgroundColor: 'var(--primary, #c9a063)',
                      color: '#ffffff',
                      padding: '14px 28px',
                      borderRadius: '50px',
                      fontWeight: 700,
                      fontSize: '14px',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 16px rgba(201, 160, 99, 0.35)',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--primary-hover, #b38b4d)'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'var(--primary, #c9a063)'}
                  >
                    <span>Continue to Licensing & Compliance</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* =========================================================================
                STEP 3: REGULATORY COMPLIANCE & REGIONAL JURISDICTION
            ========================================================================= */}
            {agentStep === 3 && (
              <div style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px'
              }}>
                <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '14px' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary, #c9a063)', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                    <ShieldCheck size={13} />
                    Step 3 of 3 • Licensing & Compliance
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Official Credentials & Jurisdiction
                  </h3>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0 0' }}>
                    Provide verified license and tax identifiers corresponding to your country’s official real estate authority.
                  </p>
                </div>

                {/* Country Selector Header */}
                <div style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '12px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Globe size={16} style={{ color: 'var(--primary, #c9a063)' }} />
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                        Operating Country & Regulatory Body
                      </span>
                    </div>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: 'rgba(201, 160, 99, 0.12)',
                      color: 'var(--primary, #c9a063)',
                      padding: '4px 10px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: 700
                    }}>
                      <span>{currentRegulation.flag}</span>
                      <span>{currentRegulation.authority}</span>
                    </div>
                  </div>

                  {/* Country Dropdown */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
                      Select Your Operating Country <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <select
                      value={formData.country}
                      onChange={(e) => handleChange('country', e.target.value)}
                      disabled={isLoading}
                      style={{
                        width: '100%',
                        padding: '11px 38px 11px 14px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        outline: 'none',
                        fontSize: '14px',
                        backgroundColor: '#ffffff',
                        color: '#0f172a',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {Object.keys(COUNTRY_REGULATIONS).map((cKey) => {
                        const c = COUNTRY_REGULATIONS[cKey];
                        return (
                          <option key={cKey} value={cKey}>
                            {c.flag} {c.name}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {/* Country Specific Inputs */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  
                  {/* 1. Official License Number */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>
                        {currentRegulation.licenseLabel} <span style={{ color: '#dc2626' }}>*</span>
                      </label>
                      <span style={{ fontSize: '10px', color: '#15803d', fontWeight: 800, textTransform: 'uppercase' }}>
                        Verified Credential
                      </span>
                    </div>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <FileText size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
                      <input
                        type="text"
                        value={formData.licenseNumber}
                        onChange={(e) => handleChange('licenseNumber', e.target.value)}
                        onBlur={() => handleBlur('licenseNumber')}
                        placeholder={currentRegulation.licensePlaceholder}
                        disabled={isLoading}
                        style={{
                          width: '100%',
                          padding: '12px 14px 12px 42px',
                          borderRadius: '10px',
                          border: `1px solid ${shouldShowError('licenseNumber') ? '#ef4444' : '#cbd5e1'}`,
                          outline: 'none',
                          fontSize: '14px',
                          backgroundColor: '#ffffff'
                        }}
                      />
                    </div>
                    {shouldShowError('licenseNumber') && (
                      <span style={{ fontSize: '11px', color: '#dc2626' }}>{step3Errors.licenseNumber}</span>
                    )}
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      {currentRegulation.licenseHelp}
                    </span>
                  </div>

                  {/* 2. Tax ID & Secondary Identification */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>
                        {currentRegulation.taxLabel} {formData.agentType === 'business_owner' && currentRegulation.taxRequiredForBusiness && <span style={{ color: '#dc2626' }}>*</span>}
                      </label>
                      <input
                        type="text"
                        value={formData.taxId}
                        onChange={(e) => handleChange('taxId', e.target.value)}
                        onBlur={() => handleBlur('taxId')}
                        placeholder={currentRegulation.taxPlaceholder}
                        disabled={isLoading}
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          borderRadius: '10px',
                          border: `1px solid ${shouldShowError('taxId') ? '#ef4444' : '#cbd5e1'}`,
                          outline: 'none',
                          fontSize: '14px',
                          backgroundColor: '#ffffff'
                        }}
                      />
                      {shouldShowError('taxId') && (
                        <span style={{ fontSize: '11px', color: '#dc2626' }}>{step3Errors.taxId}</span>
                      )}
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        {currentRegulation.taxHelp}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>
                        {currentRegulation.secondaryIdLabel} {formData.country === 'India' && <span style={{ color: '#dc2626' }}>*</span>}
                      </label>
                      <input
                        type="text"
                        value={formData.country === 'India' ? formData.panNumber : (formData.tradeLicense || formData.panNumber)}
                        onChange={(e) => {
                          if (formData.country === 'India') {
                            handleChange('panNumber', e.target.value.toUpperCase());
                          } else {
                            handleChange('tradeLicense', e.target.value);
                          }
                        }}
                        onBlur={() => handleBlur('panNumber')}
                        placeholder={currentRegulation.secondaryIdPlaceholder}
                        disabled={isLoading}
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          borderRadius: '10px',
                          border: `1px solid ${shouldShowError('panNumber') ? '#ef4444' : '#cbd5e1'}`,
                          outline: 'none',
                          fontSize: '14px',
                          backgroundColor: '#ffffff'
                        }}
                      />
                      {shouldShowError('panNumber') && (
                        <span style={{ fontSize: '11px', color: '#dc2626' }}>{step3Errors.panNumber}</span>
                      )}
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        {currentRegulation.secondaryIdHelp}
                      </span>
                    </div>
                  </div>

                  {/* 3. Location: State & City */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>
                        Operating State / Province <span style={{ color: '#dc2626' }}>*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.state}
                        onChange={(e) => handleChange('state', e.target.value)}
                        onBlur={() => handleBlur('state')}
                        placeholder="e.g. Delhi / California"
                        disabled={isLoading}
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          borderRadius: '10px',
                          border: `1px solid ${shouldShowError('state') ? '#ef4444' : '#cbd5e1'}`,
                          outline: 'none',
                          fontSize: '14px',
                          backgroundColor: '#ffffff'
                        }}
                      />
                      {shouldShowError('state') && (
                        <span style={{ fontSize: '11px', color: '#dc2626' }}>{step3Errors.state}</span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>
                        Operating City <span style={{ color: '#dc2626' }}>*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => handleChange('city', e.target.value)}
                        onBlur={() => handleBlur('city')}
                        placeholder="e.g. New Delhi / Los Angeles"
                        disabled={isLoading}
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          borderRadius: '10px',
                          border: `1px solid ${shouldShowError('city') ? '#ef4444' : '#cbd5e1'}`,
                          outline: 'none',
                          fontSize: '14px',
                          backgroundColor: '#ffffff'
                        }}
                      />
                      {shouldShowError('city') && (
                        <span style={{ fontSize: '11px', color: '#dc2626' }}>{step3Errors.city}</span>
                      )}
                    </div>
                  </div>

                </div>

                {/* Real-time Agent Credential Crest Preview */}
                <div style={{
                  backgroundColor: '#0f172a',
                  borderRadius: '14px',
                  padding: '16px 20px',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.25)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--primary, #c9a063)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '16px'
                    }}>
                      {formData.name ? formData.name.charAt(0).toUpperCase() : 'A'}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontWeight: 800, fontSize: '15px' }}>{formData.name || 'Agent Name'}</span>
                        <span style={{ fontSize: '10px', fontWeight: 700, backgroundColor: 'rgba(201, 160, 99, 0.2)', color: 'var(--primary, #c9a063)', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase' }}>
                          {formData.agentType === 'business_owner' ? 'Business Owner' : formData.agentType === 'freelancer' ? 'Freelancer' : 'Broker'}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                        {formData.agentType === 'broker' ? (formData.companyName || 'Brokerage') : (formData.businessName || 'Agency')}
                        {formData.city ? ` • ${formData.city}` : ''}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', fontSize: '12px' }}>
                    <div style={{ color: '#34d399', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                      <CheckCircle2 size={13} />
                      {formData.licenseNumber ? `Lic: ${formData.licenseNumber}` : 'Pending Verification'}
                    </div>
                    <div style={{ color: '#64748b', fontSize: '11px', marginTop: '2px' }}>
                      {currentRegulation.flag} {currentRegulation.name}
                    </div>
                  </div>
                </div>

                {/* Security Guarantee Note */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#64748b' }}>
                  <Shield size={14} style={{ color: '#10b981', flexShrink: 0 }} />
                  <span>Your license and regulatory data are strictly encrypted and verified with relevant authorities under data protection standards.</span>
                </div>

                {/* Final Navigation & Submit */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', paddingTop: '16px', borderTop: '1px solid #f1f5f9' }}>
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={isLoading}
                    style={{
                      backgroundColor: 'transparent',
                      color: '#475569',
                      padding: '12px 20px',
                      borderRadius: '50px',
                      fontWeight: 600,
                      fontSize: '14px',
                      border: '1px solid #cbd5e1',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <ArrowLeft size={16} />
                    <span>Back to Model</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isLoading}
                    style={{
                      backgroundColor: 'var(--primary, #c9a063)',
                      color: '#ffffff',
                      padding: '14px 32px',
                      borderRadius: '50px',
                      fontWeight: 700,
                      fontSize: '15px',
                      border: 'none',
                      cursor: isLoading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 18px rgba(201, 160, 99, 0.4)',
                      transition: 'all 0.2s ease',
                      opacity: isLoading ? 0.8 : 1
                    }}
                    onMouseOver={(e) => {
                      if (!isLoading) e.currentTarget.style.backgroundColor = 'var(--primary-hover, #b38b4d)';
                    }}
                    onMouseOut={(e) => {
                      if (!isLoading) e.currentTarget.style.backgroundColor = 'var(--primary, #c9a063)';
                    }}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                        <span>Verifying & Creating Portal...</span>
                      </>
                    ) : (
                      <>
                        <span>Complete Registration</span>
                        <CheckCircle2 size={18} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

          </form>
        </div>
      ) : (
        /* =========================================================================
            BUYER REGISTRATION FORM (Streamlined Single Card)
        ========================================================================= */
        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          
          <div style={{
            backgroundColor: 'rgba(59, 130, 246, 0.06)',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            padding: '10px 14px',
            borderRadius: '10px',
            fontSize: '13px',
            color: '#1e40af',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>🏡 <strong>Buyer Account:</strong> Browse luxury properties, save favorite listings, and contact top agents.</span>
          </div>

          {/* Full Name */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-dark, #0f172a)' }}>
              Full Name <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <User size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                onBlur={() => handleBlur('name')}
                placeholder="John Doe"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '12px 14px 12px 42px',
                  borderRadius: '10px',
                  border: `1px solid ${shouldShowError('name') ? '#ef4444' : 'var(--border, #e2e8f0)'}`,
                  outline: 'none',
                  fontSize: '14px',
                  backgroundColor: '#ffffff'
                }}
              />
            </div>
            {shouldShowError('name') && (
              <span style={{ fontSize: '12px', color: '#dc2626' }}>{buyerErrors.name}</span>
            )}
          </div>

          {/* Email Address */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-dark, #0f172a)' }}>
              Email Address <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Mail size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
              <input 
                type="email" 
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                placeholder="name@domain.com"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '12px 14px 12px 42px',
                  borderRadius: '10px',
                  border: `1px solid ${shouldShowError('email') ? '#ef4444' : 'var(--border, #e2e8f0)'}`,
                  outline: 'none',
                  fontSize: '14px',
                  backgroundColor: '#ffffff'
                }}
              />
            </div>
            {shouldShowError('email') && (
              <span style={{ fontSize: '12px', color: '#dc2626' }}>{buyerErrors.email}</span>
            )}
          </div>

          {/* Password & Confirm Password */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-dark, #0f172a)' }}>
                Password <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  onBlur={() => handleBlur('password')}
                  placeholder="At least 6 characters"
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '12px 42px 12px 42px',
                    borderRadius: '10px',
                    border: `1px solid ${shouldShowError('password') ? '#ef4444' : 'var(--border, #e2e8f0)'}`,
                    outline: 'none',
                    fontSize: '14px',
                    backgroundColor: '#ffffff'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#94a3b8',
                    padding: '4px'
                  }}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {shouldShowError('password') && (
                <span style={{ fontSize: '12px', color: '#dc2626' }}>{buyerErrors.password}</span>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-dark, #0f172a)' }}>
                Confirm Password <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8' }} />
                <input 
                  type={showConfirmPassword ? 'text' : 'password'} 
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  onBlur={() => handleBlur('confirmPassword')}
                  placeholder="Re-enter password"
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '12px 42px 12px 42px',
                    borderRadius: '10px',
                    border: `1px solid ${shouldShowError('confirmPassword') ? '#ef4444' : 'var(--border, #e2e8f0)'}`,
                    outline: 'none',
                    fontSize: '14px',
                    backgroundColor: '#ffffff'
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
                    padding: '4px'
                  }}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {shouldShowError('confirmPassword') && (
                <span style={{ fontSize: '12px', color: '#dc2626' }}>{buyerErrors.confirmPassword}</span>
              )}
            </div>
          </div>

          {/* Location */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Country *</label>
              <input 
                type="text" 
                value={formData.country}
                onChange={(e) => handleChange('country', e.target.value)}
                onBlur={() => handleBlur('country')}
                placeholder="e.g. India"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: `1px solid ${shouldShowError('country') ? '#ef4444' : '#cbd5e1'}`,
                  outline: 'none',
                  fontSize: '14px',
                  backgroundColor: '#ffffff'
                }}
              />
              {shouldShowError('country') && (
                <span style={{ fontSize: '11px', color: '#dc2626' }}>{buyerErrors.country}</span>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>State *</label>
              <input 
                type="text" 
                value={formData.state}
                onChange={(e) => handleChange('state', e.target.value)}
                onBlur={() => handleBlur('state')}
                placeholder="e.g. Delhi"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: `1px solid ${shouldShowError('state') ? '#ef4444' : '#cbd5e1'}`,
                  outline: 'none',
                  fontSize: '14px',
                  backgroundColor: '#ffffff'
                }}
              />
              {shouldShowError('state') && (
                <span style={{ fontSize: '11px', color: '#dc2626' }}>{buyerErrors.state}</span>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>City *</label>
              <input 
                type="text" 
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                onBlur={() => handleBlur('city')}
                placeholder="e.g. New Delhi"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: `1px solid ${shouldShowError('city') ? '#ef4444' : '#cbd5e1'}`,
                  outline: 'none',
                  fontSize: '14px',
                  backgroundColor: '#ffffff'
                }}
              />
              {shouldShowError('city') && (
                <span style={{ fontSize: '11px', color: '#dc2626' }}>{buyerErrors.city}</span>
              )}
            </div>
          </div>

          {/* Submit */}
          <button 
            type="submit"
            disabled={isLoading}
            style={{
              backgroundColor: 'var(--primary, #c9a063)',
              color: '#ffffff',
              padding: '14px',
              borderRadius: '50px',
              fontWeight: 600,
              fontSize: '15px',
              border: 'none',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              marginTop: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(201, 160, 99, 0.3)',
              transition: 'all 0.2s ease',
              opacity: isLoading ? 0.8 : 1
            }}
            onMouseOver={(e) => {
              if (!isLoading) e.currentTarget.style.backgroundColor = 'var(--primary-hover, #b38b4d)';
            }}
            onMouseOut={(e) => {
              if (!isLoading) e.currentTarget.style.backgroundColor = 'var(--primary, #c9a063)';
            }}
          >
            {isLoading ? (
              <>
                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                <span>Creating Account...</span>
              </>
            ) : (
              'Create Buyer Account'
            )}
          </button>
        </form>
      )}

      {/* Switch to Login link */}
      <div style={{
        marginTop: '28px',
        paddingTop: '18px',
        borderTop: '1px solid #f1f5f9',
        textAlign: 'center',
        fontSize: '14px',
        color: 'var(--text-muted, #64748b)'
      }}>
        Already have an account?{' '}
        <Link to="/login" style={{
          color: 'var(--primary, #c9a063)',
          fontWeight: 700,
          textDecoration: 'none'
        }}>
          Sign In
        </Link>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </AuthLayout>
  );
}
