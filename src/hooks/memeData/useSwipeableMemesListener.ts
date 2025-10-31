import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { useEffect, useRef } from 'react';
import type { SwipeableContentQueryData } from './useSwipeableContent';

interface SwipeableMemesListenerOptions {
  onDataChange?: (data: SwipeableContentQueryData | undefined) => void;
  onUpdate?: (data: SwipeableContentQueryData | undefined) => void;
  enabled?: boolean;
  /**
   * Debounce time in milliseconds to prevent duplicate calls
   * @default 0 (no debounce)
   */
  debounceMs?: number;
}

/**
 * Custom hook to listen for changes to SwipeableMemes query data
 *
 * Listens to all manual updates via setQueryData, API responses, and invalidations
 *
 * @example
 * ```typescript
 * useSwipeableMemesListener({
 *   onDataChange: (data) => {
 *     console.log('SwipeableMemes changed:', data);
 *   },
 *   debounceMs: 50 // Prevents duplicate calls within 50ms
 * });
 * ```
 */
const useSwipeableMemesListener = ({
  onDataChange,
  onUpdate,
  enabled = true,
  debounceMs = 0,
}: SwipeableMemesListenerOptions = {}) => {
  const queryClient = useQueryClient();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastDataRef = useRef<SwipeableContentQueryData | undefined>();

  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
      const isSwipeableMemesQuery =
        event?.query.queryKey[0] === 'memes' &&
        event?.query.queryKey[1] === 'swipeable';

      if (!isSwipeableMemesQuery) return;

      if (event.type !== 'updated') return;

      const currentData = queryClient.getQueryData<SwipeableContentQueryData>(
        QueryKeyGenerator.SwipeableMemes()
      );

      const handleUpdate = () => {
        const currentLength = currentData?.list.length ?? 0;
        const lastLength = lastDataRef.current?.list.length ?? 0;

        if (currentLength !== lastLength || !lastDataRef.current) {
          lastDataRef.current = currentData;

          if (onUpdate) {
            onUpdate(currentData);
          }
          if (onDataChange) {
            onDataChange(currentData);
          }
        }
      };

      if (debounceMs > 0) {
        // Clear existing timeout
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(handleUpdate, debounceMs);
      } else {
        handleUpdate();
      }
    });

    return () => {
      unsubscribe();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [queryClient, onDataChange, onUpdate, enabled, debounceMs]);
};

export default useSwipeableMemesListener;
