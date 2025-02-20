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
import * as Haptics from 'expo-haptics';
import type { Props } from './types';
import { SeedRef } from '../../types';
import Toast from 'react-native-toast-message';
import { SeedData } from '@api/v3/tags/types';
const LanguageSection = forwardRef<SeedRef, Props>(
  ({ setIsPreferenceChanged }, ref) => {
    const [selectedSeeds, setSelectedSeeds] = useState<number[]>([]);
    useImperativeHandle(ref, () => ({
      getSelectedSeeds: () => selectedSeeds,
      getSelectedTopics: () => [],
    }));
    const isDataInitializedRef = useRef(false);
    const { data = [] } = useMemeSeedsQueryV2({
      select: (data) => data.data.languageSeeds,
      onSuccess: (data) => {
        if (!isDataInitializedRef.current) {
          const newSelectedSeedArray: number[] = [];
          data.forEach((seed) => {
            if (seed.tagTitle.toLowerCase() === 'english') {
              seed.isFollowed = true;
            }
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
      if (item.tagTitle.toLowerCase() === 'english' && !isSelected) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Toast.show({
          text1: 'Cannot deselect English',
          type: 'warningToast',
        });
        return;
      }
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
          Meme language
        </StyledText>
        <View style={styles.rowList}>{renderedChips}</View>
      </View>
    );
  }
);

export default LanguageSection;
