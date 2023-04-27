import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import {
  Button,
  OutlinedText,
  Show,
  StyledText,
  WavyBottomSheet,
} from '@components';
import SectionWithDivider from '../SectionWithDivider';

import {
  MemeSeedsCollectionItem,
  useMemeSeedsQuery,
  useUserDetailsMutation,
} from '@hooks';

import { dimensions } from '@foundation';
import styles from './styles';

import type { MemeSeed } from '@types';
import type { Props } from './types';

const MAX_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMaxCount;

type Seed = MemeSeedsCollectionItem['seedList'][0];

const Form = ({ onSubmit }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const bottomSheetStyle = {
    paddingBottom: Math.max(bottom, dimensions[6]),
    paddingTop: dimensions[7],
  };

  const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
    seeds: new Map<number, Seed>(),
  }));
  const { seeds: selectedSeeds } = selectedSeedsData;

  const {
    data: memeSeedCollections,
    isLoading,
    isFetching,
  } = useMemeSeedsQuery();
  const renderedSections = memeSeedCollections?.map(({ seedList, title }) => {
    const toggleSeed = (seed: Seed) => {
      setSelectedSeedsData(({ seeds }) => {
        if (seeds.has(seed.id)) {
          seeds.delete(seed.id);
        } else if (selectedSeeds.size < MAX_MEME_VIBE_SELECTIONS) {
          seeds.set(seed.id, seed);
        }

        return { seeds };
      });
    };

    return (
      <SectionWithDivider
        key={title}
        seedList={seedList}
        selectedSeedList={selectedSeeds}
        title={title}
        onToggle={toggleSeed}
      />
    );
  });

  const { isLoading: isSavingSeeds, mutate } = useUserDetailsMutation();
  const submitHandler = () => {
    const parsedSelectedSeeds: Array<MemeSeed> = [];
    selectedSeeds.forEach((seed) => {
      parsedSelectedSeeds.push({
        id: seed.id,
        name: seed.name,
      });
    });

    mutate({ memeSeedItems: parsedSelectedSeeds }, { onSuccess: onSubmit });
  };

  const isBottomSheetVisible = !(isLoading || isFetching);
  const selectedSeedsCount = selectedSeeds.size;
  const hasSelectedNoSeeds = selectedSeedsCount === 0;

  return (
    <>
      <View style={styles.wrapper}>
        <OutlinedText
          shadowVariant="lg"
          style={styles.cardTitle}
          variant="h2-pro"
        >
          #MyMemevibe
        </OutlinedText>
        <View style={styles.selectionTextSection}>
          <StyledText style={styles.selectionTextTitle} variant="b1-m">
            Selected {selectedSeedsCount} of {MAX_MEME_VIBE_SELECTIONS}
          </StyledText>
          <StyledText style={styles.selectionTextDescription} variant="b2-m">
            Select topics to see memes tailored to your interests
          </StyledText>
        </View>

        <View style={styles.sectionsWrapper}>{renderedSections}</View>
      </View>
      <WavyBottomSheet
        isVisible={isBottomSheetVisible}
        style={bottomSheetStyle}
      >
        <Show
          when={hasSelectedNoSeeds}
          fallback={
            <Button
              colorScheme="purple"
              isLoading={isSavingSeeds}
              label="Let's go"
              variant="primary"
              onPress={submitHandler}
            />
          }
        >
          <Button
            colorScheme="white"
            isLoading={isSavingSeeds}
            label="Skip for now"
            testID="Onboarding-ProfileForm-Form-MemeVibeSkipButton"
            variant="secondary"
            onPress={submitHandler}
          />
        </Show>
      </WavyBottomSheet>
    </>
  );
};

export default Form;
