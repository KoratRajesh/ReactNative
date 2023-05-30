import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackWithShaftIcon, IconButton, ScreenFrame, Toast } from '@components';
import { Form } from './components';

import styles from './styles';
import { dimensions } from '@foundation';

import { ToastProvider } from '@providers';

import type { Props } from './types';
import { useCallback, useState } from 'react';
import { useBackHandler } from '@hooks';

const LoginScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(bottom, dimensions[6]),
    paddingTop: Math.max(top, dimensions[12]),
  };
  const [currentScreen, setCurrentScreen] = useState<'OTP' | 'PhoneNumber'>(
    'PhoneNumber'
  );

  const navigateToPreviousScreen = useCallback(() => {
    if (currentScreen === 'OTP') {
      setCurrentScreen('PhoneNumber');
      return true;
    } else {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
      return true;
    }
  }, [currentScreen, navigation]);

  useBackHandler(navigateToPreviousScreen);

  return (
    <ToastProvider toastComponent={Toast}>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          {/* Logo */}
          <View style={styles.header}>
            <IconButton
              icon={<BackWithShaftIcon size={dimensions[5]} />}
              onPress={navigateToPreviousScreen}
            />

            <View style={styles.logoWrapper}>
              <Image
                resizeMode="contain"
                source={require('@images/fue-screen/logo-new.webp')}
                style={styles.logoImage}
              />
            </View>

            <View style={styles.headerRightFiller} />
          </View>

          {/* Login Form */}
          <Form
            currentScreen={currentScreen}
            setCurrentScreen={setCurrentScreen}
          />
        </View>
      </ScreenFrame>
    </ToastProvider>
  );
};

export default LoginScreen;
