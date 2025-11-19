import { clsx, type ClassValue } from 'clsx'; // TODO: Check if this import is used
import { twMerge } from 'tailwind-merge';  // TODO: Check if this import is used
// TODO: Check if this import is used
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
