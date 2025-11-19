/**
 * Marketplace Card Component
 * Reusable card component for displaying marketplace items
 */
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, Download } from 'lucide-react';
import type { MarketplaceItem } from '@/domain/entities';

/**
 * MarketplaceCard props interface
 */
export interface MarketplaceCardProps {
  item: MarketplaceItem;
  onSelect?: (item: MarketplaceItem) => void;
  onInstall?: (item: MarketplaceItem) => void;
  className?: string;
}

/**
 * MarketplaceCard component
 * Displays a marketplace item in a card format
 */
export function MarketplaceCard({ item, onSelect, onInstall, className }: MarketplaceCardProps) {
  const handleCardClick = () => {
    if (onSelect) {
      onSelect(item);
    }
  };

  const handleInstallClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onInstall) {
      onInstall(item);
    }
  };

  return (
    <Card 
      className={`cursor-pointer transition-all hover:shadow-lg ${className || ''}`}
      onClick={handleCardClick}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{item.name}</CardTitle>
            <CardDescription className="mt-1">
              {item.author && <span className="text-sm">by {item.author}</span>}
            </CardDescription>
          </div>
          {item.version && (
            <Badge variant="secondary" className="ml-2">
              v{item.version}
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        <p className="text-sm text-muted-foreground overflow-hidden text-ellipsis" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
          {item.description}
        </p>
        
        <div className="mt-4 flex flex-wrap gap-2">
          {item.tags && item.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
          {item.rating !== undefined && (
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span>{item.rating.toFixed(1)}</span>
            </div>
          )}
          {item.downloads !== undefined && (
            <div className="flex items-center gap-1">
              <Download className="h-4 w-4" />
              <span>{item.downloads.toLocaleString()}</span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex justify-between">
        <Badge variant="secondary">{item.category}</Badge>
        {onInstall && (
          <Button size="sm" onClick={handleInstallClick}>
            Install
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export default MarketplaceCard;
