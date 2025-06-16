import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { BaseButton, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const ErrorFallback = ({ onRetryPress }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <FastImage
          source={require('@images/chat-list-screen/error-box.webp')}
          style={styles.image}
        />
        <StyledText style={styles.label} variant="b2-m">
          Server error ☹️{'\n'}Close & reopen the app if still not loading.
        </StyledText>
      </View>

      {/* TODO: Add press handler. */}
      <BaseButton label="Retry" onPress={onRetryPress} />
    </View>
  );
};

export default ErrorFallback;
