import {
  ReactNode,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Pressable, View } from 'react-native';

import { Show, StyledText } from '@components';

import { useMemeSeedsQuery, useUserDetailsMutation } from '@hooks';
import { useToast } from '@providers';

import { debounce } from '@utils';

import styles from './styles';

import type { MemeSeed } from '@types';
import type { Props } from './types';
import { SeedRef } from '../../types';

const LanguageSection = forwardRef<SeedRef, Props>(
  ({ setIsPreferenceChanged }, ref) => {
    const showToast = useToast();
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

            debouncedMutate(seeds);
            return { seeds };
          });
        } else {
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

            debouncedMutate(seeds);
            return { seeds };
          });
        } else {
          showToast({
            label: 'Cannot deselect English',
            type: 'warning',
          });
        }
      };

      renderedChips.push(
        <View key={`row-${index}`} style={styles.row}>
          <Pressable
            style={[
              styles.pressableWrapper,
              isFirstSeedSelected ? styles.selectedWrapper : null,
            ]}
            onPress={() => toggleFirstSeed(!isFirstSeedSelected)}
          >
            <StyledText
              style={isFirstSeedSelected ? styles.selectedSeedColor : null}
              variant="b1-m"
            >
              {firstSeedItem.name}
            </StyledText>
          </Pressable>

          <Pressable
            style={[
              styles.pressableWrapper,
              isSecondSeedSelected ? styles.selectedWrapper : null,
            ]}
            onPress={() => toggleSecondSeed(!isSecondSeedSelected)}
          >
            <Show when={!!secondSeedItem}>
              <StyledText
                style={isSecondSeedSelected ? styles.selectedSeedColor : null}
                variant="b1-m"
              >
                {secondSeedItem.name}
              </StyledText>
            </Show>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.wrapper}>
        <StyledText variant="h4">Meme language</StyledText>
        <View style={styles.rowList}>{renderedChips}</View>
      </View>
    );
  }
);

export default LanguageSection;
