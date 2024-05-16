import { BaseButton, Show, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import { borderRadii, colors } from '@foundation';
import { Dimensions, Pressable, View } from 'react-native';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';
import { useRef } from 'react';

const PhotoReinstateModal = ({ onPressClose }) => {
  const { data: user } = useUserDetailsQuery();

  const url = useRef<string | undefined>();

  if (url.current === undefined) {
    url.current =
      user?.userMedia?.length ?? 0 > 0 ? user?.userMedia[0].photoUrl : '';
  }

  const width = Dimensions.get('screen').width;
  return (
    <Pressable style={styles.rejectedModalWrapper} onPress={onPressClose}>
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
            source={{ uri: url.current }}
            style={[
              styles.verificationRejectionImage,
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
          We could not find your face in your uploaded photo. We are reverting
          back to the old photo
        </StyledText>
        <View>
          <BaseButton label="Ok, got it!" size="lg" onPress={onPressClose} />
        </View>
      </View>
    </Pressable>
  );
};

export default PhotoReinstateModal;
