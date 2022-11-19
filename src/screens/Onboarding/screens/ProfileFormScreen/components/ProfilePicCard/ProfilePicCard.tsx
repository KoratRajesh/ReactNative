import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';

import { Button, StyledText } from '@components';
import { BottomSheet } from '../BottomSheet';
import { ProfilePicStatusTile } from '../ProfilePicStatusTile';

import styles from './styles';
import { dimensions, gridSystem } from '@foundation';

const PLACEHOLDER_IMAGE_WIDTH =
  gridSystem.screenGrid.getWidthByColumns(6) - dimensions[24];
const PLACEHOLDER_IMAGE_URL = `https://res.cloudinary.com/schmooze/image/upload/c_scale,w_${
  PLACEHOLDER_IMAGE_WIDTH + 20
}/v1668709569/react-native-app/Onboarding%20Screen/profile-photo-placeholder.webp`;

const ProfilePicCard = () => {
  const { bottom } = useSafeAreaInsets();
  const bottomSheetStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
  };

  const placeholderImageStyle = { width: PLACEHOLDER_IMAGE_WIDTH };

  return (
    <View style={styles.wrapper}>
      <View style={styles.placeholderImageWrapper}>
        <Image
          resizeMethod="scale"
          resizeMode="contain"
          source={{ uri: PLACEHOLDER_IMAGE_URL }}
          style={[styles.placeholderImage, placeholderImageStyle]}
        />
      </View>
      <ProfilePicStatusTile state="noImage" style={styles.statusTile} />

      <BottomSheet>
        <View style={[bottomSheetStyle, styles.bottomSheetContentWrapper]}>
          <Animated.View style={styles.bottomSheetIndicatorTextWrapper}>
            <StyledText variant="b2-m">Please wait a while...</StyledText>
          </Animated.View>

          {/* TODO: Add button icon */}
          <Button
            colorScheme="purple"
            label="Upload a photo"
            variant="primary"
          />
        </View>
      </BottomSheet>
    </View>
  );
};

export { ProfilePicCard };
