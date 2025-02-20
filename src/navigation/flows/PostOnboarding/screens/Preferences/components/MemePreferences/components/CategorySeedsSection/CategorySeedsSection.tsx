import {
  ReactNode,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Pressable, View } from 'react-native';

import { StyledText } from '@components';

import { useMemeSeedsQueryV2 } from '@hooks';

import styles from './styles';
import type { Props } from './types';
import { SeedRef } from '../../types';
import { SeedData } from '@api/v3/tags/types';
const CategorySeedsSection = forwardRef<SeedRef, Props>(
  ({ setIsPreferenceChanged }, ref) => {
    const [selectedSeeds, setSelectedSeeds] = useState<number[]>([]);
    useImperativeHandle(ref, () => ({
      getSelectedSeeds: () => selectedSeeds,
      getSelectedTopics: () => [],
    }));

    const isDataInitializedRef = useRef(false);
    const { data = [] } = useMemeSeedsQueryV2({
      select: (data) => data.data.filterSeeds,
      onSuccess: (data) => {
        if (!isDataInitializedRef.current) {
          const newSelectedSeedArray: number[] = [];
          data.forEach((seed) => {
            if (seed.isFollowed) {
              newSelectedSeedArray.push(seed.tagId);
            }
          });
          setSelectedSeeds(newSelectedSeedArray);
          isDataInitializedRef.current = true;
        }
      },
    });

    const handleToggleSeed = (item: SeedData, isSelected: boolean) => {
      setSelectedSeeds((prevSeeds) => {
        let newSeeds = [...prevSeeds];
        if (isSelected) {
          if (!newSeeds.includes(item.tagId)) {
            newSeeds.push(item.tagId);
          }
        } else {
          newSeeds = newSeeds.filter((id) => id !== item.tagId);
        }
        return newSeeds;
      });
      setIsPreferenceChanged(true);
    };

    const renderedChips: ReactNode[] = [];
    data.map((item) => {
      const isSelected = selectedSeeds.includes(item.tagId);
      renderedChips.push(
        <Pressable
          key={item.tagId}
          style={[styles.chipWrapper, isSelected ? styles.selectedChip : null]}
          onPress={() => handleToggleSeed(item, !isSelected)}
        >
          <StyledText
            style={isSelected ? styles.selectedChipText : styles.chipText}
            variant="b2-m"
          >
            {item.tagTitle}
          </StyledText>
        </Pressable>
      );
    });

    return (
      <View style={styles.wrapper}>
        <StyledText style={styles.title} variant="b-ultra">
          Safety filters
        </StyledText>
        <View style={styles.rowList}>{renderedChips}</View>
      </View>
    );
  }
);

export default CategorySeedsSection;
