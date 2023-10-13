import { BaseButton, ScreenFrame, StyledText, UploadIcon } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { useChallengePhotoMutation } from '@hooks';
import { Alert, Dimensions, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const RejectedPhotoUploadScreen = ({ navigation }: Props) => {
  const navigateToCSChatRoom = () => {
    // navigat
  };
  const { bottom } = useSafeAreaInsets();

  const { mutateAsync } = useChallengePhotoMutation({});

  const onClickChallenge = () => {
    Alert.alert(
      'You are challenging the profile photo',
      'Our team will review the photo and get back to you soon',
      [
        {
          text: 'Cancel',
          onPress: () => {
            console.log('cancel');
          },
        },
        {
          text: 'Confirm',
          onPress: async () => {
            await mutateAsync({});
          },
        },
      ]
    );
  };

  const onClickUploadPhoto = () => {
    // route.params.onClickUploadPhoto();
    navigation.goBack();
  };

  return (
    <ScreenFrame>
      <View style={styles.cardWrapper}>
        <FastImage
          source={{
            uri: 'https://res.cloudinary.com/schmooze/image/upload/v1687436052/sadfgdfas_e2lsbw.jpg',
          }}
          style={{
            borderRadius: borderRadii['full'],
            height: 160,
            width: 160,
          }}
        />
        <FastImage
          source={require('@images/profile-verification-screen/warning.webp')}
          style={{
            position: 'absolute',
            height: 32,
            width: 32,
            top: 140,
            left: Dimensions.get('screen').width / 2 + 20,
          }}
        />
        <StyledText
          variant="h3"
          style={{
            textAlign: 'center',
          }}
        >{`Your photos don't follow Schmooze Guidelines`}</StyledText>
        <StyledText
          variant="b1-m"
          style={{
            textAlign: 'center',
          }}
        >
          Upload a photo of your real face! Help us keep Schmooze safe &
          authentic!
        </StyledText>
        <View
          style={{
            width: '100%',
          }}
        >
          <BaseButton
            icon={<UploadIcon />}
            label="Upload your photo"
            onPress={onClickUploadPhoto}
          />
        </View>
        <View
          style={{
            height: 1.2,
            width: '100%',
            backgroundColor: colors.dividerColor,
          }}
        />
        <View
          style={{
            backgroundColor: colors.blueL5,
            width: '100%',
            // width: Dimensions.get('screen').width - 40,
            borderRadius: dimensions[3],
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              gap: dimensions[3],
              padding: dimensions[4],
            }}
          >
            <FastImage
              source={require('@images/profile-verification-screen/challenge-icon.webp')}
              style={{
                height: 32,
                width: 32,
              }}
            />
            <StyledText
              style={{
                flex: 1,
                flexWrap: 'wrap',
              }}
            >
              If you think your face is clearly visible, try challenging our AI
            </StyledText>
          </View>
          <View
            style={{
              height: 0.8,
              width: '100%',
              backgroundColor: colors.chillGrey4,
            }}
          />
          <Pressable onPress={onClickChallenge}>
            <StyledText
              variant="b1-m"
              style={{
                alignSelf: 'center',
                paddingVertical: 12,
                color: colors.blueTypo,
              }}
            >
              Challenge
            </StyledText>
          </Pressable>
        </View>
      </View>
      <Pressable
        style={{
          aspectRatio: 1 / 1,

          bottom: dimensions[3] + bottom,
          elevation: 10,

          height: dimensions[13],
          position: 'absolute',
          right: dimensions[3],
        }}
        onPress={navigateToCSChatRoom}
      >
        <FastImage
          resizeMode="contain"
          source={require('@images/common/schmooze-boo-button.webp')}
          style={{
            flex: 1,
            height: dimensions[16],
          }}
        />
      </Pressable>
    </ScreenFrame>
  );
};

export default RejectedPhotoUploadScreen;
