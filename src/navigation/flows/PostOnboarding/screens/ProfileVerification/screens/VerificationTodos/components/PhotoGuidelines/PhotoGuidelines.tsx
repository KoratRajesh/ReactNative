import { Divider, Show, StyledText } from '@components';
import { useFetchInitData, useScreenCapture } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import RekogGuidelines from '../RekogGuidelines';
import { View } from 'react-native';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import styles from './styles';
import { useMemo } from 'react';

const PhotoGuidelines = () => {
  const { data: profileVerificationPlaceholder } = useFetchInitData({
    select: (data) => data.profileVerificationPlaceholder,
  });
  const { data: isRekogFaceLivenessEnabled = false } = useFetchInitData({
    select: (data) => data.isRekogFaceLivenessEnabled,
  });
  useScreenCapture();
  const images = useMemo(() => {
    if (!profileVerificationPlaceholder) return [];

    return profileVerificationPlaceholder.images;
  }, [profileVerificationPlaceholder]);
  return (
    <View style={styles.wrapper}>
      <Show
        fallback={<RekogGuidelines parent="todos" />}
        when={!isRekogFaceLivenessEnabled}
      >
        <View style={styles.topWrapper}>
          <StyledText style={styles.header} variant="h3">
            ✅ Copy the pose exactly
          </StyledText>
          <FastImage
            source={{ uri: images[0]?.url || '' }}
            style={styles.topImage}
          />
        </View>
      </Show>
      <Divider
        color={colors.divider.dividerBlueDiv + convertBase100ToHex(32)}
      />
      <View style={styles.bottomWrapper}>
        <StyledText style={styles.header} variant="h3">
          🚫 Avoid {isRekogFaceLivenessEnabled ? 'posing' : 'photos'} like these
        </StyledText>
        <View style={styles.imageRow}>
          {images.slice(1).map((image) => (
            <View key={image.category} style={styles.imageWrapper}>
              <View>
                <FastImage
                  source={{ uri: image?.url || '' }}
                  style={styles.poseImage}
                />
                <FastImage
                  resizeMode="contain"
                  source={require('@images/common/red-cross.webp')}
                  style={styles.cross}
                />
              </View>
              <StyledText style={styles.poseText} variant="b2-m">
                {image.category}
              </StyledText>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default PhotoGuidelines;
