import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { ProfileProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import { StyledText } from '@components';
import { dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import styles from './styles';

const EditProfileTip = () => {
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      profileCompletionPercentage: data.profileCompletionPercentage,
      userMedia: data.userMedia,
    }),
  });

  const collapseProgress = useSharedValue(0);

  const imageWrapperStyle = useAnimatedStyle(() => {
    return {
      padding: interpolate(
        collapseProgress.value,
        [0, 1],
        [dimensions[1.5], dimensions[0.5]]
      ),
      width: interpolate(
        collapseProgress.value,
        [0, 1],
        [dimensions[23], dimensions[8]]
      ),
    };
  });

  return (
    <>
      <View style={{ marginBottom: 10 }}>
        <Animated.View style={[styles.imageWrapper, imageWrapperStyle]}>
          <ProfileProgressRing />
          <FastImage
            style={styles.image}
            source={{
              uri:
                (userData && userData.userMedia.length > 0
                  ? userData.userMedia[0].photoUrl
                  : '') ?? '',
            }}
          />
          <View style={styles.editIconWrapper}>
            <FastImage
              source={require('@images/user-profile-edit-screen/edit-fab.webp')}
              style={{
                height: dimensions[5],
                aspectRatio: 1,
              }}
            />
          </View>
        </Animated.View>
        <View style={styles.chipWrapper}>
          <StyledText variant="b2-m">{`${userData?.profileCompletionPercentage}%`}</StyledText>
        </View>
      </View>
      <StyledText style={styles.cardDescription} variant="b2-m">
        Complete your profile to 💯%, and get up to 5x more likes.
      </StyledText>
    </>
  );
};

export default EditProfileTip;
