import { useMemo } from 'react';
import { useSwipeableContent } from '.';

const EXHAUST_BUCKET_SET = new Set([
  'exhaustion_prompt_for_purchase',
  'exhaustion_with_enough_profiles',
  'exhaustion_without_profiles',
  'two_x_memes_exhausted',
  'user_per_day_exhaustion',
]);

const FREE_MEME_EXHAUST_BUCKET_SET = new Set([
  'exhaustion_prompt_for_purchase',
  'exhaustion_with_enough_profiles',
  'exhaustion_without_profiles',
  'user_per_day_exhaustion',
]);

const useIsExhausted = (bucketSet: Set<string>) => {
  const { data } = useSwipeableContent();

  return useMemo(() => {
    const posts = data?.list;
    if (!posts?.length) return false;

    const lastBucket = posts[posts.length - 1]?.bucket;
    return lastBucket ? bucketSet.has(lastBucket) : false;
  }, [data?.list, bucketSet]);
};

export const useIsMemeExhausted = () => useIsExhausted(EXHAUST_BUCKET_SET);

export const useIsFreeMemeExhausted = () =>
  useIsExhausted(FREE_MEME_EXHAUST_BUCKET_SET);
