import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheetProvider, ScreenFrame, Stack, Toast } from '@components';
import { Card, Header, ProfileProgressBar } from './components';

import { ToastProvider } from '@providers';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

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

  return (
    <ToastProvider toastComponent={Toast}>
      <BottomSheetProvider>
        <ScreenFrame>
          <Stack
            gap={dimensions[5]}
            style={{ ...styles.wrapper, ...wrapperStyle }}
          >
            <Header onBackPress={navigateToPreviousScreen} />

            <Stack gap={dimensions[4]} style={styles.innerWrapper}>
              <ProfileProgressBar />
              <Card />
            </Stack>
          </Stack>
        </ScreenFrame>
      </BottomSheetProvider>
    </ToastProvider>
  );
};

export default UserProfileEditScreen;
