import { Image } from 'expo-image';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const ProfilePic = () => {
  const { data: profilePhoto } = useUserDetailsQuery({
    select: (userData) => userData.userMedia[0],
    notifyOnChangeProps: ['data'],
  });

  return (
    <Image
      contentFit="cover"
      source={profilePhoto?.photoUrl}
      style={styles.image}
    />
  );
};

export default ProfilePic;
