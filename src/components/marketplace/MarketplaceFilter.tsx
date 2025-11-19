/**
 * Marketplace Filter Component
 * Reusable filter component for marketplace items
 */
import React from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

/**
 * Filter options interface
 */
export interface FilterOptions {
  category?: string;
  sortBy?: 'name' | 'rating' | 'downloads' | 'date';
  sortOrder?: 'asc' | 'desc';
  tags?: string[];
}

/**
 * MarketplaceFilter props interface
 */
export interface MarketplaceFilterProps {
  categories?: string[];
  availableTags?: string[];
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  className?: string;
}

/**
 * MarketplaceFilter component
 * Provides filtering options for marketplace items
 */
export function MarketplaceFilter({
  categories = [],
  availableTags = [],
  filters,
  onFilterChange,
  className = '',
}: MarketplaceFilterProps) {
  const handleCategoryChange = (category: string) => {
    onFilterChange({
      ...filters,
      category: category === 'all' ? undefined : category,
    });
  };

  const handleSortChange = (sortBy: string) => {
    onFilterChange({
      ...filters,
      sortBy: sortBy as FilterOptions['sortBy'],
    });
  };

  const handleSortOrderChange = (sortOrder: string) => {
    onFilterChange({
      ...filters,
      sortOrder: sortOrder as FilterOptions['sortOrder'],
    });
  };

  const handleAddTag = (tag: string) => {
    const currentTags = filters.tags || [];
    if (!currentTags.includes(tag)) {
      onFilterChange({
        ...filters,
        tags: [...currentTags, tag],
      });
    }
  };

  const handleRemoveTag = (tag: string) => {
    const currentTags = filters.tags || [];
    onFilterChange({
      ...filters,
      tags: currentTags.filter((t) => t !== tag),
    });
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Category Filter */}
      {categories.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="category-filter">Category</Label>
          <Select
            value={filters.category || 'all'}
            onValueChange={handleCategoryChange}
          >
            <SelectTrigger id="category-filter">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Sort Options */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="sort-by">Sort By</Label>
          <Select
            value={filters.sortBy || 'name'}
            onValueChange={handleSortChange}
          >
            <SelectTrigger id="sort-by">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="rating">Rating</SelectItem>
              <SelectItem value="downloads">Downloads</SelectItem>
              <SelectItem value="date">Date</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sort-order">Order</Label>
          <Select
            value={filters.sortOrder || 'asc'}
            onValueChange={handleSortOrderChange}
          >
            <SelectTrigger id="sort-order">
              <SelectValue placeholder="Order" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">Ascending</SelectItem>
              <SelectItem value="desc">Descending</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tag Filter */}
      {availableTags.length > 0 && (
        <div className="space-y-2">
          <Label>Tags</Label>
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => {
              const isSelected = filters.tags?.includes(tag);
              return (
                <Badge
                  key={tag}
                  variant={isSelected ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => (isSelected ? handleRemoveTag(tag) : handleAddTag(tag))}
                >
                  {tag}
                  {isSelected && <X className="ml-1 h-3 w-3" />}
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Filters */}
      {(filters.category || (filters.tags && filters.tags.length > 0)) && (
        <div className="space-y-2">
          <Label>Active Filters</Label>
          <div className="flex flex-wrap gap-2">
            {filters.category && (
              <Badge variant="secondary" className="gap-1">
                Category: {filters.category}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => handleCategoryChange('all')}
                />
              </Badge>
            )}
            {filters.tags?.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1">
                {tag}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => handleRemoveTag(tag)}
                />
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default MarketplaceFilter;
