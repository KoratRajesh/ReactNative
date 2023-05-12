import { forwardRef, useState } from 'react';

import { BottomSheet, BottomSheetRef, Show } from '@components';
import MemeVibeBottomSheetContent from './MemeVibeBottomSheetContent';

import { useMemeSeedsQuery, useUserDetailsMutation } from '@hooks';

import type { Seed } from './types';
import type { MemeSeed } from '@types';

const SHEET_SNAP_POINTS = ['90%'];

const MemeVibeBottomSheet = forwardRef<BottomSheetRef>((_, ref) => {
  const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
    seeds: new Map<number, Seed>(),
  }));

  const { seeds: selectedSeeds } = selectedSeedsData;

  const { mutate } = useUserDetailsMutation();

  const { data: memeSeedCollections } = useMemeSeedsQuery({
    onSuccess: (data) => {
      const initialSelectedSeeds = new Map<number, Seed>();
      for (let i = 0; i < data.length; i++) {
        const sectionSeeds = data[i].seedList;
        for (let j = 0; j < sectionSeeds.length; j++) {
          const seed = sectionSeeds[j];
          if (seed.isFollowed) {
            initialSelectedSeeds.set(seed.id, seed);
          }
        }
      }
      setSelectedSeedsData({ seeds: initialSelectedSeeds });
    },
  });

  const toggleSeed = (seed: Seed) => {
    setSelectedSeedsData(({ seeds }) => {
      if (seeds.has(seed.id)) {
        seeds.delete(seed.id);
      } else {
        seeds.set(seed.id, seed);
      }
      return { seeds };
    });
  };

  const saveSelectedMemeSeeds = () => {
    const parsedSelectedSeeds: Array<MemeSeed> = [];
    selectedSeedsData.seeds.forEach((seed) => {
      parsedSelectedSeeds.push({
        id: seed.id,
        name: seed.name,
      });
    });
    if (parsedSelectedSeeds.length > 0) {
      mutate({ memeSeedItems: parsedSelectedSeeds });
    }
  };

  return (
    <BottomSheet
      ref={ref}
      snapPoints={SHEET_SNAP_POINTS}
      onDismiss={saveSelectedMemeSeeds}
    >
      <Show when={!!memeSeedCollections}>
        <MemeVibeBottomSheetContent
          memeSeedCollections={memeSeedCollections!}
          selectedSeedsMap={selectedSeeds}
          onSeedToggle={toggleSeed}
        />
      </Show>
    </BottomSheet>
  );
});

export default MemeVibeBottomSheet;
