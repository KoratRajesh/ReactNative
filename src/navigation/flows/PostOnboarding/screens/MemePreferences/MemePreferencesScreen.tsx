import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CrossIcon,
  TopNavIconButton,
  OutlinedText,
  ScreenFrame,
  Toast,
} from '@components';
import {
  CategorySeedsSection,
  LanguageSeedsSection,
  SpecificSeedsSection,
  VibeSeedsSection,
} from './components';

import { ToastProvider } from '@providers';

import { dimensions } from '@foundation';
import styles from './styles';

import type { Props } from './types';
import { useState } from 'react';
import { useSwipeableContent } from '@hooks';

const MemeVibeScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(dimensions[12], top) };
  const listStyle = { paddingBottom: Math.max(dimensions[20], bottom) };
  const [isPreferenceChanged, setIsPreferenceChanged] = useState(false);
  const { refetch } = useSwipeableContent({
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      if (isPreferenceChanged) {
        refetch();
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
              <OutlinedText shadowVariant="sm" variant="h2-pro">
                Meme vibe
              </OutlinedText>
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
