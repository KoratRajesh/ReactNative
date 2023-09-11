import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import styles from './styles';

const NoChatRoomFallback = () => {
  return (
    <View style={styles.wrapper}>
      {/* <View style={styles.contentWrapper}>
        <FastImage
          source={require('@images/chat-list-screen/meme-swipe.webp')}
          style={styles.image}
        />
        <StyledText style={styles.label} variant="b2-m">
          Swipe memes to reveal matches. Chat room will be created when both
          schmooze.
        </StyledText>
      </View> */}
      <FastImage
        resizeMode="contain"
        source={require('@images/chat-list-screen/loading.webp')}
        style={{
          width: '100%',
          height: 140,
        }}
      />
    </View>
  );
};

export default NoChatRoomFallback;
