import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';
// import InstagramSection from '../InstagramSection';
import { styles } from './styles';

import type { Props } from './types';
import { colors } from '@foundation';
import InstagramSection from '../InstagramSection';
import { useInstagramTokenExchangeMutation, useUserDetailsQuery } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';

const PhotoPicker = ({
  cameraPress,
  fromBottomSheet = false,
  galleryPress,
  onSelectPhoto,
}: Props) => {
  const { data: isInstagramLinked } = useUserDetailsQuery({
    select: (data) => data.isInstagramLinked,
    notifyOnChangeProps: ['data'],
  });
  const { mutate } = useInstagramTokenExchangeMutation({});
  const client = useQueryClient();
  const extraStyles = {
    backgroundColor: fromBottomSheet ? colors.chillGrey1 : colors.white,
  };

  return (
    <>
      <View style={styles.photoPickerCards}>
        <Pressable style={[styles.card, extraStyles]} onPress={cameraPress}>
          <View style={styles.cardInnerWrapper}>
            <FastImage
              source={require('@images/Onboarding/Camera.webp')}
              style={styles.camera}
            />
            <StyledText variant="b2-m">Camera</StyledText>
          </View>
        </Pressable>
        <Pressable style={[styles.card, extraStyles]} onPress={galleryPress}>
          <View style={styles.cardInnerWrapper}>
            <FastImage
              source={require('@images/Onboarding/Gallery.webp')}
              style={styles.gallery}
            />
            <StyledText variant="b2-m">Gallery</StyledText>
          </View>
        </Pressable>
      </View>
      <InstagramSection
        fromBottomSheet={fromBottomSheet}
        isInstagramLinked={isInstagramLinked ?? false}
        onSelectPhoto={onSelectPhoto}
        onLoginSuccess={(token) => {
          console.log(token);
          client.setQueryData(QueryKeyGenerator.InstagramToken(), () => {
            return token;
          });
          client.setQueryData(
            QueryKeyGenerator.SelfUser(),
            (user: UserProfile) => {
              return {
                ...user,
                isInstagramLinked: true,
              };
            }
          );
          mutate({ accessToken: token });
          onSelectPhoto();
        }}
      />
    </>
  );
};

export default PhotoPicker;
