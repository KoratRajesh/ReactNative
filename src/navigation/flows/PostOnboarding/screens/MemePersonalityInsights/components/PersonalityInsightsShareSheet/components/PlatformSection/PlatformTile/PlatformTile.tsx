import { Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { Show, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const IMAGE_MAP = {
  direct: require('@assets/images/meme-swipe-screen/direct.webp'),
  download: require('@assets/images/meme-swipe-screen/download.webp'),
  facebook: require('@assets/images/meme-swipe-screen/facebook.webp'),
  instagram: require('@assets/images/meme-swipe-screen/instagram.webp'),
  others: require('@assets/images/meme-swipe-screen/more.webp'),
  snapchat: require('@assets/images/meme-swipe-screen/ss.webp'),
  stories: require('@assets/images/meme-swipe-screen/instagram.webp'),
  text: require('@assets/images/meme-swipe-screen/text.webp'),
  twitter: require('@assets/images/meme-swipe-screen/twitter.webp'),
  whatsapp: require('@assets/images/meme-swipe-screen/whatsapp.webp'),
  copy: require('@assets/images/meme-swipe-screen/clipboard-icon.webp'),
};

const PlatformTile = ({ title, onPress, bookmarkChild }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <Show fallback={bookmarkChild} when={title.toLowerCase() !== 'bookmark'}>
        <FastImage
          source={IMAGE_MAP[title.toLowerCase()]}
          style={styles.icon}
        />
      </Show>
      <StyledText numberOfLines={1} style={styles.title} variant="c1-m">
        {title == 'Twitter' ? 'X' : title}
      </StyledText>
    </Pressable>
  );
};

export default PlatformTile;
