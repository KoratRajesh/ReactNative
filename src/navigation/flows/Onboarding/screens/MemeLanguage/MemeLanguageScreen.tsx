import { useRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategorySection, LanguageSection } from './components';
import { ProfileProgressBar } from '../../components';
import { BaseButton, ScreenFrame, StyledText } from '@components';

import { useUserDetailsMutation, useFetchInitData } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props, SectionRef } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const MemeLanguageScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };

  const { isLoading: isSavingSeeds, mutate } = useUserDetailsMutation({
    onSuccess: () => navigation.navigate('MemePreferenceResults'),
  });

  const { data: autoFillLanguages } = useFetchInitData({
    select: (data) => data.autoFillLanguages,
  });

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
        tags: selectedLanguageSeeds?.map((seed) => seed.id),
      },
    });
    AnalyticsManager.logEvent({
      eventName: 'DARK/NSFW Seeds',
      eventType: EventEnum.OnboardingMemeVibe,
      properties: {
        tags: selectedCategorySeeds?.map((seed) => seed.id),
      },
    });

    if (selectedCategorySeeds || selectedLanguageSeeds) {
      mutate({
        memeCategoryItems: selectedCategorySeeds ?? undefined,
        memeLanguageItems: selectedLanguageSeeds ?? undefined,
        languages:
          selectedLanguageSeeds && autoFillLanguages
            ? selectedLanguageSeeds.map((seed) => seed.serverName)
            : [],
      });
    }
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <ProfileProgressBar />

          <View style={styles.header}>
            <StyledText variant="h3">🌐 Filter your meme feed</StyledText>
            <StyledText style={styles.headerDescription} variant="b2-m">
              Help us curate meme library beyond english
            </StyledText>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          <CategorySection ref={categorySectionRef} />
          <LanguageSection ref={languageSectionRef} />
        </ScrollView>

        <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <BaseButton
            isLoading={isSavingSeeds}
            label="Continue"
            onPress={saveMemeSeeds}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default MemeLanguageScreen;
