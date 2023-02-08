import { Image } from 'react-native';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const ProfilePic = () => {
  const { data: profilePhotoUrl = '' } = useUserDetailsQuery({
    select: (userData) => userData.profilePhotoUrl,
    notifyOnChangeProps: ['data'],
  });

  return (
    <Image
      resizeMode="cover"
      source={{ uri: profilePhotoUrl }}
      style={styles.image}
    />
  );
};

export default ProfilePic;
