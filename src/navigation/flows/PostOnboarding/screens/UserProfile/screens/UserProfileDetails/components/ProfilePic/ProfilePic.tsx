import FastImage from 'react-native-fast-image';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const ProfilePic = () => {
  const { data: profilePhoto } = useUserDetailsQuery({
    select: (userData) => userData.userMedia[0],
    notifyOnChangeProps: ['data'],
  });

  return (
    <FastImage
      resizeMode="cover"
      source={{ uri: profilePhoto?.photoUrl }}
      style={styles.image}
    />
  );
};

export default ProfilePic;
