import { View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';

import styles from './styles';

import type { Props } from './types';

const DUMMY_PROFILE_URL =
  'https://res.cloudinary.com/schmooze/image/upload/v1655028899/Profile_Pics/emma.webp';

const Avatar = ({ imageUrl, isBlurred = false }: Props) => {
  return (
    <View style={styles.avatarWrapper}>
      <ExpoImage
        blurRadius={isBlurred ? (imageUrl ? 130 : 15) : 0}
        contentFit="cover"
        contentPosition="center"
        source={imageUrl ?? DUMMY_PROFILE_URL}
        style={styles.avatar}
      />
    </View>
  );
};

export default Avatar;
