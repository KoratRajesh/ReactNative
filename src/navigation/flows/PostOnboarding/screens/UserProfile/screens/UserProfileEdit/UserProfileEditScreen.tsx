import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheetProvider, ScreenFrame, Toast } from '@components';
import { Card, Header, ProfileProgressBar } from './components';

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

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const goToSettingsScreen = () => {
    navigation.navigate('Settings');
  };

  // TODO: Move provider at the root entry point where all providers are defined.
  return (
    <ToastProvider toastComponent={Toast}>
      <BottomSheetProvider>
        <ScreenFrame>
          <View style={[styles.wrapper, wrapperStyle]}>
            <Header
              goToSettingsScreen={goToSettingsScreen}
              onBackPress={navigateToPreviousScreen}
            />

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
