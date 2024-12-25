import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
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
import { SeedRef } from '../../types';
import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const VibeSeedsSection = forwardRef<SeedRef, Props>(
  ({ setIsPreferenceChanged, vibeSeed }, ref) => {
    const isDataInitializedRef = useRef(false);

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

    useEffect(() => {
      if (isDataInitializedRef.current && selectedSeeds.size < 1) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Toast.show({
          type: 'infoIconToast',
          props: {
            text: 'Please select at least 3 topics to continue',
          },
          position: 'bottom',
        });
      }
    }, [selectedSeeds.size]);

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
            isNew={seed.isNew}
            isSelected={selectedSeeds.has(seed.id)}
            scrolledToSeed={vibeSeed == seed.serverName}
            title={seed.name}
          />
        </Pressable>
      );
    });

    return (
      <View style={styles.wrapper}>
        <View style={styles.titleWrapper}>
          <StyledText variant="h4">Meme vibe</StyledText>
          <StyledText style={styles.text} variant="b2-m">
            Select {MIN_MEME_VIBE_SELECTIONS} or more categories
          </StyledText>
        </View>
        {renderedTiles}
      </View>
    );
  }
);

export default VibeSeedsSection;
