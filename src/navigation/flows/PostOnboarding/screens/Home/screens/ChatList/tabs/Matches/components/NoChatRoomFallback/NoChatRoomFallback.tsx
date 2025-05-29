import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import styles from './styles';
import { StyledText } from '@components';

const NoChatRoomFallback = () => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@images/chat-list-screen/chat-new.webp')}
        style={styles.chatNewImage}
      />
      <StyledText style={styles.text} variant="b2-m">
        No conversations right now 👀
      </StyledText>
    </View>
  );
};

export default NoChatRoomFallback;
