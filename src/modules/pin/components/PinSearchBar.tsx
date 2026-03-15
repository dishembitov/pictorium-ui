// src/modules/pin/components/PinSearchBar.tsx

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, SearchField } from 'gestalt';
import { useDebounce } from '@/shared/hooks/useDebounce';

interface PinSearchBarProps {
  /** Controlled value (optional) */
  value?: string;
  /** Callback when value changes (debounced) */
  onChange?: (query: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Navigate to search page on Enter */
  navigateOnSearch?: boolean;
  /** Debounce delay in ms */
  debounceMs?: number;
}

export const PinSearchBar: React.FC<PinSearchBarProps> = ({
  value: controlledValue,
  onChange,
  placeholder = 'Search pins...',
  navigateOnSearch = true,
  debounceMs = 300,
}) => {
  const navigate = useNavigate();
  
  // Determine if component is controlled
  const isControlled = controlledValue !== undefined;
  
  // Internal state for uncontrolled mode
  const [internalValue, setInternalValue] = useState('');
  
  // Current value depends on controlled/uncontrolled mode
  const currentValue = isControlled ? controlledValue : internalValue;
  
  // Debounce the current value
  const debouncedValue = useDebounce(currentValue, debounceMs);
  
  // Track if this is the first render to avoid calling onChange on mount
  const isFirstRender = useRef(true);

  // Notify parent when debounced value changes
  useEffect(() => {
    // Skip the first render to avoid unnecessary callback on mount
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    
    onChange?.(debouncedValue);
  }, [debouncedValue, onChange]);

  const handleChange = useCallback(({ value }: { value: string }) => {
    if (!isControlled) {
      setInternalValue(value);
    }
    // For controlled mode, parent handles state
  }, [isControlled]);

  const handleKeyDown = useCallback(
    ({ event }: { event: React.KeyboardEvent<HTMLInputElement> }) => {
      if (event.key === 'Enter' && currentValue.trim() && navigateOnSearch) {
        navigate(`/search?q=${encodeURIComponent(currentValue.trim())}`);
      }
    },
    [currentValue, navigate, navigateOnSearch]
  );

  return (
    <Box width="100%">
      <SearchField
        id="pin-search"
        accessibilityLabel="Search pins"
        accessibilityClearButtonLabel="Clear search"
        placeholder={placeholder}
        value={currentValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        autoComplete="off"
      />
    </Box>
  );
};

export default PinSearchBar;