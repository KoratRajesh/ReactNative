import {
  forwardRef,
  ReactNode,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { View } from 'react-native';

import {
  Experimental_RadioChip as ExperimentalRadioChip,
  Show,
  StyledText,
} from '@components';

import * as Haptics from 'expo-haptics';

import { useMemeSeedsQuery } from '@hooks';
import { useToast } from '@providers';

import styles from './styles';

import type { MemeSeed } from '@types';
import type { SectionRef } from '../../types';

const LanguageSection = forwardRef<SectionRef>((_, ref) => {
  const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
    seeds: new Map<number, MemeSeed>(),
  }));
  const { seeds: selectedSeeds } = selectedSeedsData;

  const isDataInitializedRef = useRef(false);
  const { data = [] } = useMemeSeedsQuery({
    select: (data) => data.languageSeeds,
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

  useImperativeHandle(ref, () => ({
    getSelectedSeeds: () => {
      const selectedSeedsList: MemeSeed[] = [];
      selectedSeeds.forEach((seed) => selectedSeedsList.push(seed));
      return selectedSeedsList;
    },
  }));

  const showToast = useToast();
  const renderedChips: ReactNode[] = [];
  for (let index = 0; index < data.length; index += 2) {
    const firstSeedItem = data[index];
    const isFirstSeedSelected = selectedSeeds.has(firstSeedItem.id);
    const toggleFirstSeed = (isSelected: boolean) => {
      if (firstSeedItem.name.toLowerCase() !== 'english') {
        setSelectedSeedsData(({ seeds }) => {
          if (isSelected) {
            seeds.set(firstSeedItem.id, firstSeedItem);
          } else {
            seeds.delete(firstSeedItem.id);
          }

          return { seeds };
        });
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        showToast({
          label: 'Cannot deselect English',
          type: 'warning',
        });
      }
    };

    const secondSeedItem = data[index + 1] ?? null;
    const isSecondSeedSelected = secondSeedItem
      ? selectedSeeds.has(secondSeedItem.id)
      : false;
    const toggleSecondSeed = (isSelected: boolean) => {
      if (secondSeedItem.name.toLowerCase() !== 'english') {
        setSelectedSeedsData(({ seeds }) => {
          if (isSelected) {
            seeds.set(secondSeedItem.id, secondSeedItem);
          } else {
            seeds.delete(secondSeedItem.id);
          }

          return { seeds };
        });
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        showToast({
          label: 'Cannot deselect English',
          type: 'warning',
        });
      }
    };

    renderedChips.push(
      <View key={`row-${index}`} style={styles.row}>
        <View style={styles.tileWrapper}>
          <ExperimentalRadioChip
            isSelected={isFirstSeedSelected}
            label={firstSeedItem.name}
            onChange={toggleFirstSeed}
          />
        </View>
        <View style={styles.tileWrapper}>
          <Show when={!!secondSeedItem}>
            <ExperimentalRadioChip
              isSelected={isSecondSeedSelected}
              label={secondSeedItem?.name}
              onChange={toggleSecondSeed}
            />
          </Show>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">I consume memes in</StyledText>
      <View style={styles.rowList}>{renderedChips}</View>
    </View>
  );
});

export default LanguageSection;
