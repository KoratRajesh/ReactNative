import { Image } from 'expo-image';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const ProfilePic = () => {
  const { data: profilePhotoUrl = '' } = useUserDetailsQuery({
    select: (userData) => userData.profilePhotoUrl,
    notifyOnChangeProps: ['data'],
  });

  return (
    <Image contentFit="cover" source={profilePhotoUrl} style={styles.image} />
  );
};

export default ProfilePic;
