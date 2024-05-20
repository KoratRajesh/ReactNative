import { ArrowIcon, BaseButton, Show, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, Pressable, View } from 'react-native';

import { convertBase100ToHex } from '@utils';
import { useUserDetailsQuery } from '@hooks';

const RejectedVerificationModal = ({ onClose, onClickVerify, onClickEdit }) => {
  const { data: user } = useUserDetailsQuery();

  const width = Dimensions.get('screen').width;

  return (
    <Pressable
      style={{
        alignContent: 'center',
        alignItems: 'center',
        backgroundColor:
          colors._newColors.common.black + convertBase100ToHex(40),
        flex: 1,
        justifyContent: 'center',
        padding: dimensions[5],
      }}
      onPress={() => {
        onClose();
      }}
    >
      <View
        style={{
          backgroundColor: colors._newColors.common.white,
          width: '100%',
          padding: 20,
          position: 'absolute',
          bottom: 40,
          alignContent: 'center',
          justifyContent: 'center',
          borderRadius: borderRadii['md'],
          gap: 16,
        }}
      >
        <Show when={!!user}>
          <FastImage
            source={{
              uri:
                user && user.userMedia && user?.userMedia.length > 0
                  ? user.userMedia[0].photoUrl
                  : '',
            }}
            style={[
              {
                alignSelf: 'center',
                aspectRatio: 1 / 1,
                borderRadius: borderRadii['full'],
              },
              {
                width: width - 80,
              },
            ]}
          />
        </Show>
        <FastImage
          source={require('@assets/images/profile-verification-screen/rejected-icon-large.webp')}
          style={{
            height: 40,
            width: 40,
            position: 'absolute',
            top: width - 140,
            right: 40,
            overflow: 'visible',
          }}
        />
        <StyledText
          variant="h4"
          style={{
            textAlign: 'center',
          }}
        >
          Verification Failed!
        </StyledText>
        <StyledText
          variant="b2-m"
          style={{
            textAlign: 'center',
            color: colors._newColors.typography.onyx,
          }}
        >
          Your face might not be clear during the verification, OR the person in
          the verification process may not have matched with the photos in your
          profile.
        </StyledText>
        <View>
          <BaseButton
            label="Retry Verification"
            size="lg"
            onPress={() => {
              onClickVerify();
            }}
          />
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
          }}
        >
          <Pressable
            onPress={() => {
              onClickEdit();
            }}
          >
            <StyledText
              style={{
                color: colors._newColors.primary.yaleBlue,
              }}
            >
              Upload new photo
            </StyledText>
          </Pressable>
          <ArrowIcon color={colors._newColors.primary.yaleBlue} />
        </View>
      </View>
    </Pressable>
  );
};

export default RejectedVerificationModal;
