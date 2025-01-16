import {
  ReactNode,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Pressable, View } from 'react-native';

import { StyledText } from '@components';

import { useMemeSeedsQuery, useUserDetailsMutation } from '@hooks';

import { debounce } from '@utils';

import styles from './styles';

import type { MemeSeed } from '@types';
import type { Props } from './types';
import { SeedRef } from '../../types';
import { colors } from '@foundation';
const CategorySeedsSection = forwardRef<SeedRef, Props>(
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
      select: (data) => data.categorySeeds,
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
      'categorySeedsMutation',
      (seedMap: Map<number, MemeSeed>) => {
        const seedList: MemeSeed[] = [];
        seedMap.forEach((seed) => {
          seedList.push(seed);
        });

        mutate({ memeCategoryItems: seedList });
      }
    );

    const renderedContent: ReactNode[] = [];
    data.forEach((seed) => {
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
        <Pressable
          key={seed.id}
          style={[styles.title, isSeedSelected && styles.selectedTitle]}
          onPress={() => toggleSeed(!isSeedSelected)}
        >
          <StyledText
            variant="b1-m"
            style={[
              styles.tileLabel,
              isSeedSelected && styles.selectedTitleLabel,
            ]}
          >
            {seed.name}
          </StyledText>
        </Pressable>
      );
    });

    return (
      <View style={styles.wrapper}>
        <StyledText
          style={{ color: colors.typography.vampireBlack }}
          variant="h4"
        >
          Safety filters
        </StyledText>
        <View style={styles.categorySeedsWrapper}>{renderedContent}</View>
      </View>
    );
  }
);

export default CategorySeedsSection;
