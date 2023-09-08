import { Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const IMAGE_MAP = {
  direct: require('@assets/images/meme-swipe-screen/direct.webp'),
  download: require('@assets/images/meme-swipe-screen/download.webp'),
  facebook: require('@assets/images/meme-swipe-screen/facebook.webp'),
  instagram: require('@assets/images/meme-swipe-screen/instagram.webp'),
  others: require('@assets/images/meme-swipe-screen/more.webp'),
  snapchat: require('@assets/images/meme-swipe-screen/snapchat.webp'),
  stories: require('@assets/images/meme-swipe-screen/instagram.webp'),
  text: require('@assets/images/meme-swipe-screen/text.webp'),
  twitter: require('@assets/images/meme-swipe-screen/twitter.webp'),
  whatsapp: require('@assets/images/meme-swipe-screen/whatsapp.webp'),
};

const PlatformTile = ({ title, onPress }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <FastImage source={IMAGE_MAP[title.toLowerCase()]} style={styles.icon} />
      <StyledText style={styles.title} variant="c1-m">
        {title}
      </StyledText>
    </Pressable>
  );
};

export default PlatformTile;
