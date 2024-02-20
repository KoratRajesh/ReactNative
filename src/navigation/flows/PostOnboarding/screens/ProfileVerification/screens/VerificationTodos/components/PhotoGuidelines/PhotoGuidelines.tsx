import { View } from 'react-native';
import styles from './styles';
import { Divider, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import { useFetchInitData } from '@hooks';
import { useMemo } from 'react';
import { colors } from '@foundation';

const PhotoGuidelines = () => {
  const { data: profileVerificationPlaceholder } = useFetchInitData({
    select: (data) => data.profileVerificationPlaceholder,
  });
  const images = useMemo(() => {
    if (!profileVerificationPlaceholder) return [];

    return profileVerificationPlaceholder.images;
  }, [profileVerificationPlaceholder]);
  return (
    <View style={styles.wrapper}>
      <View style={styles.topWrapper}>
        <StyledText style={styles.header} variant="h3">
          ✅ Copy the pose exactly
        </StyledText>
        <FastImage source={{ uri: images[0] }} style={styles.topImage} />
      </View>
      <Divider color={colors.onyxBlue} />
      <View style={styles.bottomWrapper}>
        <StyledText style={styles.header} variant="h3">
          🚫 Avoid photos like these
        </StyledText>
        <View style={styles.imageRow}>
          {images.slice(1).map((image) => (
            <View key={image} style={styles.imageWrapper}>
              <FastImage source={{ uri: image }} style={styles.poseImage} />
              <StyledText style={styles.poseText} variant="b2-m">
                Sunglasses
              </StyledText>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default PhotoGuidelines;
