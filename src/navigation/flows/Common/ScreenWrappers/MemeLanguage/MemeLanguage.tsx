import { useRef } from 'react';
import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BaseButton, ScreenFrame, StyledText } from '@components';
import { dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  useMemeSeedsMutation,
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
} from '@hooks';

import { ProfileProgressBar } from '@navigation/flows/Onboarding/components';

import { CategorySection, LanguageSection } from './components';
import styles from './styles';
import { Props, SectionRef } from './types';

const MemeLanguage = ({ onMutateSuccess, flow }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };

  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const successCounter = useRef(0);
  const handleSuccess = () => {
    successCounter.current += 1;
    if (successCounter.current === 2) {
      if (flow === 'onboarding') {
        setSuccessStatus('memeLanguage');
      }
      onMutateSuccess();
    }
  };
  const { mutate } = useUserDetailsMutation({
    onSuccess: handleSuccess,
  });
  const { isLoading: isSavingSeeds, mutate: seedMutate } = useMemeSeedsMutation(
    { onSuccess: handleSuccess }
  );

  const categorySectionRef = useRef<SectionRef>(null);
  const languageSectionRef = useRef<SectionRef>(null);
  const saveMemeSeeds = () => {
    const selectedCategorySeeds =
      categorySectionRef.current?.getSelectedSeeds();
    const selectedLanguageSeeds =
      languageSectionRef.current?.getSelectedSeeds();
    const isDark = selectedCategorySeeds?.some(
      (item) => item.tagName.toLowerCase() === 'dark'
    );
    const isNsfw = selectedCategorySeeds?.some(
      (item) => item.tagName.toLowerCase() === 'nsfw'
    );
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingMemeVibe,
      eventName: 'Filters & languages',
      properties: {
        languages_selected: selectedLanguageSeeds?.length ?? 0,
        whether_selected_dark: isDark,
        whether_selected_nsfw: isNsfw,
      },
    });
    AnalyticsManager.logEvent({
      eventName: 'Language Seeds',
      eventType: EventEnum.OnboardingMemeVibe,
      properties: {
        tags: selectedLanguageSeeds?.map((seed) => seed.tagId),
      },
    });
    AnalyticsManager.logEvent({
      eventName: 'DARK/NSFW Seeds',
      eventType: EventEnum.OnboardingMemeVibe,
      properties: {
        tags: selectedCategorySeeds?.map((seed) => seed.tagId),
      },
    });

    if (selectedCategorySeeds || selectedLanguageSeeds) {
      const languageSeedIds: number[] =
        selectedLanguageSeeds?.map((seed) => seed.tagId) || [];
      const filterSeedIds: number[] =
        selectedCategorySeeds?.map((seed) => seed.tagId) || [];
      const uploadObj = {};
      let storesIDs: number[] = [];
      if (flow === 'onboarding') {
        const failedKeysWithValues = getFailedKeysWithValues('memeLanguage');
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { memeVibe, memeLanguage, ...updatedFailedKeysWithValues } =
          failedKeysWithValues;
        const failedIds = failedKeysWithValues['memeVibeIds'];
        storesIDs =
          Array.isArray(failedIds) &&
          failedIds.every((item) => typeof item === 'number')
            ? failedIds
            : [];
        storeStepStatusLocally('memeLanguage', {
          memeVibeIds: storesIDs,
          memeFilterIds: filterSeedIds,
          memeLanguageIds: languageSeedIds,
        });
        uploadObj['onboardingStatus'] = 'MEMELANGUAGE';
        uploadObj['isOnboarding'] = true;
        Object.assign(uploadObj, updatedFailedKeysWithValues);
      }
      if (storesIDs.length > 4 && languageSeedIds.length > 0) {
        mutate(uploadObj);
        seedMutate({
          language_seeds: languageSeedIds,
          filter_seeds: filterSeedIds,
          meme_vibe_seeds: storesIDs,
        });
      }
    }
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <ProfileProgressBar progress={10} />

          <View style={styles.header}>
            <StyledText variant="h3">🌐 Filter your meme feed</StyledText>
            <StyledText style={styles.headerDescription} variant="b2-m">
              Help us show memes as per your preferences
            </StyledText>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          <CategorySection ref={categorySectionRef} />
          <LanguageSection ref={languageSectionRef} />
        </ScrollView>
      </View>
      <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
        <BaseButton
          isLoading={isSavingSeeds}
          label="Continue"
          onPress={saveMemeSeeds}
        />
      </View>
    </ScreenFrame>
  );
};

export default MemeLanguage;
