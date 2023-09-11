import { BaseButton, StyledText } from '@components';
import { borderRadii, colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { convertBase100ToHex } from '@utils';
import FastImage from 'react-native-fast-image';
import { Pressable, View, useWindowDimensions } from 'react-native';

const VerificationResultModal = ({ onPressClose }) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const { width } = useWindowDimensions();
  if (!userMedia) {
    return <View />;
  }
  return (
    <Pressable
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.black + convertBase100ToHex(40),
        padding: 20,
      }}
      onPress={() => {
        onPressClose();
      }}
    >
      <View
        style={{
          backgroundColor: colors.white,
          padding: 20,
          width: '100%',
          borderRadius: borderRadii['sm'],
          alignItems: 'center',

          position: 'absolute',
          bottom: 40,
        }}
      >
        <FastImage
          source={{ uri: userMedia.length > 0 ? userMedia[0].photoUrl : '' }}
          style={{
            width: '100%',
            aspectRatio: 1 / 1,
            borderRadius: borderRadii['full'],
            padding: 20,
            marginTop: 20,
          }}
        />
        <FastImage
          source={require('@assets/images/profile-verification-screen/pending-icon.webp')}
          style={{
            position: 'absolute',
            right: 40,
            top: width - 120,
            height: 60,
            width: 60,
          }}
        />
        <StyledText
          variant="h3"
          style={{
            marginTop: 20,
          }}
        >
          Verification under review
        </StyledText>
        <StyledText
          variant="b2-m"
          style={{
            textAlign: 'center',
            marginTop: 8,
          }}
        >
          We are currently reviewing your video. This should take few minutes to
          verify
        </StyledText>
        <View style={{ width: '100%', marginTop: 20 }}>
          <BaseButton
            label="Continue"
            size="lg"
            onPress={() => {
              onPressClose();
            }}
          />
        </View>
        {/* <Button title="Close" onPress={() => setModalVisible(false)} /> */}
      </View>
    </Pressable>
  );
};

export default VerificationResultModal;
