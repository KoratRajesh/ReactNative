import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Constants from 'expo-constants';

import {
  Experimental_ImageWithDetailTile as ExperimentalImageWithDetailTile,
  StyledText,
} from '@components';

import { useMemeSeedsQuery, useUserDetailsMutation } from '@hooks';

import { debounce } from '@utils';

import styles from './styles';

import type { MemeSeed } from '@types';
import type { Props } from './types';
import { MemePreferenceRoute, SeedRef } from '../../types';
import { useRoute } from '@react-navigation/native';
const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const VibeSeedsSection = forwardRef<SeedRef, Props>(
  ({ setIsPreferenceChanged }, ref) => {
    const isDataInitializedRef = useRef(false);
    const route = useRoute<MemePreferenceRoute>();
    const { data = [] } = useMemeSeedsQuery({
      select: (data) => data.vibeSeeds,
      onSuccess: (data) => {
        if (!isDataInitializedRef.current) {
          const newSelectedSeedMap = new Map<number, MemeSeed>();
          data.forEach((seed) => {
            if (seed.isFollowed) {
              newSelectedSeedMap.set(seed.id, seed);
            }
          });
          setSelectedSeedsData({ seeds: newSelectedSeedMap });

          isDataInitializedRef.current = true;
        }
      },
    });

    const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
      seeds: new Map<number, MemeSeed>(),
    }));
    const { seeds: selectedSeeds } = selectedSeedsData;

    useImperativeHandle(ref, () => ({
      getSelectedSeeds: () => {
        return selectedSeeds;
      },
    }));

    const { mutate } = useUserDetailsMutation({
      onSettled: () => setIsPreferenceChanged(true),
    });
    const debouncedMutate = debounce(
      'vibeSeedsMutation',
      (seedMap: Map<number, MemeSeed>) => {
        const seedList: MemeSeed[] = [];
        seedMap.forEach((seed) => {
          seedList.push(seed);
        });

        mutate({ memeSeedItems: seedList });
      }
    );

    const renderedTiles = data.map((seed) => {
      const toggleSeed = () => {
        setSelectedSeedsData(({ seeds }) => {
          if (seeds.has(seed.id)) {
            seeds.delete(seed.id);
          } else {
            seeds.set(seed.id, seed);
          }

          debouncedMutate(seeds);
          return { seeds };
        });
      };
      return (
        <Pressable key={seed.id} onPress={toggleSeed}>
          <ExperimentalImageWithDetailTile
            description={seed.description}
            imageUrl={seed.imageUrl}
            isSelected={selectedSeeds.has(seed.id)}
            scrolledToSeed={route.params.vibeSeed == seed.serverName}
            title={seed.name}
          />
        </Pressable>
      );
    });

    return (
      <View style={styles.wrapper}>
        <StyledText>
          Select {MIN_MEME_VIBE_SELECTIONS} or more vibe to Customize your meme
          feed
        </StyledText>
        {renderedTiles}
      </View>
    );
  }
);

export default VibeSeedsSection;
