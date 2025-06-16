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
import { SeedData } from '@api/v3/tags/types';

const SpecificSeedsSection = forwardRef<SeedRef, Props>(
  ({ setIsPreferenceChanged }, ref) => {
    const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
      seeds: new Map<number, MemeSeed>(),
    }));
    const { seeds: selectedSeeds } = selectedSeedsData;

    useImperativeHandle(ref, () => ({
      getSelectedSeeds: () => new Map<number, SeedData>(),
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

        // mutate({ memeInterestItems: seedList });
        mutate({});
      }
    );

    const renderedContent: ReactNode[] = [];

    for (let index = 0; index < data.length; index += 2) {
      const firstSeedItem = data[index];
      const isFirstSeedSelected = selectedSeeds.has(firstSeedItem.id);
      const secondSeedItem = data[index + 1] ?? null;
      const isSecondSeedSelected = secondSeedItem
        ? selectedSeeds.has(secondSeedItem.id)
        : false;

      const toggleFirstSeed = (isSelected: boolean) => {
        setSelectedSeedsData(({ seeds }) => {
          if (isSelected) {
            seeds.set(firstSeedItem.id, firstSeedItem);
          } else {
            seeds.delete(firstSeedItem.id);
          }

          debouncedMutate(seeds);
          return { seeds };
        });
      };

      const toggleSecondSeed = (isSelected: boolean) => {
        setSelectedSeedsData(({ seeds }) => {
          if (isSelected) {
            seeds.set(secondSeedItem.id, secondSeedItem);
          } else {
            seeds.delete(secondSeedItem.id);
          }

          debouncedMutate(seeds);
          return { seeds };
        });
      };

      renderedContent.push(
        <View style={styles.row}>
          <SpecificVibeCard
            key={firstSeedItem.id}
            imageSource={firstSeedItem.imageUrl}
            isSelected={isFirstSeedSelected}
            vibe={firstSeedItem.name}
            onChange={toggleFirstSeed}
          />

          {secondSeedItem ? (
            <SpecificVibeCard
              key={secondSeedItem.id}
              imageSource={secondSeedItem.imageUrl}
              isSelected={isSecondSeedSelected}
              vibe={secondSeedItem.name}
              onChange={toggleSecondSeed}
            />
          ) : (
            <View style={styles.emptyWrapper} />
          )}
        </View>
      );
    }

    return (
      <View style={styles.wrapper}>
        <StyledText variant="h4">Other interests</StyledText>
        <View style={styles.cards}>{renderedContent}</View>
      </View>
    );
  }
);

export default SpecificSeedsSection;
