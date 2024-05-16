import {
  forwardRef,
  ReactNode,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Show, StyledText, Switch } from '@components';

import { useMemeSeedsQuery } from '@hooks';

import styles from './styles';

import type { MemeSeed } from '@types';
import type { SectionRef } from '../../types';
import { colors } from '@foundation';

const CategorySection = forwardRef<SectionRef>((_, ref) => {
  const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
    seeds: new Map<number, MemeSeed>(),
  }));
  const { seeds: selectedSeeds } = selectedSeedsData;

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

  useImperativeHandle(ref, () => ({
    getSelectedSeeds: () => {
      const selectedSeedsList: MemeSeed[] = [];
      selectedSeeds.forEach((seed) => selectedSeedsList.push(seed));
      return selectedSeedsList;
    },
  }));

  const renderedContent: ReactNode[] = [];
  data.forEach((seed, index) => {
    const isSeedSelected = selectedSeeds.has(seed.id);
    const toggleSeed = (isSelected: boolean) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setSelectedSeedsData(({ seeds }) => {
        if (isSelected) {
          seeds.set(seed.id, seed);
        } else {
          seeds.delete(seed.id);
        }

        return { seeds };
      });
    };

    renderedContent.push(
      <View key={seed.id} style={styles.tile}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <StyledText style={styles.tileLabel} variant="b1-m">
            {seed.name}
          </StyledText>
          <Show when={seed.isNew}>
            <NewChip />
          </Show>
        </View>
        <Switch
          isSelected={isSeedSelected}
          variant="experimental_blue_bg"
          onChange={toggleSeed}
        />
      </View>
    );

    if (index !== data.length - 1) {
      renderedContent.push(
        <View key={`divider-${index}`} style={styles.divider} />
      );
    }
  });

  return (
    <View style={styles.wrapper}>
      <StyledText style={{ color: colors.vampireBlack }} variant="b1-m">
        Select if you like to see memes in below category
      </StyledText>
      {renderedContent}
    </View>
  );
});

export default CategorySection;
const NewChip = () => {
  return (
    <View style={styles.newChipWrapper}>
      <StyledText
        style={{ color: colors._newColors.common.white }}
        variant="c1-m"
      >
        NEW
      </StyledText>
    </View>
  );
};
