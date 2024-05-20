import { StyledText } from '@components';
import { borderRadii, colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { convertBase100ToHex } from '@utils';
import FastImage from 'react-native-fast-image';
import { Pressable, View, Dimensions } from 'react-native';

const VerificationResultModal = ({ onPressClose }) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  if (!userMedia) {
    return <View />;
  }
  return (
    <Pressable
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor:
          colors._newColors.common.black + convertBase100ToHex(40),
        padding: 20,
      }}
      onPress={() => {
        onPressClose();
      }}
    >
      <View
        style={{
          backgroundColor: colors._newColors.common.white,
          padding: 20,
          width: '100%',
          borderRadius: borderRadii['sm'],
          alignItems: 'center',

          position: 'absolute',
          bottom: 40,
        }}
      >
        <StyledText variant="h3">Verification Failed</StyledText>
        <FastImage
          source={{ uri: userMedia.length > 0 ? userMedia[0].photoUrl : '' }}
          style={{
            width: 160,
            height: 160,
            borderRadius: borderRadii['full'],
            padding: 20,
            marginTop: 20,
          }}
        />
        <FastImage
          source={require('@assets/images/profile-verification-screen/warning.webp')}
          style={{
            position: 'absolute',
            left: Dimensions.get('screen').width / 2 + 20,
            top: 190,
            height: 24,
            width: 24,
          }}
        />

        <StyledText
          variant="b2-m"
          style={{
            textAlign: 'center',
            marginTop: 8,
          }}
        >
          Ensure your face is clearly visible in one of the photos in your
          profile
        </StyledText>

        {/* <Button title="Close" onPress={() => setModalVisible(false)} /> */}
      </View>
    </Pressable>
  );
};

export default VerificationResultModal;
