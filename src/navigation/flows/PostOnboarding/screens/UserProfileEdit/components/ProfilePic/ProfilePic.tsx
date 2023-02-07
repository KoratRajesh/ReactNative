import { useState } from 'react';
import { Image, View } from 'react-native';

import { EditIcon, IconButton } from '@components';

import { useUserDetailsMutation, useUserDetailsPartialQuery } from '@hooks';

import { uploadImageToCloudinary } from '@api';
import { obtainPicFromGallery } from '../../utils';

import styles from './styles';

const ProfilePic = () => {
  const { data: picUrl } = useUserDetailsPartialQuery({
    select: (userData) => userData.profilePhotoUrl,
    notifyOnChangeProps: ['data'],
  });
  const [localPicUrl, setLocalPicUrl] = useState<string | null>(null);

  // TODO: Show snackbar on mutation failure.
  const { mutate } = useUserDetailsMutation();

  const updatePic = () =>
    obtainPicFromGallery({
      aspectRatio: 1,
      onImageSelect: async (image) => {
        setLocalPicUrl(image.path);

        // Upload image to cloudinary.
        const imageUrl = await uploadImageToCloudinary({
          type: 'USER_PIC',
          base64: `data:${image.mime};base64,${image.data}`,
        });

        mutate({ profilePhoto: imageUrl });
      },
    });

  return (
    <View style={styles.wrapper}>
      <Image source={{ uri: localPicUrl ?? picUrl }} style={styles.image} />

      <View style={styles.buttonWrapper}>
        <IconButton
          colorScheme="yellow"
          icon={<EditIcon />}
          size="md"
          onPress={updatePic}
        />
      </View>
    </View>
  );
};

export default ProfilePic;
