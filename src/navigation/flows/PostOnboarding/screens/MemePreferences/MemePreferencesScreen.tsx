import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CrossIcon,
  IconButton,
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

const MemeVibeScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(dimensions[12], top) };
  const listStyle = { paddingBottom: Math.max(dimensions[20], bottom) };

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ToastProvider toastComponent={Toast}>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerRow}>
            <View style={styles.title}>
              <IconButton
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
            <VibeSeedsSection />
            <SpecificSeedsSection />
            <LanguageSeedsSection />
            <CategorySeedsSection />
          </ScrollView>
        </View>
      </ScreenFrame>
    </ToastProvider>
  );
};

export default MemeVibeScreen;
