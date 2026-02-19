import { useRef } from 'react';
import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton, ScreenFrame, StyledText } from '@components';
import { dimensions } from '@foundation';
import {
  useMemeSeedsMutation,
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import { ProfileProgressBar } from '@navigation/flows/Onboarding/components';

import { CategorySection, LanguageSection } from './components';
import styles from './styles';
import { Props, SectionRef } from './types';

const MemeLanguage = ({ onMutateSuccess, flow }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const buttonWrapperStyle = { paddingBottom: bottom + dimensions[4] };
  const { data: userData } = useUserDetailsQuery();

  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const successCounter = useRef(0);
  const handleSuccess = () => {
    if (!successCounter) {
      return;
    }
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
    if (selectedCategorySeeds || selectedLanguageSeeds) {
      const languageSeedIds: number[] =
        selectedLanguageSeeds?.map((seed) => seed.tagId) || [];
      const filterSeedIds: number[] =
        selectedCategorySeeds?.map((seed) => seed.tagId) || [];
      if (flow === 'onboarding') {
        const uploadObj = {};
        let storesIDs: number[] = [];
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
          <ProfileProgressBar
            flowName={userData?.flowName}
            stepName="MemeLanguage"
          />

          <View style={styles.header}>
            <StyledText variant="h2">Filter your meme feed</StyledText>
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
        <PrimaryButton
          isLoading={isSavingSeeds}
          label="Continue"
          onPress={saveMemeSeeds}
        />
      </View>
    </ScreenFrame>
  );
};

export default MemeLanguage;
