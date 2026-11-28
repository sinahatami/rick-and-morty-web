import { Skeleton } from '~/components/ui/skeleton';

import { Grid } from './Grid';

/** Placeholder cards for a grid whose first results are still loading. */
export function ResultsSkeleton({ count = 8 }: { count?: number }) {
  return (
    <Grid aria-label="Loading results">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="space-y-4 rounded-2xl border border-gray-100 bg-white p-4">
          <Skeleton className="h-[200px] w-full rounded-xl" />
          <div className="space-y-3">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </Grid>
  );
}
