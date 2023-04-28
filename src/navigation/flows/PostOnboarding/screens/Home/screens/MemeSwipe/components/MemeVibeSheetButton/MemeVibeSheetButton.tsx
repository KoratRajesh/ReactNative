import { useRef, useState } from 'react';
import { Image } from 'react-native';

import { BottomSheet, BottomSheetRef, IconButton, Show } from '@components';
import MemeVibeBottomSheetContent from './MemeVibeBottomSheetContent';

import { useMemeSeedsQuery, useUserDetailsMutation } from '@hooks';

import styles from './styles';

import type { MemeSeed } from '@types';
import type { Seed } from './types';

const SHEET_SNAP_POINTS = ['90%'];

const MemeVibeSheetButton = () => {
  const memeVibeSheetRef = useRef<BottomSheetRef>(null);
  const openMemeVibeSheet = () => memeVibeSheetRef.current?.present();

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
    <>
      <IconButton
        size="md"
        icon={
          <Image
            source={require('@assets/images/meme-swipe-screen/sparkles.webp')}
            style={styles.icon}
          />
        }
        onPress={openMemeVibeSheet}
      />

      {/* Meme Vibe */}
      <BottomSheet
        ref={memeVibeSheetRef}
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
    </>
  );
};

export default MemeVibeSheetButton;
