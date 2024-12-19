import { MatchProfile } from '@api/v3/matches/types';
import { SyBucket } from '@api/v5/matches/types';

const bucketsToExcludeForDistribution = ['COMPLIMENTED', 'SUPERLIKED'];
// Utility to fill remaining slots using compliments if likes are exhausted

const getDistributedSlots = (
  buckets: SyBucket[],
  totalCount: number = 12
): { data: (MatchProfile | null)[]; totalMatchesCount: number } => {
  const slots: (MatchProfile | null)[] = new Array(totalCount).fill(null);
  let bucketStartIndex = 0;
  const bucketsToFillOthers: SyBucket[] = [];
  let totalMatchesCount = 0;
  let complimentsBucket: SyBucket | null = null;

  for (const bucket of buckets) {
    const availableMatches = bucket.matches.length;
    totalMatchesCount += availableMatches;
    const itemsToPick = Math.min(bucket.slotLimit, availableMatches);
    if (bucket.name === 'COMPLIMENTED') {
      complimentsBucket = bucket;
    }

    // Fill slots directly from the bucket
    for (let i = 0; i < itemsToPick; i++) {
      slots[bucketStartIndex + i] = bucket.matches[i];
    }

    // Collect remaining items for round-robin filling
    if (
      availableMatches > bucket.slotLimit &&
      !bucketsToExcludeForDistribution.includes(bucket.name)
    ) {
      bucketsToFillOthers.push({
        ...bucket,
        matches: bucket.matches.slice(bucket.slotLimit),
      });
    }

    bucketStartIndex += bucket.slotLimit;
  }

  const remainingSlotIndices = slots.reduce((indices, slot, index) => {
    if (slot === null) indices.push(index);
    return indices;
  }, [] as number[]);

  // If no remaining slots, return the filled slots
  if (!remainingSlotIndices.length) return { data: slots, totalMatchesCount };

  // Check if likes are exhausted
  const likesBuckets = bucketsToFillOthers.filter(
    (bucket) => bucket.name !== 'COMPLIMENTED'
  );

  if (likesBuckets.length === 0 && complimentsBucket) {
    // Use compliments to fill remaining slots if likes are exhausted
    const complimentsMatches: MatchProfile[] = [
      ...complimentsBucket.matches.slice(complimentsBucket.slotLimit),
    ];
    for (const index of remainingSlotIndices) {
      if (complimentsMatches.length > 0) {
        slots[index] = complimentsMatches.shift() || null;
      } else {
        break;
      }
    }
    return { data: slots, totalMatchesCount };
  }

  // Fill remaining slots with round-robin method
  const data = roundRobinFill(slots, bucketsToFillOthers, remainingSlotIndices);
  return {
    data,
    totalMatchesCount,
  };
};

const roundRobinFill = (
  slots: (MatchProfile | null)[],
  buckets: SyBucket[],
  remainingSlotIndices: number[]
): (MatchProfile | null)[] => {
  const sourceMatches = buckets.map((item) => [...item.matches]);
  let roundRobinIndex = 0;
  const result: (MatchProfile | null)[] = [...slots];

  for (const index of remainingSlotIndices) {
    let filled = false;
    let attempts = 0;

    // Try to fill the slot, round-robin style
    while (!filled && attempts < sourceMatches.length) {
      const currentBucket = sourceMatches[roundRobinIndex];

      if (currentBucket.length > 0) {
        result[index] = currentBucket.shift() || null;
        filled = true;
      }

      roundRobinIndex = (roundRobinIndex + 1) % sourceMatches.length;
      attempts++;
    }

    if (!filled) {
      break; // Break if no match could be filled
    }
  }

  return result;
};

const getMatches = (buckets: SyBucket[], totalCount: number = 12) => {
  const { data, totalMatchesCount } = getDistributedSlots(buckets, totalCount);
  const filteredMatches = data.filter(Boolean) as MatchProfile[];

  return { data: filteredMatches, totalMatchesCount };
};

export default getMatches;
