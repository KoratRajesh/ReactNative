import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import styles from './styles';
import { StyledText } from '@components';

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
          height: 108,
          aspectRatio: 5,
          alignSelf: 'center',
        }}
      />
      <StyledText style={styles.text} variant="b2-m">
        Swipe memes to see compatible profiles. It’s a match if you both
        Schmooze!
      </StyledText>
    </View>
  );
};

export default NoChatRoomFallback;
