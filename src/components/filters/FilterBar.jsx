import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  Map as MapIcon,
  ChevronDown,
  Plus,
  Minus,
  X,
  Coins
} from 'lucide-react';
import useDebounce from '../../hooks/useDebounce';
import { useCurrency, SUPPORTED_CURRENCIES } from '../../context/CurrencyContext';

export default function FilterBar({
  filters,
  onChangeFilter,
  onOpenMoreFilters,
  viewMode,
  onChangeViewMode
}) {
  // Local state for search input to ensure zero lag while typing
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const debouncedSearch = useDebounce(searchInput, 300);

  // Sync debounced search to parent filter
  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      onChangeFilter('search', debouncedSearch);
    }
  }, [debouncedSearch]);

  // Sync external search changes to local search input
  useEffect(() => {
    if (filters.search !== searchInput) {
      setSearchInput(filters.search || '');
    }
  }, [filters.search]);

  const { currency, setCurrency, currencyInfo, formatPriceCompact } = useCurrency();
  const [isPriceOpen, setIsPriceOpen] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const pricePopoverRef = useRef(null);

  // Close price popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pricePopoverRef.current && !pricePopoverRef.current.contains(e.target)) {
        setIsPriceOpen(false);
        setShowCurrencyDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Is this search for rent?
  const isRent = filters.type === 'rent';

  // Dynamic maximum and step according to listing type and active currency
  // Base USD maximum: Rent up to $50,000/mo, Sale up to $25,000,000
  const baseMaxUSD = isRent ? 50000 : 25000000;
  const currentMax = Math.round(baseMaxUSD * currencyInfo.rate);

  // Responsive step size according to listing type and currency
  const step = useMemo(() => {
    if (isRent) {
      if (currencyInfo.code === 'INR') return 25000;
      if (currencyInfo.code === 'AED') return 2000;
      return 500;
    } else {
      if (currencyInfo.code === 'INR') return 2500000; // 25 Lakh
      if (currencyInfo.code === 'AED') return 500000;
      return 100000; // $100k
    }
  }, [isRent, currencyInfo.code]);

  // Numeric values in active currency
  const minPriceInCurrent = filters.minPrice !== '' ? Math.round(Number(filters.minPrice) * currencyInfo.rate) : 0;
  const maxPriceInCurrent = filters.maxPrice !== '' ? Math.round(Number(filters.maxPrice) * currencyInfo.rate) : currentMax;

  // Local state for direct manual input boxes
  const [inputMin, setInputMin] = useState(filters.minPrice !== '' ? String(minPriceInCurrent) : '');
  const [inputMax, setInputMax] = useState(filters.maxPrice !== '' ? String(maxPriceInCurrent) : '');

  // Keep manual text inputs in sync with filter or currency changes
  useEffect(() => {
    setInputMin(filters.minPrice !== '' ? String(Math.round(Number(filters.minPrice) * currencyInfo.rate)) : '');
  }, [filters.minPrice, currencyInfo.rate]);

  useEffect(() => {
    setInputMax(filters.maxPrice !== '' ? String(Math.round(Number(filters.maxPrice) * currencyInfo.rate)) : '');
  }, [filters.maxPrice, currencyInfo.rate]);

  // Format button label in active currency
  const buttonLabel = useMemo(() => {
    if (!filters.minPrice && !filters.maxPrice) {
      return 'Price Range';
    }
    const minText = filters.minPrice ? formatPriceCompact(filters.minPrice) : '0';
    const maxText = filters.maxPrice ? formatPriceCompact(filters.maxPrice) : 'Max';
    const suffix = isRent ? '/mo' : '';
    return `${minText} - ${maxText}${suffix}`;
  }, [filters.minPrice, filters.maxPrice, formatPriceCompact, isRent]);

  // Quick preset price brackets matching listing items and currency
  const presets = useMemo(() => {
    if (isRent) {
      return [
        { label: `< ${formatPriceCompact(10000)}`, min: '', max: 10000 },
        { label: `${formatPriceCompact(10000)} - ${formatPriceCompact(20000)}`, min: 10000, max: 20000 },
        { label: `${formatPriceCompact(20000)} - ${formatPriceCompact(35000)}`, min: 20000, max: 35000 },
        { label: `${formatPriceCompact(35000)}+`, min: 35000, max: '' }
      ];
    } else {
      return [
        { label: `< ${formatPriceCompact(5000000)}`, min: '', max: 5000000 },
        { label: `${formatPriceCompact(5000000)} - ${formatPriceCompact(10000000)}`, min: 5000000, max: 10000000 },
        { label: `${formatPriceCompact(10000000)} - ${formatPriceCompact(15000000)}`, min: 10000000, max: 15000000 },
        { label: `${formatPriceCompact(15000000)}+`, min: 15000000, max: '' }
      ];
    }
  }, [isRent, formatPriceCompact]);

  // Apply a preset bracket
  const applyPreset = (preset) => {
    onChangeFilter('minPrice', preset.min !== '' ? String(preset.min) : '');
    onChangeFilter('maxPrice', preset.max !== '' ? String(preset.max) : '');
  };

  // Commit manual min input
  const handleInputMinCommit = () => {
    if (!inputMin || inputMin.trim() === '' || Number(inputMin) <= 0) {
      onChangeFilter('minPrice', '');
    } else {
      const usdVal = Math.round(Number(inputMin) / currencyInfo.rate);
      onChangeFilter('minPrice', String(usdVal));
    }
  };

  // Commit manual max input
  const handleInputMaxCommit = () => {
    if (!inputMax || inputMax.trim() === '' || Number(inputMax) >= currentMax) {
      onChangeFilter('maxPrice', '');
    } else {
      const usdVal = Math.round(Number(inputMax) / currencyInfo.rate);
      onChangeFilter('maxPrice', String(usdVal));
    }
  };

  // Handle slider min change
  const handleSliderMinChange = (e) => {
    const val = Number(e.target.value);
    if (val <= 0) {
      onChangeFilter('minPrice', '');
    } else {
      const usdVal = Math.round(val / currencyInfo.rate);
      onChangeFilter('minPrice', String(usdVal));
    }
  };

  // Handle slider max change
  const handleSliderMaxChange = (e) => {
    const val = Number(e.target.value);
    if (val >= currentMax) {
      onChangeFilter('maxPrice', '');
    } else {
      const usdVal = Math.round(val / currencyInfo.rate);
      onChangeFilter('maxPrice', String(usdVal));
    }
  };

  // Active amenity count
  const activeAmenitiesCount = (filters.amenities || []).length;
  const activeMoreFiltersCount =
    activeAmenitiesCount + (filters.bathrooms ? 1 : 0) + (filters.type && filters.type !== 'all' ? 1 : 0);

  // Handle Bedrooms stepper
  const handleBedroomStep = (delta) => {
    const current = filters.bedrooms ? parseInt(filters.bedrooms, 10) : 0;
    const nextVal = Math.max(0, current + delta);
    onChangeFilter('bedrooms', nextVal === 0 ? '' : String(nextVal));
  };

  const currentBedrooms = filters.bedrooms ? parseInt(filters.bedrooms, 10) : 0;

  return (
    <div
      style={{
        position: 'sticky',
        top: '80px',
        zIndex: 900,
        backgroundColor: '#ffffff',
        borderBottom: '1px solid var(--border)',
        boxShadow: '0 4px 12px rgba(18, 24, 36, 0.03)',
        padding: '14px 0'
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        
        {/* 1. Search Input (Debounced 300ms) */}
        <div style={{ flex: '1 1 240px', minWidth: '200px', position: 'relative' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none'
            }}
          />
          <input
            type="text"
            placeholder="Search by city, title, or location..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 36px 10px 42px',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--bg-offset)',
              fontSize: '14px',
              color: 'var(--text-dark)',
              outline: 'none',
              transition: 'all 0.2s ease'
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--primary)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
          />
          {searchInput && (
            <button
              onClick={() => {
                setSearchInput('');
                onChangeFilter('search', '');
              }}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* 2. Property Type Select */}
        <div style={{ flex: '0 0 auto', position: 'relative' }}>
          <select
            value={filters.propertyType || 'all'}
            onChange={(e) => onChangeFilter('propertyType', e.target.value)}
            aria-label="Filter by property type"
            style={{
              padding: '10px 36px 10px 14px',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              backgroundColor: '#ffffff',
              fontSize: '14px',
              fontWeight: 500,
              color: 'var(--text-dark)',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="all">All Property Types</option>
            <option value="villa">Villa</option>
            <option value="apartment">Apartment</option>
            <option value="house">House</option>
            <option value="commercial">Commercial</option>
            <option value="plot">Plot / Land</option>
          </select>
        </div>

        {/* 3. Price Range Dual Slider Dropdown with Multi-Currency */}
        <div style={{ position: 'relative', flex: '0 0 auto' }} ref={pricePopoverRef}>
          <button
            type="button"
            onClick={() => setIsPriceOpen(!isPriceOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 14px',
              borderRadius: '10px',
              border: filters.minPrice || filters.maxPrice ? '1px solid var(--primary)' : '1px solid var(--border)',
              backgroundColor: filters.minPrice || filters.maxPrice ? 'var(--primary-light)' : '#ffffff',
              fontSize: '14px',
              fontWeight: 500,
              color: filters.minPrice || filters.maxPrice ? 'var(--primary)' : 'var(--text-dark)',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <span>{buttonLabel}</span>
            <ChevronDown
              size={16}
              style={{
                color: 'var(--text-muted)',
                transform: isPriceOpen ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.2s ease',
                flexShrink: 0,
                display: 'inline-block',
                verticalAlign: 'middle'
              }}
            />
          </button>

          {isPriceOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                left: 0,
                width: '360px',
                maxWidth: '92vw',
                backgroundColor: '#ffffff',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                boxShadow: 'var(--shadow-lg, 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04))',
                padding: '20px',
                zIndex: 1000,
                animation: 'fadeIn 0.2s ease'
              }}
            >
              {/* Header: Title, Currency Switcher Badge, and Reset */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-dark)' }}>Price Range</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>
                    ({isRent ? 'Rental/mo' : 'Purchase'})
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {/* Currency Picker pill */}
                  <div style={{ position: 'relative' }}>
                    <button
                      type="button"
                      onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 8px',
                        borderRadius: '12px',
                        backgroundColor: 'var(--bg-offset, #f8fafc)',
                        border: '1px solid var(--border)',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: 'var(--primary)',
                        cursor: 'pointer'
                      }}
                    >
                      <span>{currencyInfo.flag}</span>
                      <span>{currencyInfo.code}</span>
                      <ChevronDown
                        size={12}
                        style={{
                          flexShrink: 0,
                          transform: showCurrencyDropdown ? 'rotate(180deg)' : 'none',
                          transition: 'transform 0.2s ease',
                          display: 'inline-block'
                        }}
                      />
                    </button>

                    {showCurrencyDropdown && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 'calc(100% + 4px)',
                          right: 0,
                          width: '180px',
                          backgroundColor: '#ffffff',
                          border: '1px solid var(--border)',
                          borderRadius: '10px',
                          boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
                          padding: '4px',
                          zIndex: 1100
                        }}
                      >
                        {Object.values(SUPPORTED_CURRENCIES).map((cur) => (
                          <button
                            key={cur.code}
                            type="button"
                            onClick={() => {
                              setCurrency(cur.code);
                              setShowCurrencyDropdown(false);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              width: '100%',
                              padding: '6px 8px',
                              borderRadius: '6px',
                              border: 'none',
                              backgroundColor: cur.code === currency ? 'var(--primary-light)' : 'transparent',
                              color: cur.code === currency ? 'var(--primary)' : 'var(--text-dark)',
                              cursor: 'pointer',
                              fontSize: '12px',
                              fontWeight: 600,
                              textAlign: 'left'
                            }}
                          >
                            <span>{cur.flag}</span>
                            <span style={{ fontWeight: 700 }}>{cur.symbol}</span>
                            <span>{cur.code}</span>
                            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>- {cur.name.split(' ')[0]}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onChangeFilter('minPrice', '');
                      onChangeFilter('maxPrice', '');
                    }}
                    style={{ fontSize: '12px', color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* Quick Presets matching listing items in active currency */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Quick Brackets
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  {presets.map((preset, idx) => {
                    const isMinMatch = String(preset.min || '') === String(filters.minPrice || '');
                    const isMaxMatch = String(preset.max || '') === String(filters.maxPrice || '');
                    const isPresetActive = isMinMatch && isMaxMatch;

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '8px',
                          border: isPresetActive ? '1px solid var(--primary)' : '1px solid var(--border)',
                          backgroundColor: isPresetActive ? 'var(--primary-light)' : 'var(--bg-offset, #f8fafc)',
                          color: isPresetActive ? 'var(--primary)' : 'var(--text-dark)',
                          fontSize: '12px',
                          fontWeight: isPresetActive ? 700 : 500,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Direct Numerical Input Boxes */}
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                    Min ({currencyInfo.symbol})
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <span style={{ position: 'absolute', left: '10px', fontSize: '13px', fontWeight: 700, color: 'var(--primary)' }}>
                      {currencyInfo.symbol}
                    </span>
                    <input
                      type="number"
                      placeholder="0"
                      value={inputMin}
                      onChange={(e) => setInputMin(e.target.value)}
                      onBlur={handleInputMinCommit}
                      onKeyDown={(e) => e.key === 'Enter' && handleInputMinCommit()}
                      style={{
                        width: '100%',
                        padding: '8px 10px 8px 24px',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        fontSize: '13px',
                        fontWeight: 600,
                        outline: 'none',
                        color: 'var(--text-dark)'
                      }}
                    />
                  </div>
                </div>

                <span style={{ color: 'var(--text-muted)', marginTop: '16px', fontWeight: 700 }}>-</span>

                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                    Max ({currencyInfo.symbol})
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <span style={{ position: 'absolute', left: '10px', fontSize: '13px', fontWeight: 700, color: 'var(--primary)' }}>
                      {currencyInfo.symbol}
                    </span>
                    <input
                      type="number"
                      placeholder="Any"
                      value={inputMax}
                      onChange={(e) => setInputMax(e.target.value)}
                      onBlur={handleInputMaxCommit}
                      onKeyDown={(e) => e.key === 'Enter' && handleInputMaxCommit()}
                      style={{
                        width: '100%',
                        padding: '8px 10px 8px 24px',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        fontSize: '13px',
                        fontWeight: 600,
                        outline: 'none',
                        color: 'var(--text-dark)'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Dual Range Sliders */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '16px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <span>Min Threshold</span>
                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {filters.minPrice ? formatPriceCompact(filters.minPrice) : '0'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max={currentMax}
                    step={step}
                    value={minPriceInCurrent}
                    onChange={handleSliderMinChange}
                    style={{ width: '100%', accentColor: 'var(--primary)' }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <span>Max Threshold</span>
                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {filters.maxPrice ? formatPriceCompact(filters.maxPrice) : 'No Limit'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={step}
                    max={currentMax}
                    step={step}
                    value={maxPriceInCurrent}
                    onChange={handleSliderMaxChange}
                    style={{ width: '100%', accentColor: 'var(--primary)' }}
                  />
                </div>
              </div>

              {/* Close / Apply button */}
              <button
                type="button"
                onClick={() => {
                  handleInputMinCommit();
                  handleInputMaxCommit();
                  setIsPriceOpen(false);
                }}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--primary)',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(201, 160, 99, 0.25)',
                  transition: 'background-color 0.2s ease'
                }}
                onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--primary-hover, #b38b4d)')}
                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'var(--primary)')}
              >
                Apply Range
              </button>
            </div>
          )}
        </div>

        {/* 4. Bedrooms Stepper */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '4px 6px',
            borderRadius: '10px',
            border: filters.bedrooms ? '1px solid var(--primary)' : '1px solid var(--border)',
            backgroundColor: filters.bedrooms ? 'var(--primary-light)' : '#ffffff'
          }}
        >
          <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-dark)', paddingLeft: '8px' }}>
            Beds: {currentBedrooms === 0 ? 'Any' : `${currentBedrooms}+`}
          </span>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button
              type="button"
              onClick={() => handleBedroomStep(-1)}
              disabled={currentBedrooms === 0}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                backgroundColor: currentBedrooms === 0 ? '#f1f5f9' : '#ffffff',
                color: currentBedrooms === 0 ? 'var(--text-muted)' : 'var(--text-dark)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: currentBedrooms === 0 ? 'not-allowed' : 'pointer'
              }}
            >
              <Minus size={14} />
            </button>
            <button
              type="button"
              onClick={() => handleBedroomStep(1)}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                backgroundColor: '#ffffff',
                color: 'var(--text-dark)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        {/* 5. "More Filters" Button */}
        <button
          type="button"
          onClick={onOpenMoreFilters}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 16px',
            borderRadius: '10px',
            border: activeMoreFiltersCount > 0 ? '1px solid var(--primary)' : '1px solid var(--border)',
            backgroundColor: activeMoreFiltersCount > 0 ? 'var(--primary-light)' : '#ffffff',
            color: activeMoreFiltersCount > 0 ? 'var(--primary)' : 'var(--text-dark)',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          <SlidersHorizontal size={16} />
          <span>More Filters</span>
          {activeMoreFiltersCount > 0 && (
            <span
              style={{
                backgroundColor: 'var(--primary)',
                color: '#ffffff',
                borderRadius: '12px',
                padding: '2px 8px',
                fontSize: '11px',
                fontWeight: 700
              }}
            >
              {activeMoreFiltersCount}
            </span>
          )}
        </button>

        {/* 6. Grid / Map View Toggle Switch (Far Right) */}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px', backgroundColor: 'var(--bg-offset)', padding: '4px', borderRadius: '10px', border: '1px solid var(--border)' }}>
          <button
            type="button"
            onClick={() => onChangeViewMode('grid')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: viewMode === 'grid' ? '#ffffff' : 'transparent',
              color: viewMode === 'grid' ? 'var(--primary)' : 'var(--text-muted)',
              boxShadow: viewMode === 'grid' ? 'var(--shadow-sm)' : 'none',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <LayoutGrid size={16} />
            <span>Grid</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('map')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: viewMode === 'map' ? '#ffffff' : 'transparent',
              color: viewMode === 'map' ? 'var(--primary)' : 'var(--text-muted)',
              boxShadow: viewMode === 'map' ? 'var(--shadow-sm)' : 'none',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <MapIcon size={16} />
            <span>Map</span>
          </button>
        </div>

      </div>
    </div>
  );
}
