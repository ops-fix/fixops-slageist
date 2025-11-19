/**
 * Shared utility functions
 */

export function formatTimestamp(date: Date): string {
  return date.toISOString();
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function isValidEvent(event: unknown): boolean {
  return (
    !!event &&
    typeof event === 'object' &&
    'type' in event &&
    typeof event.type === 'string' &&
    'timestamp' in event
  );
}
