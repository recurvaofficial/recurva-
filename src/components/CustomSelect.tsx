import React, { useState, useRef, useEffect } from 'react';

interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  id: string;
  name: string;
  options: CustomSelectOption[];
  defaultValue?: string;
  onChange?: (value: string) => void;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  id,
  name,
  options,
  defaultValue,
  onChange,
}) => {
  const [selected, setSelected] = useState<string>(defaultValue || options[0]?.value || '');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === selected) || options[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close when another dropdown opens
  useEffect(() => {
    const handleClose = (e: Event) => {
      const ce = e as CustomEvent<{ except?: string }>;
      if (ce.detail?.except !== id) {
        setIsOpen(false);
      }
    };
    window.addEventListener('recurva-close-selects', handleClose);
    return () => window.removeEventListener('recurva-close-selects', handleClose);
  }, [id]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen]);

  // Elevate parent .form-field stacking context when dropdown is open
  useEffect(() => {
    const parentField = dropdownRef.current?.closest('.form-field') as HTMLElement;
    if (parentField) {
      if (isOpen) {
        parentField.style.zIndex = '100';
      } else {
        parentField.style.zIndex = '';
      }
    }
  }, [isOpen]);

  const handleSelect = (val: string) => {
    setSelected(val);
    setIsOpen(false);
    if (onChange) onChange(val);
  };

  const toggleOpen = () => {
    if (!isOpen) {
      window.dispatchEvent(new CustomEvent('recurva-close-selects', { detail: { except: id } }));
    }
    setIsOpen(!isOpen);
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '100%', zIndex: isOpen ? 100 : 1 }}>
      {/* Hidden input for form submission */}
      <input type="hidden" id={id} name={name} value={selected} />

      {/* Main Trigger Box (Vertical centering, single thin arrow icon) */}
      <button
        type="button"
        onClick={toggleOpen}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        style={{
          width: '100%',
          height: '48px',
          padding: '0 44px 0 16px',
          backgroundColor: 'var(--color-input-bg)',
          border: '1px solid var(--color-input-border)',
          borderRadius: 'var(--radius-inputs)',
          color: 'var(--color-text-primary)',
          fontFamily: 'var(--font-body)',
          fontSize: '15px',
          cursor: 'pointer',
          outline: 'none',
          display: 'flex',
          alignItems: 'center', // Vertically center text
          justifyContent: 'flex-start',
          textAlign: 'left',
          position: 'relative',
          transition: 'border-color 0.2s ease',
        }}
        onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--color-lavender)')}
        onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--color-input-border)')}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selectedOption?.label}
        </span>

        {/* Single thin chevron arrow icon */}
        <div
          style={{
            position: 'absolute',
            right: '16px',
            top: '50%',
            transform: `translateY(-50%) rotate(${isOpen ? '180deg' : '0deg'})`,
            transition: 'transform 0.2s ease',
            pointerEvents: 'none',
            color: 'var(--color-muted)',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
      </button>

      {/* Custom Dropdown Menu: Opens directly below trigger, matching theme */}
      {isOpen && (
        <div
          role="listbox"
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-inputs)',
            zIndex: 9999,
            overflowY: 'auto',
            maxHeight: '220px',
          }}
        >
          {options.map((option) => {
            const isCurrent = option.value === selected;
            return (
              <div
                key={option.value}
                role="option"
                aria-selected={isCurrent}
                onClick={() => handleSelect(option.value)}
                style={{
                  padding: '12px 16px',
                  fontSize: '14px',
                  color: isCurrent ? 'var(--color-lavender)' : 'var(--color-text-primary)',
                  backgroundColor: isCurrent ? 'var(--color-deep-violet)' : 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid rgba(42, 29, 85, 0.2)',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isCurrent) e.currentTarget.style.backgroundColor = 'var(--color-deep-violet)';
                }}
                onMouseLeave={(e) => {
                  if (!isCurrent) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span>{option.label}</span>
                {isCurrent && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-lavender)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
