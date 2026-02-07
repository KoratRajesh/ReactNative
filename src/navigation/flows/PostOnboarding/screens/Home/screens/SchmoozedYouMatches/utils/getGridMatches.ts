import { SyBucket } from '@api/v5/matches/types';
import { SyMiniViewProfile } from '@api/v3/matches/types';

const specialBucketsNames = ['COMPLIMENTED', 'SUPERLIKED', 'POKE', 'OTHER'];
// Utility to fill remaining slots using compliments if likes are exhausted

const getDistributedSlots = (
  buckets: SyBucket[],
  totalCount: number
): { data: (SyMiniViewProfile | null)[]; totalMatchesCount: number } => {
  const slots: (SyMiniViewProfile | null)[] = new Array(totalCount).fill(null);
  const pickedUserIds = new Set<number>();
  let bucketStartIndex = 0;
  const bucketsToFillOthers: SyBucket[] = [];
  const specialBuckets: SyBucket[] = [];
  let totalMatchesCount = 0;

  for (const bucket of buckets) {
    const availableMatches = bucket.matches.length;
    totalMatchesCount += availableMatches;
    // For POKE bucket, add 1 extra slot
    const effectiveSlotLimit =
      bucket.name === 'POKE' && availableMatches > bucket.unlockedLimit
        ? bucket.unlockedLimit + 1
        : bucket.unlockedLimit;

    // Pick unique items for slots
    let slotsFound = 0;
    for (
      let i = 0;
      i < availableMatches && slotsFound < effectiveSlotLimit;
      i++
    ) {
      const match = bucket.matches[i];
      const userId = match.otherUserProfile.userId;
      if (!pickedUserIds.has(userId)) {
        slots[bucketStartIndex + slotsFound] = match;
        pickedUserIds.add(userId);
        slotsFound++;
      }
    }

    // Collect remaining items for round-robin filling
    const remainingMatches = bucket.matches.filter(
      (m) => !pickedUserIds.has(m.otherUserProfile.userId)
    );
    if (remainingMatches.length > 0) {
      const targetBuckets = specialBucketsNames.includes(bucket.name)
        ? specialBuckets
        : bucketsToFillOthers;
      targetBuckets.push({
        ...bucket,
        matches: remainingMatches,
      });
    }

    bucketStartIndex += effectiveSlotLimit;
  }

  const remainingSlotIndices = slots.reduce<number[]>(
    (indices, slot, index) => {
      if (slot === null) indices.push(index);
      return indices;
    },
    []
  );

  // If no remaining slots, return the filled slots
  if (!remainingSlotIndices.length) return { data: slots, totalMatchesCount };

  // Fill remaining slots with round-robin method
  const data = roundRobinFill(
    slots,
    bucketsToFillOthers,
    remainingSlotIndices,
    pickedUserIds
  );
  if (data.includes(null)) {
    const remainingSlotsAfterRoundRobin = data.reduce<number[]>(
      (indices, slot, index) => {
        if (slot === null) indices.push(index);
        return indices;
      },
      []
    );
    const dataAfterRoundRobin = roundRobinFill(
      data,
      specialBuckets,
      remainingSlotsAfterRoundRobin,
      pickedUserIds
    );
    return { data: dataAfterRoundRobin, totalMatchesCount };
  }
  return {
    data,
    totalMatchesCount,
  };
};

const roundRobinFill = (
  slots: (SyMiniViewProfile | null)[],
  buckets: SyBucket[],
  remainingSlotIndices: number[],
  pickedUserIds: Set<number>
): (SyMiniViewProfile | null)[] => {
  const sourceMatches = buckets.map((bucket) => [...bucket.matches]);
  let roundRobinIndex = 0;
  const result: (SyMiniViewProfile | null)[] = [...slots];

  for (const index of remainingSlotIndices) {
    let filled = false;
    let attempts = 0;

    // Try to fill the slot, round-robin style
    while (!filled && attempts < sourceMatches.length) {
      const currentBucket = sourceMatches[roundRobinIndex];

      while (currentBucket.length > 0) {
        const match = currentBucket.shift();
        if (match && !pickedUserIds.has(match.otherUserProfile.userId)) {
          result[index] = match;
          pickedUserIds.add(match.otherUserProfile.userId);
          filled = true;
          break;
        }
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

const getMatches = (buckets: SyBucket[], totalCount: number) => {
  const { data, totalMatchesCount } = getDistributedSlots(buckets, totalCount);
  const filteredMatches = data.filter(Boolean) as SyMiniViewProfile[];

  return { data: filteredMatches, totalMatchesCount };
};

export default getMatches;
