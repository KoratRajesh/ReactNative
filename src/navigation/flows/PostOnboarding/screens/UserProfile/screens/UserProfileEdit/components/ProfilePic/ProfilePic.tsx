import { useState } from 'react';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { EditIcon, IconButton } from '@components';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { uploadImageToS3 } from '@api';

import styles from './styles';
import Toast from 'react-native-toast-message';
import {
  CompositeNavigationProp,
  useNavigation,
} from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { UserProfileScreenStackParamList } from '../../../../types';

type NavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<PostOnboardingFlowStackParamList>,
  NativeStackNavigationProp<UserProfileScreenStackParamList>
>;

const ProfilePic = () => {
  const navigation = useNavigation<NavigationProp>();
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
    navigation.navigate('MediaPicker', {
      maxLimit: 1,
      isOnboarding: false,
      onSelectPhotos: async (photos: string[]) => {
        if (!photos.length) return;
        setLocalPicUrl(photos[0]);
        const imageUrl = await uploadImageToS3({
          type: 'USER_PIC',
          filePath: photos[0],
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
