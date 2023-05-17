import { Pressable } from 'react-native';

import { Image } from 'expo-image';

import { StyledText } from '@components';

import styles from './styles';
import Props from './types';

const PlatformTile = ({ title, onPress }: Props) => {
  const imageMap = {
    instagram: require('@assets/images/share-modal/stories.webp'),
    stories: require('@assets/images/share-modal/stories.webp'),
    whatsapp: require('@assets/images/share-modal/whatsapp.webp'),
    direct: require('@assets/images/share-modal/direct.webp'),
    facebook: require('@assets/images/share-modal/facebook.webp'),
    snapchat: require('@assets/images/share-modal/snapchat.webp'),
    twitter: require('@assets/images/share-modal/twitter.webp'),
    text: require('@assets/images/share-modal/text.webp'),
    download: require('@assets/images/share-modal/download.webp'),
    others: require('@assets/images/share-modal/more.webp'),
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
