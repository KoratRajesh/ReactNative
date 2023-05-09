import { Image, View, BackHandler } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackWithShaftIcon, IconButton, ScreenFrame, Toast } from '@components';
import { Form } from './components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { useCallback, useEffect, useState } from 'react';
import { ToastProvider } from '@providers';

const LoginScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const [currentScreen, setCurrentScreen] = useState<'OTP' | 'PhoneNumber'>(
    'PhoneNumber'
  );
  const wrapperStyle = {
    paddingBottom: Math.max(bottom, dimensions[6]),
    paddingTop: Math.max(top, dimensions[12]),
  };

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

  useEffect(() => {
    BackHandler.addEventListener('hardwareBackPress', navigateToPreviousScreen);
    return () => {
      BackHandler.removeEventListener(
        'hardwareBackPress',
        navigateToPreviousScreen
      );
    };
  }, [navigateToPreviousScreen]);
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
                source={require('@images/common/logo.webp')}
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
