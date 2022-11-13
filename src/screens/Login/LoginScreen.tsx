import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Stack } from '@components';
import { Form } from './components';

import styles from './styles';
import { dimensions } from '@foundation';

const LoginScreen = () => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(dimensions[12], top),
  };

  return (
    <Stack gap={dimensions[7]} style={{ ...styles.wrapper, ...wrapperStyle }}>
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
  );
};

export { LoginScreen };
