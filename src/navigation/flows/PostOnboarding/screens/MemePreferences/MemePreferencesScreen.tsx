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

import type { Props } from './types';
import { useState } from 'react';

import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';

const MemeVibeScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(dimensions[12], top) };
  const listStyle = { paddingBottom: Math.max(dimensions[20], bottom) };
  const [isPreferenceChanged, setIsPreferenceChanged] = useState(false);

  // const specificSeedsSectionRef = useRef(null);
  // const languageSeedsSectionRef = useRef(null);
  // const categorySeedsSectionRef = useRef(null);
  // const vibeSeedsSectionRef = useRef(null);

  const queryClient = useQueryClient();
  // const { refetch } = useSwipeableContent({
  //   refetchOnWindowFocus: false,
  //   refetchOnMount: false,
  // });

  const navigateToPreviousScreen = () => {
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
        // refetch();
      }
      navigation.goBack();
    }
  };

  return (
    <ToastProvider toastComponent={Toast}>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerRow}>
            <View style={styles.title}>
              <TopNavIconButton
                icon={<CrossIcon size={dimensions[4]} />}
                size="md"
                onPress={navigateToPreviousScreen}
              />
              <OutlinedText variant="h2-pro">Meme vibe</OutlinedText>
            </View>
          </View>

          <ScrollView contentContainerStyle={[styles.list, listStyle]}>
            <VibeSeedsSection setIsPreferenceChanged={setIsPreferenceChanged} />
            <SpecificSeedsSection
              setIsPreferenceChanged={setIsPreferenceChanged}
            />
            <LanguageSeedsSection
              setIsPreferenceChanged={setIsPreferenceChanged}
            />
            <CategorySeedsSection
              setIsPreferenceChanged={setIsPreferenceChanged}
            />
          </ScrollView>
        </View>
      </ScreenFrame>
    </ToastProvider>
  );
};

export default MemeVibeScreen;
