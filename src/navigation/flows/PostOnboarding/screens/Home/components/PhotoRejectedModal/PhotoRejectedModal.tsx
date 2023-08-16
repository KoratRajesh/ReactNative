import { Dimensions, Pressable, View } from 'react-native';
import { Image } from 'expo-image';

import styles from './styles';
import { useUserDetailsQuery } from '@hooks';
import { colors, dimensions } from '@foundation';
import { BaseButton, StyledText } from '@components';

const PhotoRejectedModal = ({ onClickEdit }) => {
  const { data: user } = useUserDetailsQuery();
  return (
    <Pressable style={styles.outerWrapper}>
      <View style={styles.wrapper}>
        <Image
          style={styles.imageWrapper}
          source={
            user?.userMedia.length ?? 0 > 0 ? user?.userMedia[0].photoUrl : ''
          }
        />
        <Image
          source={require('@images/profile-verification-screen/na-verification.webp')}
          style={{
            height: dimensions[6],
            width: dimensions[6],
            top: dimensions[20] - 20,
            left: Dimensions.get('screen').width / 2 + 20,
            position: 'absolute',
          }}
        />
        <StyledText
          variant="h3"
          style={{
            textAlign: 'left',
          }}
        >
          {`Your photo don't follow our community guidelines`}
        </StyledText>
        <StyledText
          style={{
            textAlign: 'left',
          }}
        >
          You have to
        </StyledText>
        <View
          style={{
            flexDirection: 'row',
            gap: dimensions[2],
            alignItems: 'center',
          }}
        >
          <Image
            source={
              user?.hasApprovedGalleryMedia
                ? require('@images/user-profile-edit-screen/step-complete.webp')
                : require('@images/user-profile-edit-screen/step-incomplete.webp')
            }
            style={{
              resizeMode: 'contain',
              height: dimensions[4],
              width: dimensions[4],
            }}
          />
          <StyledText>Upload a photo with your face</StyledText>
        </View>
        <View
          style={{
            flexDirection: 'row',
            gap: dimensions[2],
            alignItems: 'center',
          }}
        >
          <Image
            source={
              user?.isProfileVerified
                ? require('@images/user-profile-edit-screen/step-complete.webp')
                : require('@images/user-profile-edit-screen/step-incomplete.webp')
            }
            style={{
              resizeMode: 'contain',
              height: dimensions[4],
              width: dimensions[4],
            }}
          />
          <StyledText>Verify your profile</StyledText>
        </View>
        <View
          style={{
            flex: 1,
            width: '100%',
          }}
        >
          <BaseButton label="Edit Profile" size="lg" onPress={onClickEdit} />
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            alignContent: 'center',
            width: '100%',
          }}
        >
          <StyledText
            style={{
              color: colors.blueTypo,
            }}
          >
            💡 4,023
          </StyledText>
          <StyledText
            style={{
              color: colors.vampireBlack,
            }}
          >
            {' '}
            verified users in bangalore
          </StyledText>
        </View>
      </View>
    </Pressable>
  );
};

export default PhotoRejectedModal;
