import { Image, View } from 'react-native';

import styles from './styles';

import type { Props } from './types';

const DUMMY_PROFILE_URL =
  'https://vormir.schmooze.tech/app-assets/other/emma-dummy-profile.webp';

const Avatar = ({ imageUrl, isBlurred = false }: Props) => {
  ///TODO blur Avatar
  return (
    <View style={styles.avatarWrapper}>
      <Image
        blurRadius={isBlurred ? (imageUrl ? 50 : 15) : 0}
        resizeMode="cover"
        source={{ uri: imageUrl ?? DUMMY_PROFILE_URL }}
        style={styles.avatar}
      />
    </View>
  );
};

export default Avatar;
