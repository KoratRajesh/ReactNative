import { useUserDetailsQuery } from '@hooks';
import { View, Image } from 'react-native';
import styles from './styles';

const UserPhotoNAppLogoRow = () => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });

  return (
    <View style={styles.avatarRow}>
      <Image
        resizeMode="cover"
        source={{ uri: userMedia?.[0]?.photoUrl ?? '' }}
        style={styles.avatar1}
      />
      <Image
        resizeMode="cover"
        source={require('@images/meme-personality-insights/pi-app-logo.webp')}
        style={styles.avatar2}
      />
    </View>
  );
};

export default UserPhotoNAppLogoRow;
