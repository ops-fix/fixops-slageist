# Marketplace Components

Reusable components for displaying and managing marketplace items.

## Components

### MarketplaceCard

A card component for displaying individual marketplace items.

**Props:**
- `item: MarketplaceItem` - The marketplace item to display
- `onSelect?: (item: MarketplaceItem) => void` - Callback when card is clicked
- `onInstall?: (item: MarketplaceItem) => void` - Callback when install button is clicked
- `className?: string` - Additional CSS classes

**Example:**
```tsx
<MarketplaceCard
  item={item}
  onSelect={(item) => console.log('Selected:', item)}
  onInstall={(item) => console.log('Installing:', item)}
/>
```

### MarketplaceList

A grid list component for displaying multiple marketplace items.

**Props:**
- `items: MarketplaceItem[]` - Array of marketplace items to display
- `onSelectItem?: (item: MarketplaceItem) => void` - Callback when an item is selected
- `onInstallItem?: (item: MarketplaceItem) => void` - Callback when install button is clicked
- `loading?: boolean` - Whether the list is loading
- `emptyMessage?: string` - Message to display when no items are found
- `className?: string` - Additional CSS classes
- `columns?: 1 | 2 | 3 | 4` - Number of columns in the grid (default: 3)

**Example:**
```tsx
<MarketplaceList
  items={items}
  onSelectItem={handleSelect}
  onInstallItem={handleInstall}
  loading={isLoading}
  columns={3}
/>
```

### MarketplaceFilter

A filter component for marketplace items with category, sort, and tag filtering.

**Props:**
- `categories?: string[]` - Available categories for filtering
- `availableTags?: string[]` - Available tags for filtering
- `filters: FilterOptions` - Current filter state
- `onFilterChange: (filters: FilterOptions) => void` - Callback when filters change
- `className?: string` - Additional CSS classes

**FilterOptions Interface:**
```typescript
interface FilterOptions {
  category?: string;
  sortBy?: 'name' | 'rating' | 'downloads' | 'date';
  sortOrder?: 'asc' | 'desc';
  tags?: string[];
}
```

**Example:**
```tsx
const [filters, setFilters] = useState<FilterOptions>({});

<MarketplaceFilter
  categories={['Plugin', 'Theme', 'Template']}
  availableTags={['react', 'typescript', 'ai']}
  filters={filters}
  onFilterChange={setFilters}
/>
```

### MarketplaceSearch

A search component with debouncing for marketplace items.

**Props:**
- `value?: string` - Current search value
- `onSearch: (query: string) => void` - Callback when search is performed
- `placeholder?: string` - Placeholder text (default: 'Search marketplace...')
- `className?: string` - Additional CSS classes
- `debounceMs?: number` - Debounce delay in milliseconds (default: 300)

**Example:**
```tsx
<MarketplaceSearch
  value={searchQuery}
  onSearch={(query) => setSearchQuery(query)}
  placeholder="Search for plugins..."
  debounceMs={500}
/>
```

## Complete Example

```tsx
import { useState } from 'react';
import {
  MarketplaceList,
  MarketplaceFilter,
  MarketplaceSearch,
  type FilterOptions
} from '@/components/marketplace';
import type { MarketplaceItem } from '@/domain/entities';

function MarketplacePage() {
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [searchQuery, setSearchQuery] = useState('');

  const handleInstall = (item: MarketplaceItem) => {
    console.log('Installing:', item);
    // Implement installation logic
  };

  return (
    <div className="container py-6">
      <div className="mb-6 flex flex-col gap-4 md:flex-row">
        <div className="flex-1">
          <MarketplaceSearch
            value={searchQuery}
            onSearch={setSearchQuery}
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <aside className="md:col-span-1">
          <MarketplaceFilter
            categories={['Plugin', 'Theme', 'Template']}
            availableTags={['react', 'typescript', 'ai']}
            filters={filters}
            onFilterChange={setFilters}
          />
        </aside>

        <main className="md:col-span-3">
          <MarketplaceList
            items={items}
            onInstallItem={handleInstall}
            loading={loading}
            columns={3}
          />
        </main>
      </div>
    </div>
  );
}
```

## Styling

All components use Tailwind CSS and shadcn/ui components for consistent styling. They support dark mode out of the box through the theme system.

## Accessibility

- All interactive elements are keyboard accessible
- Proper ARIA labels are included
- Screen reader friendly text is provided where needed
