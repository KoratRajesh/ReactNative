import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BottomSheetProvider,
  CrossIcon,
  TopNavIconButton,
  PreferenceIcon,
  ScreenFrame,
  StyledText,
  Toast,
} from '@components';
import { Card } from './components';

import { ToastProvider } from '@providers';

import styles from './styles';
import { dimensions, colors } from '@foundation';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const UserProfileEditScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: 0,
    paddingTop: Math.max(top, dimensions[14]),
  };

  const navigateToSettingsScreen = () => navigation.navigate('Settings');
  const navigateToPreviousScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Cross Button',
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  // TODO: Move provider at the root entry point where all providers are defined.
  return (
    <ToastProvider toastComponent={Toast}>
      <BottomSheetProvider>
        <ScreenFrame>
          <View style={[styles.wrapper, wrapperStyle]}>
            <View style={styles.headerWrapper}>
              <TopNavIconButton
                size="md"
                icon={
                  <CrossIcon color={colors.blueTypo} size={dimensions[4]} />
                }
                onPress={navigateToPreviousScreen}
              />
              <StyledText variant="h2">Edit Profile</StyledText>

              <TopNavIconButton
                size="md"
                icon={
                  <PreferenceIcon
                    color={colors.blueTypo}
                    size={dimensions[3.5]}
                  />
                }
                onPress={navigateToSettingsScreen}
              />
            </View>

            <View style={styles.innerWrapper}>
              {/* <ProfileProgressBar /> */}
              <Card />
            </View>
          </View>
        </ScreenFrame>
      </BottomSheetProvider>
    </ToastProvider>
  );
};

export default UserProfileEditScreen;
