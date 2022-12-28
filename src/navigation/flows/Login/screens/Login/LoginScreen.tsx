import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Stack } from '@components';
import { Form } from './components';

import styles from './styles';
import { dimensions } from '@foundation';

const LoginScreen = () => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(bottom, dimensions[6]),
    paddingTop: Math.max(top, dimensions[12]),
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <Stack gap={dimensions[7]} style={styles.innerWrapper}>
        {/* Logo */}
        <View style={styles.logoWrapper}>
          <Image
            resizeMode="contain"
            source={require('@images/common/logo.webp')}
            style={styles.logoImage}
          />
        </View>

        {/* Login Form */}
        <Form />
      </Stack>
    </View>
  );
};

export { LoginScreen };
