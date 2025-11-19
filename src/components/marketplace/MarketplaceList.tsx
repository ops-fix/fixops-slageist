/**
 * Marketplace List Component
 * Reusable list component for displaying multiple marketplace items
 */
import React from 'react';
import { MarketplaceCard } from './MarketplaceCard';
import type { MarketplaceItem } from '@/domain/entities';

/**
 * MarketplaceList props interface
 */
export interface MarketplaceListProps {
  items: MarketplaceItem[];
  onSelectItem?: (item: MarketplaceItem) => void;
  onInstallItem?: (item: MarketplaceItem) => void;
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
  columns?: 1 | 2 | 3 | 4;
}

/**
 * MarketplaceList component
 * Displays a grid of marketplace items
 */
export function MarketplaceList({
  items,
  onSelectItem,
  onInstallItem,
  loading = false,
  emptyMessage = 'No items found',
  className = '',
  columns = 3,
}: MarketplaceListProps) {
  const gridColsClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  }[columns];

  if (loading) {
    return (
      <div className={`grid gap-4 ${gridColsClass} ${className}`}>
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-64 animate-pulse rounded-lg bg-muted"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-center">
        <div className="max-w-md">
          <p className="text-lg font-medium text-muted-foreground">
            {emptyMessage}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`grid gap-4 ${gridColsClass} ${className}`}>
      {items.map((item) => (
        <MarketplaceCard
          key={item.id}
          item={item}
          onSelect={onSelectItem}
          onInstall={onInstallItem}
        />
      ))}
    </div>
  );
}

export default MarketplaceList;
