import {
  ReactNode,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Pressable, View } from 'react-native';

import { StyledText } from '@components';

import { useMemeSeedsQueryV2, useUserDetailsMutation } from '@hooks';

import { debounce } from '@utils';

import styles from './styles';

import type { Props } from './types';
import { SeedRef } from '../../types';
import Toast from 'react-native-toast-message';
import { SeedData } from '@api/v3/tags/types';
const LanguageSection = forwardRef<SeedRef, Props>(
  ({ setIsPreferenceChanged }, ref) => {
    const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
      seeds: new Map<number, SeedData>(),
    }));
    const { seeds: selectedSeeds } = selectedSeedsData;

    useImperativeHandle(ref, () => ({
      getSelectedSeeds: () => {
        return selectedSeeds;
      },
    }));

    const isDataInitializedRef = useRef(false);
    const { data = [] } = useMemeSeedsQueryV2({
      select: (data) => data.data.languageSeeds,
      onSuccess: (data) => {
        if (!isDataInitializedRef.current) {
          const newSelectedSeedMap = new Map<number, SeedData>();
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
      'languageSeedsMutation',
      (seedMap: Map<number, SeedData>) => {
        const seedList: SeedData[] = [];
        seedMap.forEach((seed) => {
          seedList.push(seed);
        });

        mutate({ memeLanguageItems: seedList });
      }
    );

    const handleToggleSeed = (item: SeedData, isSelected: boolean) => {
      if (item.tagTitle.toLowerCase() === 'english' && !isSelected) {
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
        debouncedMutate(seeds);
        return { seeds };
      });
    };

    const renderedChips: ReactNode[] = [];
    data.map((item) => {
      const isSelected = selectedSeeds.has(item.id);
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
