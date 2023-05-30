import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BackWithShaftIcon,
  BottomSheetProvider,
  IconButton,
  OutlinedText,
  PreferenceIcon,
  ScreenFrame,
  Toast,
} from '@components';
import { Card, ProfileProgressBar } from './components';

import { ToastProvider } from '@providers';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const UserProfileEditScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
  };

  const navigateToSettingsScreen = () => navigation.navigate('Settings');
  const navigateToPreviousScreen = () => {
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
              <IconButton
                icon={<BackWithShaftIcon size={dimensions[4]} />}
                size="md"
                onPress={navigateToPreviousScreen}
              />
              <OutlinedText shadowVariant="sm" variant="h2-pro">
                Edit Profile
              </OutlinedText>

              <IconButton
                icon={<PreferenceIcon size={dimensions[3.5]} />}
                size="md"
                onPress={navigateToSettingsScreen}
              />
            </View>

            <View style={styles.innerWrapper}>
              <ProfileProgressBar />
              <Card />
            </View>
          </View>
        </ScreenFrame>
      </BottomSheetProvider>
    </ToastProvider>
  );
};

export default UserProfileEditScreen;
