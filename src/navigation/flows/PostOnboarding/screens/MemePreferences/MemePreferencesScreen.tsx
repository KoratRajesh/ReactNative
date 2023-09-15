import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CrossIcon,
  TopNavIconButton,
  ScreenFrame,
  Toast,
  OutlinedText,
} from '@components';
import {
  LanguageSeedsSection,
  SpecificSeedsSection,
  CategorySeedsSection,
  VibeSeedsSection,
} from './components';

import { ToastProvider, useQueryClient } from '@providers';
import { dimensions } from '@foundation';

import styles from './styles';

import type { Props, SeedRef } from './types';
import { useRef, useState } from 'react';

import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
import { MemeSeed } from '@types';
import RNToast from 'react-native-toast-message';

const MemeVibeScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(dimensions[12], top) };
  const listStyle = { paddingBottom: Math.max(dimensions[20], bottom) };
  const [isPreferenceChanged, setIsPreferenceChanged] = useState(false);

  const specificSeedsSectionRef = useRef<SeedRef>(null);
  const languageSeedsSectionRef = useRef<SeedRef>(null);
  const categorySeedsSectionRef = useRef<SeedRef>(null);
  const vibeSeedsSectionRef = useRef<SeedRef>(null);

  const queryClient = useQueryClient();

  const navigateToPreviousScreen = () => {
    const selectedVibeSeeds =
      vibeSeedsSectionRef.current?.getSelectedSeeds() as Map<number, MemeSeed>;
    if (selectedVibeSeeds.size < 3) {
      RNToast.show({
        text1: 'Please select at least 3 topics',
        type: 'error',
        position: 'bottom',
      });
      return;
    }
    if (navigation.canGoBack()) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeVibe,
        eventName: 'Back Button',
        properties: {
          isPreferenceChanged,
        },
      });
      if (isPreferenceChanged) {
        queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
        queryClient.invalidateQueries({
          queryKey: QueryKeyGenerator.SwipeableMemes(),
        });
      }
      navigation.goBack();
    }
  };

  return (
    <ToastProvider toastComponent={Toast}>
      <ScreenFrame screenName="Memevibe screen">
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerRow}>
            <View style={styles.title}>
              <TopNavIconButton
                icon={<CrossIcon size={dimensions[5]} />}
                size="md"
                onPress={navigateToPreviousScreen}
              />
              <OutlinedText variant="h2-pro">Meme vibe</OutlinedText>
            </View>
          </View>

          <ScrollView contentContainerStyle={[styles.list, listStyle]}>
            <VibeSeedsSection
              ref={vibeSeedsSectionRef}
              setIsPreferenceChanged={setIsPreferenceChanged}
            />
            <SpecificSeedsSection
              ref={specificSeedsSectionRef}
              setIsPreferenceChanged={setIsPreferenceChanged}
            />
            <LanguageSeedsSection
              ref={languageSeedsSectionRef}
              setIsPreferenceChanged={setIsPreferenceChanged}
            />
            <CategorySeedsSection
              ref={categorySeedsSectionRef}
              setIsPreferenceChanged={setIsPreferenceChanged}
            />
          </ScrollView>
        </View>
      </ScreenFrame>
    </ToastProvider>
  );
};

export default MemeVibeScreen;
