/**
 * Marketplace Search Component
 * Reusable search component for marketplace items
 */
import React, { useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X } from 'lucide-react';

/**
 * MarketplaceSearch props interface
 */
export interface MarketplaceSearchProps {
  value?: string;
  onSearch: (query: string) => void;
  placeholder?: string;
  className?: string;
  debounceMs?: number;
}

/**
 * MarketplaceSearch component
 * Provides search functionality for marketplace items
 */
export function MarketplaceSearch({
  value = '',
  onSearch,
  placeholder = 'Search marketplace...',
  className = '',
  debounceMs = 300,
}: MarketplaceSearchProps) {
  const [searchValue, setSearchValue] = useState(value);
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(null);

  const handleSearchChange = useCallback(
    (newValue: string) => {
      setSearchValue(newValue);

      // Clear existing timeout
      if (debounceTimeout) {
        clearTimeout(debounceTimeout);
      }

      // Set new timeout for debounced search
      const timeout = setTimeout(() => {
        onSearch(newValue);
      }, debounceMs);

      setDebounceTimeout(timeout);
    },
    [debounceMs, onSearch]
  );

  const handleClear = () => {
    setSearchValue('');
    onSearch('');
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    onSearch(searchValue);
  };

  return (
    <form onSubmit={handleSubmit} className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          value={searchValue}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder={placeholder}
          className="pl-10 pr-10"
        />
        {searchValue && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 p-0"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Clear search</span>
          </Button>
        )}
      </div>
    </form>
  );
}

export default MarketplaceSearch;
