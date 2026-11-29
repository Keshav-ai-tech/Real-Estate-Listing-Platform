import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { useCurrency, SUPPORTED_CURRENCIES } from '../../context/CurrencyContext';

export default function CurrencySwitcher({ variant = 'navbar' }) {
  const { currency, setCurrency, currencyInfo } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code) => {
    setCurrency(code);
    setIsOpen(false);
  };

  const isCompact = variant === 'compact';

  return (
    <div style={{ position: 'relative', display: 'inline-block' }} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Select Currency"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: isCompact ? '4px' : '6px',
          padding: isCompact ? '4px 8px' : '6px 12px',
          borderRadius: '20px',
          backgroundColor: isCompact ? '#f1f5f9' : 'var(--bg-offset, #f8fafc)',
          border: '1px solid var(--border, #e2e8f0)',
          fontSize: isCompact ? '12px' : '13px',
          fontWeight: 600,
          color: 'var(--text-dark, #0f172a)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          outline: 'none'
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.borderColor = 'var(--primary, #c9a063)';
          e.currentTarget.style.backgroundColor = '#ffffff';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.borderColor = 'var(--border, #e2e8f0)';
          e.currentTarget.style.backgroundColor = isCompact ? '#f1f5f9' : 'var(--bg-offset, #f8fafc)';
        }}
      >
        <span style={{ fontSize: isCompact ? '13px' : '14px', lineHeight: 1, display: 'inline-flex', alignItems: 'center' }}>{currencyInfo.flag}</span>
        <span style={{ fontWeight: 700, color: 'var(--primary, #c9a063)', lineHeight: 1, display: 'inline-flex', alignItems: 'center' }}>{currencyInfo.symbol}</span>
        <span style={{ lineHeight: 1, display: 'inline-flex', alignItems: 'center' }}>{currencyInfo.code}</span>
        <ChevronDown
          size={13}
          style={{
            color: 'var(--text-muted, #64748b)',
            transform: isOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s ease',
            flexShrink: 0,
            marginLeft: '2px',
            display: 'inline-block'
          }}
        />
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            width: '210px',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid var(--border, #e2e8f0)',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
            padding: '6px',
            zIndex: 1500,
            animation: 'fadeIn 0.15s ease'
          }}
        >
          <div style={{ padding: '6px 10px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted, #64748b)', letterSpacing: '0.5px' }}>
            Select Currency
          </div>
          {Object.values(SUPPORTED_CURRENCIES).map((cur) => {
            const isSelected = cur.code === currency;
            return (
              <button
                key={cur.code}
                type="button"
                onClick={() => handleSelect(cur.code)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: isSelected ? 'var(--primary-light, rgba(201, 160, 99, 0.12))' : 'transparent',
                  color: isSelected ? 'var(--primary, #c9a063)' : 'var(--text-dark, #0f172a)',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: isSelected ? 700 : 500,
                  transition: 'background-color 0.15s ease',
                  textAlign: 'left'
                }}
                onMouseOver={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = '#f8fafc';
                }}
                onMouseOut={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>{cur.flag}</span>
                  <span style={{ fontWeight: 700 }}>{cur.symbol}</span>
                  <span>{cur.code}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted, #64748b)', fontWeight: 400 }}>
                    ({cur.name.split(' ')[0]})
                  </span>
                </div>
                {isSelected && <Check size={14} style={{ color: 'var(--primary, #c9a063)' }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

