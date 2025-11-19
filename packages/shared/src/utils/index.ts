/**
 * Shared utility functions
 */

export function formatTimestamp(date: Date): string {
  return date.toISOString();
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function isValidEvent(event: any): boolean {
  return event && typeof event.type === 'string' && event.timestamp;
}
