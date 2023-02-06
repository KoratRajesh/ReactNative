import { Image } from 'react-native';

import { useUserDetailsPartialQuery } from '@hooks';

import styles from './styles';

const ProfilePic = () => {
  const { data: profilePhotoUrl = '' } = useUserDetailsPartialQuery({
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
