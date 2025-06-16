import {
  forwardRef,
  ReactNode,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Pressable, View } from 'react-native';
import { StyledText } from '@components';
import * as Haptics from 'expo-haptics';
import { useMemeSeedsQueryV2 } from '@hooks';
import styles from './styles';
import type { SectionRef } from '../../types';
import Toast from 'react-native-toast-message';
import { SeedData } from '@api/v3/tags/types';

const LanguageSection = forwardRef<SectionRef>((_, ref) => {
  const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
    seeds: new Map<number, SeedData>(),
  }));
  const { seeds: selectedSeeds } = selectedSeedsData;

  const isDataInitializedRef = useRef(false);
  const { data = [] } = useMemeSeedsQueryV2({
    select: (data) => data.data.languageSeeds,
    onSuccess: (data) => {
      if (!isDataInitializedRef.current) {
        const newSelectedSeedMap = new Map<number, SeedData>();
        data.forEach((seed) => {
          if (seed.tagTitle.toLowerCase() === 'english') {
            seed.isFollowed = true;
          }
          if (seed.isFollowed) {
            newSelectedSeedMap.set(seed.tagId, seed);
          }
        });
        setSelectedSeedsData({ seeds: newSelectedSeedMap });

        isDataInitializedRef.current = true;
      }
    },
  });

  useImperativeHandle(ref, () => ({
    getSelectedSeeds: () => {
      const selectedSeedsList: SeedData[] = [];
      selectedSeeds.forEach((seed) => selectedSeedsList.push(seed));
      return selectedSeedsList;
    },
  }));

  const handleToggleSeed = (item: SeedData, isSelected: boolean) => {
    if (item.tagTitle.toLowerCase() === 'english' && !isSelected) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Toast.show({
        text1: 'Cannot deselect English',
        type: 'warningToast',
      });
      return;
    }
    setSelectedSeedsData(({ seeds }) => {
      if (isSelected) {
        seeds.set(item.tagId, item);
      } else {
        seeds.delete(item.tagId);
      }
      return { seeds };
    });
  };

  const renderedChips: ReactNode[] = [];
  data.map((item) => {
    const isSelected = selectedSeeds.has(item.tagId);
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
      <StyledText style={styles.title} variant="h4">
        Meme language
      </StyledText>
      <View style={styles.rowList}>{renderedChips}</View>
    </View>
  );
});

export default LanguageSection;
