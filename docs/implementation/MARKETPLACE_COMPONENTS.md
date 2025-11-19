# Marketplace Components Documentation

## Overview

This document describes the reusable marketplace components developed for the AI Architect Platform. These components provide a complete marketplace experience with search, filtering, and item display capabilities.

## Components

### 1. MarketplaceCard

A reusable card component for displaying individual marketplace items with rich metadata.

**Features:**
- Item name, description, and category display
- Author attribution and version badges
- Rating with star icons
- Download count display
- Tag cloud for categorization
- Install button with click handling
- Hover effects and responsive design

**Use Cases:**
- Product listings
- Plugin showcases
- Theme galleries
- Template browsers

### 2. MarketplaceList

A grid-based list component for displaying multiple marketplace items with loading states.

**Features:**
- Responsive grid layout (1-4 columns)
- Loading skeleton states
- Empty state handling
- Customizable column counts
- Automatic item wrapping

**Use Cases:**
- Search results display
- Category browsing
- Featured items showcase
- "New arrivals" sections

### 3. MarketplaceFilter

A comprehensive filter component with category, sorting, and tag filtering capabilities.

**Features:**
- Category dropdown selection
- Sort by multiple fields (name, rating, downloads, date)
- Sort order toggle (ascending/descending)
- Tag selection with visual feedback
- Active filter badges with removal
- Responsive layout

**Use Cases:**
- Advanced search refinement
- Category browsing
- Tag-based discovery
- Result sorting

### 4. MarketplaceSearch

A debounced search component with real-time filtering.

**Features:**
- Debounced input (300ms default)
- Search icon indicator
- Clear button
- Form submission support
- Configurable placeholder
- Keyboard accessible

**Use Cases:**
- Quick item search
- Autocomplete filtering
- Real-time result updates
- Mobile-friendly search

## Architecture

### Component Hierarchy

```
MarketplacePage
├── MarketplaceSearch
├── MarketplaceFilter
│   ├── Category Select
│   ├── Sort Options
│   └── Tag Badges
└── MarketplaceList
    └── MarketplaceCard (multiple)
        ├── Card Header
        ├── Card Content
        └── Card Footer
```

### Data Flow

1. **Search Input** → Updates search query → Filters items
2. **Filter Change** → Updates filter state → Filters items
3. **Item Selection** → Triggers callback → Parent handles navigation
4. **Install Action** → Triggers callback → Parent handles installation

### Type System

```typescript
// Core entity
interface MarketplaceItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price?: number;
  tags?: string[];
  author?: string;
  rating?: number;
  downloads?: number;
  version?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Filter options
interface FilterOptions {
  category?: string;
  sortBy?: 'name' | 'rating' | 'downloads' | 'date';
  sortOrder?: 'asc' | 'desc';
  tags?: string[];
}
```

## Integration Guide

### Basic Setup

```tsx
import { MarketplacePage } from '@/pages/MarketplacePage';

function App() {
  return <MarketplacePage />;
}
```

### Custom Implementation

```tsx
import { useState } from 'react';
import {
  MarketplaceList,
  MarketplaceFilter,
  MarketplaceSearch,
} from '@/components/marketplace';

function CustomMarketplace() {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({});
  const [searchQuery, setSearchQuery] = useState('');

  // Implement your custom filtering logic
  const filteredItems = applyFilters(items, filters, searchQuery);

  return (
    <div>
      <MarketplaceSearch onSearch={setSearchQuery} />
      <div className="flex gap-4">
        <MarketplaceFilter
          filters={filters}
          onFilterChange={setFilters}
        />
        <MarketplaceList
          items={filteredItems}
          onInstallItem={handleInstall}
        />
      </div>
    </div>
  );
}
```

## Styling

All components use **shadcn/ui** and **Tailwind CSS** for consistent styling:

- Responsive design with mobile-first approach
- Dark mode support through theme system
- Accessible color contrasts
- Consistent spacing and typography
- Smooth transitions and hover effects

## Accessibility

- **Keyboard Navigation**: All interactive elements are keyboard accessible
- **Screen Readers**: ARIA labels and semantic HTML
- **Focus Management**: Visible focus indicators
- **Color Contrast**: WCAG AA compliant
- **Responsive**: Works on all device sizes

## Performance Considerations

1. **Debounced Search**: Reduces unnecessary re-renders
2. **Memoized Filtering**: Uses React hooks efficiently
3. **Lazy Loading**: Can be extended with pagination
4. **Virtual Scrolling**: Recommended for large item lists
5. **Image Optimization**: Consider adding lazy-loaded images

## Testing

The components include:
- Unit tests for individual components
- Integration tests for the complete flow
- Accessibility tests with jest-axe
- Visual regression tests

Run tests with:
```bash
npm run test
```

## Future Enhancements

Planned improvements:
- [ ] Pagination support
- [ ] Infinite scroll
- [ ] Advanced search with operators
- [ ] Saved filter presets
- [ ] Item comparison feature
- [ ] Price range filtering
- [ ] Rating distribution charts
- [ ] Related items suggestions

## API Integration

To connect with a backend API:

```typescript
// services/marketplace.ts
import { canonicalService } from '@/services/api/modules/canonical';

export async function fetchMarketplaceItems() {
  const response = await api.get('/marketplace/items');
  return response.data;
}

export async function installItem(itemId: string) {
  const response = await api.post(`/marketplace/install/${itemId}`);
  return response.data;
}
```

## Examples

See the complete working example in:
- `src/pages/MarketplacePage.tsx` - Full marketplace implementation
- `src/components/marketplace/README.md` - Component documentation

## Support

For issues or questions:
- GitHub Issues: [Report a bug](https://github.com/root-gov-dev/regulatory-agency-proxy/issues)
- Documentation: See individual component READMEs
- Team Contact: architecture-team@example.com

## License

These components are part of the AI Architect Platform and are licensed under Apache 2.0.
