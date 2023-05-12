import { Pressable } from 'react-native';

import { Image } from 'expo-image';

import { StyledText } from '@components';

import styles from './styles';
import Props from './types';

const PlatformTile = ({ title, onPress }: Props) => {
  const imageMap = {
    instagram: require('@assets/images/share-modal/stories.png'),
    stories: require('@assets/images/share-modal/stories.png'),
    whatsapp: require('@assets/images/share-modal/whatsapp.png'),
    direct: require('@assets/images/share-modal/direct.png'),
    facebook: require('@assets/images/share-modal/facebook.png'),
    snapchat: require('@assets/images/share-modal/snapchat.png'),
    twitter: require('@assets/images/share-modal/twitter.png'),
    text: require('@assets/images/share-modal/text.png'),
    download: require('@assets/images/share-modal/download.png'),
    others: require('@assets/images/share-modal/more.png'),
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
