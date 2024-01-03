import {
  ReactNode,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { View } from 'react-native';

import { StyledText } from '@components';

import { useMemeSeedsQuery, useUserDetailsMutation } from '@hooks';
import SpecificVibeCard from '../SpecificVibeCard';
import { debounce } from '@utils';

import { styles } from './styles';

import { MemeSeed } from '@types';
import type { Props } from './types';
import { SeedRef } from '../../types';

const SpecificSeedsSection = forwardRef<SeedRef, Props>(
  ({ setIsPreferenceChanged }, ref) => {
    const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
      seeds: new Map<number, MemeSeed>(),
    }));
    const { seeds: selectedSeeds } = selectedSeedsData;

    useImperativeHandle(ref, () => ({
      getSelectedSeeds: () => {
        return selectedSeeds;
      },
    }));

    const isDataInitializedRef = useRef(false);
    const { data = [] } = useMemeSeedsQuery({
      select: (data) => data.interestSeeds,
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

    const { mutate } = useUserDetailsMutation({
      onSettled: () => setIsPreferenceChanged(true),
    });
    const debouncedMutate = debounce(
      'interestSeedsMutation',
      (seedMap: Map<number, MemeSeed>) => {
        const seedList: MemeSeed[] = [];
        seedMap.forEach((seed) => {
          seedList.push(seed);
        });

        mutate({ memeInterestItems: seedList });
      }
    );

    const renderedContent: ReactNode[] = [];

    data.map((seed) => {
      const isSeedSelected = selectedSeeds.has(seed.id);
      const toggleSeed = (isSelected: boolean) => {
        setSelectedSeedsData(({ seeds }) => {
          if (isSelected) {
            seeds.set(seed.id, seed);
          } else {
            seeds.delete(seed.id);
          }

          debouncedMutate(seeds);
          return { seeds };
        });
      };
      renderedContent.push(
        <View style={styles.cardWrapper}>
          <SpecificVibeCard
            key={seed.id}
            imageSource={seed.imageUrl}
            isSelected={isSeedSelected}
            vibe={seed.name}
            onChange={toggleSeed}
          />
        </View>
      );
    });

    return (
      <View style={styles.wrapper}>
        <StyledText variant="b1-m">Add more topics</StyledText>
        <View style={styles.cards}>{renderedContent}</View>
      </View>
    );
  }
);

export default SpecificSeedsSection;
