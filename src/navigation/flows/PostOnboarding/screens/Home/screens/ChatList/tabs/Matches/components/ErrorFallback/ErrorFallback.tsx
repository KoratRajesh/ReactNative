import { Image, View } from 'react-native';

import { Button, StyledText } from '@components';

import styles from './styles';

const ErrorFallback = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <Image
          source={require('@images/chat-list-screen/error-box.webp')}
          style={styles.image}
        />
        <StyledText style={styles.label} variant="b2-m">
          Server error ☹️{'\n'}Close & reopen the app if still not loading.
        </StyledText>
      </View>

      {/* TODO: Add press handler. */}
      <Button colorScheme="yellow" label="Retry" variant="primary" />
    </View>
  );
};

export default ErrorFallback;
