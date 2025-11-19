import { cn } from '../lib/utils';  // TODO: Check if this import is used
// TODO: Check if this import is used
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('animate-pulse rounded-md bg-primary/10', className)} {...props} />;
}

export { Skeleton };
