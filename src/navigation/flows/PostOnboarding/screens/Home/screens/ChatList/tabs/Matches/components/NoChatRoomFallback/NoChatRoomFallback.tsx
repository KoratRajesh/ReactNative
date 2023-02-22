import { Image, View } from 'react-native';

import { Button, StyledText } from '@components';

import styles from './styles';

const NoChatRoomFallback = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <Image
          source={require('@images/chat-list-screen/meme-swipe.webp')}
          style={styles.image}
        />
        <StyledText style={styles.label} variant="b2-m">
          Swipe memes to reveal matches. Chat room will be created when both
          schmooze.
        </StyledText>
      </View>

      {/* TODO: Add press handler. */}
      <Button colorScheme="yellow" label="Swipe Memes" variant="primary" />
    </View>
  );
};

export default NoChatRoomFallback;
