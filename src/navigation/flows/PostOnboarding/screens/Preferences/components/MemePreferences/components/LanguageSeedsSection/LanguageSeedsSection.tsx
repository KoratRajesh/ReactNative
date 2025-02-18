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
import Toast from 'react-native-toast-message';
const LanguageSection = forwardRef<SeedRef, Props>(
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

    const { mutate } = useUserDetailsMutation({
      onSettled: () => setIsPreferenceChanged(true),
    });
    const debouncedMutate = debounce(
      'languageSeedsMutation',
      (seedMap: Map<number, MemeSeed>) => {
        const seedList: MemeSeed[] = [];
        seedMap.forEach((seed) => {
          seedList.push(seed);
        });

        mutate({ memeLanguageItems: seedList });
      }
    );

    const handleToggleSeed = (item: MemeSeed, isSelected: boolean) => {
      if (item.name.toLowerCase() === 'english' && !isSelected) {
        Toast.show({
          text1: 'Cannot deselect English',
          type: 'warningToast',
        });
        return;
      }
      setSelectedSeedsData(({ seeds }) => {
        if (isSelected) {
          seeds.set(item.id, item);
        } else {
          seeds.delete(item.id);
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
          key={item.id}
          style={[styles.chipWrapper, isSelected ? styles.selectedChip : null]}
          onPress={() => handleToggleSeed(item, !isSelected)}
        >
          <StyledText
            style={isSelected ? styles.selectedChipText : styles.chipText}
            variant="b2-m"
          >
            {item.name}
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
