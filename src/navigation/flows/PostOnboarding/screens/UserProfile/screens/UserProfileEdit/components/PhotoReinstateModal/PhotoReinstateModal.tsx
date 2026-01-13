import { BaseButton, Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { useRef } from 'react';
import { Dimensions, Pressable, View } from 'react-native';
import styles from './styles';

const PhotoReinstateModal = ({ onPressClose }) => {
  const { data: user } = useUserDetailsQuery();

  const url = useRef<string | undefined>();

  if (url.current === undefined) {
    url.current =
      user?.userMedia?.length ?? 0 > 0 ? user?.userMedia[0]?.photoUrl : '';
  }

  const width = Dimensions.get('screen').width;
  return (
    <Pressable style={styles.rejectedModalWrapper} onPress={onPressClose}>
      <View
        style={{
          backgroundColor: colors.common.white,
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
                width: 120,
              },
            ]}
          />
        </Show>
        <FastImage
          source={require('@assets/images/common/red-cross.webp')}
          style={{
            height: 32,
            aspectRatio: 1,
            position: 'absolute',
            top: 110,
            left: width / 2 + 16,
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
            color: colors.typography.onyx,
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
