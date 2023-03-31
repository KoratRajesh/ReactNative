import { Image, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { Button, StyledText } from '@components';

import styles from './styles';

import type { ChatListScreenNavigationProp } from '../../../../types';

const NoChatRoomFallback = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const navigateToMemesTab = () => navigation.navigate('MemeSwipe');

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

      <Button
        colorScheme="yellow"
        label="Swipe Memes"
        variant="primary"
        onPress={navigateToMemesTab}
      />
    </View>
  );
};

export default NoChatRoomFallback;
