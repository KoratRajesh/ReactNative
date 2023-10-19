import { useState } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { EditIcon, IconButton } from '@components';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { uploadImageToCloudinary } from '@api';
import { obtainPicFromGallery } from '../../utils';

import styles from './styles';

const ProfilePic = () => {
  const { data: profilePic } = useUserDetailsQuery({
    select: (userData) => userData.userMedia[0],
    notifyOnChangeProps: ['data'],
  });
  const [localPicUrl, setLocalPicUrl] = useState<string | null>(null);

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: () => {
      showToast({
        label: 'Failed to save profile picture. Please try again later.',
        type: 'warning',
      });
    },
  });

  const updatePic = () =>
    obtainPicFromGallery({
      aspectRatio: 1,
      onImageSelect: async (image) => {
        setLocalPicUrl(image.path);

        // Upload image to cloudinary.
        const imageUrl = await uploadImageToCloudinary({
          type: 'USER_PIC',
          base64: `data:${
            image.mime.startsWith('image') ? 'image/png' : 'video/mp4'
          };base64,${image.data}`,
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
