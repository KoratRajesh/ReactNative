import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  BaseButton,
  InnerShadowView,
  OutlinedText,
  ScreenFrame,
  StyledText,
} from '@components';
import { ContactsTile, LocationTile, NotificationsTile } from './components';

import { useFinishOnboardingHandler } from '../../providers';

import styles from './styles';
import { dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { useEffect } from 'react';

const PermissionsScreen = () => {
  const { bottom } = useSafeAreaInsets();

  const { refetch } = useUserDetailsQuery();

  useEffect(() => {
    refetch();
  }, [refetch]);

  const wrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const finishOnboarding = useFinishOnboardingHandler();

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <OutlinedText shadowVariant="lg" style={styles.title} variant="h2-pro">
          Get the most out of{'\n'}Schmooze
        </OutlinedText>
        <StyledText style={styles.description} variant="b1-m">
          Allow access to your data to help Schmooze provide a tailored
          experience
        </StyledText>

        {/* Wrapper to occupy the remaining screen space */}
        <View style={styles.innerWrapper}>
          <InnerShadowView style={styles.card}>
            <NotificationsTile />
            <View style={styles.divider} />
            <LocationTile />
            <View style={styles.divider} />
            <ContactsTile />
          </InnerShadowView>

          <BaseButton
            label="Start Schmoozing"
            onPress={() => {
              finishOnboarding();
              Haptics.selectionAsync();
            }}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PermissionsScreen;
