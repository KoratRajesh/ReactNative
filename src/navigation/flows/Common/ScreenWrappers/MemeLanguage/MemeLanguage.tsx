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

  const { setSuccessStatus, getFailedKeysWithValues } =
    useOnboardingStepsCompletion();
  const { mutate } = useUserDetailsMutation({});
  const { isLoading: isSavingSeeds, mutate: seedMutate } = useMemeSeedsMutation(
    {
      onSuccess: () => {
        if (flow === 'onboarding') {
          setSuccessStatus('memeLanguage');
        }
        onMutateSuccess();
      },
    }
  );

  const categorySectionRef = useRef<SectionRef>(null);
  const languageSectionRef = useRef<SectionRef>(null);
  const saveMemeSeeds = () => {
    const selectedCategorySeeds =
      categorySectionRef.current?.getSelectedSeeds();
    const selectedLanguageSeeds =
      languageSectionRef.current?.getSelectedSeeds();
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
      if (flow === 'onboarding') {
        uploadObj['onboardingStatus'] = 'MEMELANGUAGE';
        uploadObj['isOnboarding'] = true;
        Object.assign(uploadObj, getFailedKeysWithValues('memeLanguage'));
      }
      mutate(uploadObj);
      seedMutate({
        language_seeds: languageSeedIds,
        filter_seeds: filterSeedIds,
        meme_vibe_seeds: [],
      });
      onMutateSuccess();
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
