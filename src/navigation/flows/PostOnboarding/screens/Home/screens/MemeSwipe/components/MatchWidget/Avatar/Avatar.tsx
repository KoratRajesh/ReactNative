import { Image, View } from 'react-native';

import styles from './styles';

import type { Props } from './types';
import { useAppAssets } from '@hooks';

const Avatar = ({ imageUrl, isBlurred = false }: Props) => {
  const { data: avatar } = useAppAssets({
    select: (data) => data.other['emma-dummy-profile'],
  });
  ///TODO blur Avatar
  return (
    <View style={styles.avatarWrapper}>
      <Image
        blurRadius={isBlurred ? (imageUrl ? 20 : 15) : 0}
        resizeMode="cover"
        source={{ uri: imageUrl ?? avatar }}
        style={styles.avatar}
      />
    </View>
  );
};

export default Avatar;
