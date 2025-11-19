/**
 * Marketplace Page
 * Demo page showcasing marketplace components
 */
import { useState } from 'react';
import {
  MarketplaceList,
  MarketplaceFilter,
  MarketplaceSearch,
  type FilterOptions,
} from '@/components/marketplace';
import type { MarketplaceItem } from '@/domain/entities';

// Sample marketplace items
const sampleItems: MarketplaceItem[] = [
  {
    id: '1',
    name: 'AI Governance Plugin',
    description: 'Advanced AI-powered governance automation plugin with intelligent policy generation and compliance monitoring.',
    category: 'Plugin',
    price: 99,
    tags: ['ai', 'governance', 'automation'],
    author: 'AI Architect Team',
    rating: 4.8,
    downloads: 1523,
    version: '2.1.0',
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    name: 'Security Scanner Theme',
    description: 'Modern security-focused dashboard theme with real-time threat visualization and compliance dashboards.',
    category: 'Theme',
    price: 49,
    tags: ['security', 'monitoring', 'dashboard'],
    author: 'Security Team',
    rating: 4.6,
    downloads: 892,
    version: '1.5.2',
    createdAt: '2024-02-20',
  },
  {
    id: '3',
    name: 'Kubernetes Integration',
    description: 'Seamless Kubernetes cluster management and GitOps workflow automation for cloud-native applications.',
    category: 'Integration',
    tags: ['kubernetes', 'devops', 'cloud'],
    author: 'DevOps Team',
    rating: 4.9,
    downloads: 2341,
    version: '3.0.1',
    createdAt: '2024-03-10',
  },
  {
    id: '4',
    name: 'Compliance Report Template',
    description: 'Professional compliance report template with automated data collection and custom branding support.',
    category: 'Template',
    price: 29,
    tags: ['compliance', 'reporting', 'template'],
    author: 'Compliance Team',
    rating: 4.5,
    downloads: 657,
    version: '1.2.0',
    createdAt: '2024-03-25',
  },
  {
    id: '5',
    name: 'Policy Validator Pro',
    description: 'Enterprise-grade policy validation engine with support for OPA, Kyverno, and custom policy languages.',
    category: 'Plugin',
    price: 149,
    tags: ['policy', 'validation', 'enterprise'],
    author: 'Policy Team',
    rating: 4.7,
    downloads: 1098,
    version: '2.3.1',
    createdAt: '2024-04-05',
  },
  {
    id: '6',
    name: 'Dark Mode Dashboard',
    description: 'Beautiful dark mode dashboard theme optimized for long monitoring sessions with reduced eye strain.',
    category: 'Theme',
    price: 39,
    tags: ['theme', 'dark-mode', 'ui'],
    author: 'Design Team',
    rating: 4.8,
    downloads: 1876,
    version: '1.0.5',
    createdAt: '2024-04-12',
  },
];

/**
 * MarketplacePage component
 */
export function MarketplacePage() {
  const [items] = useState<MarketplaceItem[]>(sampleItems);
  const [filteredItems, setFilteredItems] = useState<MarketplaceItem[]>(sampleItems);
  const [filters, setFilters] = useState<FilterOptions>({
    sortBy: 'name',
    sortOrder: 'asc',
  });
  const [searchQuery, setSearchQuery] = useState('');

  // Extract unique categories and tags
  const categories = Array.from(new Set(items.map((item) => item.category)));
  const allTags = Array.from(
    new Set(items.flatMap((item) => item.tags || []))
  );

  // Apply filters and search
  const applyFiltersAndSearch = (
    newFilters: FilterOptions,
    newSearchQuery: string
  ) => {
    let result = [...items];

    // Apply category filter
    if (newFilters.category) {
      result = result.filter((item) => item.category === newFilters.category);
    }

    // Apply tag filter
    if (newFilters.tags && newFilters.tags.length > 0) {
      result = result.filter((item) =>
        newFilters.tags?.some((tag) => item.tags?.includes(tag))
      );
    }

    // Apply search
    if (newSearchQuery) {
      const query = newSearchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.author?.toLowerCase().includes(query) ||
          item.tags?.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      const sortBy = newFilters.sortBy || 'name';
      const order = newFilters.sortOrder === 'desc' ? -1 : 1;

      switch (sortBy) {
        case 'rating':
          return ((a.rating || 0) - (b.rating || 0)) * order;
        case 'downloads':
          return ((a.downloads || 0) - (b.downloads || 0)) * order;
        case 'date':
          return (
            (new Date(a.createdAt || 0).getTime() -
              new Date(b.createdAt || 0).getTime()) *
            order
          );
        case 'name':
        default:
          return a.name.localeCompare(b.name) * order;
      }
    });

    setFilteredItems(result);
  };

  const handleFilterChange = (newFilters: FilterOptions) => {
    setFilters(newFilters);
    applyFiltersAndSearch(newFilters, searchQuery);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFiltersAndSearch(filters, query);
  };

  const handleInstall = (item: MarketplaceItem) => {
    console.log('Installing:', item);
    alert(`Installing ${item.name}...`);
  };

  const handleSelectItem = (item: MarketplaceItem) => {
    console.log('Selected:', item);
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold">Marketplace</h1>
        <p className="text-muted-foreground">
          Discover and install plugins, themes, and templates for your platform
        </p>
      </div>

      <div className="mb-6">
        <MarketplaceSearch
          value={searchQuery}
          onSearch={handleSearch}
          placeholder="Search marketplace items..."
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <aside className="lg:col-span-1">
          <div className="sticky top-4">
            <h2 className="mb-4 text-lg font-semibold">Filters</h2>
            <MarketplaceFilter
              categories={categories}
              availableTags={allTags}
              filters={filters}
              onFilterChange={handleFilterChange}
            />
          </div>
        </aside>

        <main className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} found
            </p>
          </div>
          <MarketplaceList
            items={filteredItems}
            onSelectItem={handleSelectItem}
            onInstallItem={handleInstall}
            columns={3}
            emptyMessage="No items match your search criteria"
          />
        </main>
      </div>
    </div>
  );
}

export default MarketplacePage;
