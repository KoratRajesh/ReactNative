import { View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';

import styles from './styles';

import type { Props } from './types';

const DUMMY_PROFILE_URL =
  'https://res.cloudinary.com/schmooze/image/upload/v1655028899/Profile_Pics/emma.webp';

const LockedAvatar = ({ imageUrl }: Props) => {
  return (
    <View style={styles.lockedAvatarWrapper}>
      <ExpoImage
        blurRadius={imageUrl ? 130 : 15}
        contentFit="cover"
        contentPosition="center"
        source={imageUrl ?? DUMMY_PROFILE_URL}
        style={styles.lockedAvatar}
      />
    </View>
  );
};

export default LockedAvatar;
