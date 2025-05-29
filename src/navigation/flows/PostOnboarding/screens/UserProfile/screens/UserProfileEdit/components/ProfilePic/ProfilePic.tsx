import { useState } from 'react';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { EditIcon, IconButton } from '@components';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { uploadImageToS3 } from '@api';
import { obtainPicFromGallery } from '../../utils';

import styles from './styles';
import Toast from 'react-native-toast-message';

const ProfilePic = () => {
  const { data: profilePic } = useUserDetailsQuery({
    select: (userData) => userData.userMedia[0],
    notifyOnChangeProps: ['data'],
  });
  const [localPicUrl, setLocalPicUrl] = useState<string | null>(null);

  const { mutate } = useUserDetailsMutation({
    onError: () => {
      Toast.show({
        text1: 'Failed to save profile picture. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const updatePic = () =>
    obtainPicFromGallery({
      aspectRatio: 1,
      onImageSelect: async (image) => {
        setLocalPicUrl(image.path);

        // Upload image to s3.
        const imageUrl = await uploadImageToS3({
          type: 'USER_PIC',
          filePath: image.path,
        });

        mutate({ profilePhoto: imageUrl?.url ?? '' });
      },
    });

  return (
    <View style={styles.wrapper}>
      <FastImage
        source={{ uri: localPicUrl ?? profilePic?.photoUrl }}
        style={styles.image}
      />

      <View style={styles.buttonWrapper}>
        <IconButton
          colorScheme="green"
          icon={<EditIcon />}
          size="md"
          onPress={updatePic}
        />
      </View>
    </View>
  );
};

export default ProfilePic;
