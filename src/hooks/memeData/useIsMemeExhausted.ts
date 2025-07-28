import { useMemo } from 'react';
import { useSwipeableContent } from '.';

const EXHAUST_BUCKET_SET = new Set([
  'exhaustion_prompt_for_purchase',
  'exhaustion_with_enough_profiles',
  'exhaustion_without_profiles',
  'two_x_memes_exhausted',
  'user_per_day_exhaustion',
]);

export const useIsMemeExhausted = () => {
  const { data } = useSwipeableContent();

  return useMemo(() => {
    const posts = data?.list ?? [];
    if (posts.length === 0) return false;

    const lastBucket = posts[posts.length - 1]?.bucket;
    return EXHAUST_BUCKET_SET.has(lastBucket);
  }, [data?.list]);
};
