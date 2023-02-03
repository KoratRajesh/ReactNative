import { useState } from 'react';
import { Image, View } from 'react-native';

import { EditIcon, IconButton } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

import { getImageFromGallery, Logger } from '@utils';
import { uploadImageToCloudinary } from '@api';

import styles from './styles';

const ProfilePic = () => {
  /**
   * TODO: Think of just taking the initial data from query somehow & unsubscribe to query
   * updates.
   */
  const { data: picUrl } = useUserDetailsPartialQuery({
    select: (userData) => userData.profilePhotoUrl,
    notifyOnChangeProps: ['data'],
  });
  const [localPicUrl, setLocalPicUrl] = useState<string | null>(null);

  const updatePic = async () => {
    try {
      const image = await getImageFromGallery({
        cropperOptions: { freeStyleCropEnabled: false },
      });

      setLocalPicUrl(image.path);

      // Upload image to cloudinary.
      const imageUrl = await uploadImageToCloudinary({
        type: 'USER_PIC',
        base64: `data:${image.mime};base64,${image.data}`,
      });

      // TODO: Update on server.
      console.log(imageUrl);
    } catch (error) {
      Logger.error({ error });
    }
  };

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
