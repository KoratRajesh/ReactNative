import { useUserDetailsQuery } from '@hooks';
import { View, Image } from 'react-native';
import styles from './styles';
import { Props } from './types';

const UserPhotoNAppLogoRow = ({ size = 60 }: Props) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });

  return (
    <View style={styles.avatarRow}>
      <Image
        resizeMode="cover"
        source={{ uri: userMedia?.[0]?.photoUrl ?? '' }}
        style={[styles.avatar1, { height: size + 3, width: size + 3 }]}
      />
      <Image
        resizeMode="cover"
        source={require('@images/meme-personality-insights/pi-app-logo.webp')}
        style={[styles.avatar2, { height: size, width: size }]}
      />
    </View>
  );
};

export default UserPhotoNAppLogoRow;
