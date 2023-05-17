import { Pressable } from 'react-native';

import { Image } from 'expo-image';

import { StyledText } from '@components';

import styles from './styles';
import Props from './types';

const PlatformTile = ({ title, onPress }: Props) => {
  const imageMap = {
    instagram: require('@assets/images/meme-swipe-screen/stories.webp'),
    stories: require('@assets/images/meme-swipe-screen/stories.webp'),
    whatsapp: require('@assets/images/meme-swipe-screen/whatsapp.webp'),
    direct: require('@assets/images/meme-swipe-screen/direct.webp'),
    facebook: require('@assets/images/meme-swipe-screen/facebook.webp'),
    snapchat: require('@assets/images/meme-swipe-screen/snapchat.webp'),
    twitter: require('@assets/images/meme-swipe-screen/twitter.webp'),
    text: require('@assets/images/meme-swipe-screen/text.webp'),
    download: require('@assets/images/meme-swipe-screen/download.webp'),
    others: require('@assets/images/meme-swipe-screen/more.webp'),
  };

  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <Image source={imageMap[title.toLowerCase()]} style={styles.icon} />

      <StyledText style={styles.title} variant="c1-m">
        {title}
      </StyledText>
    </Pressable>
  );
};

export default PlatformTile;
