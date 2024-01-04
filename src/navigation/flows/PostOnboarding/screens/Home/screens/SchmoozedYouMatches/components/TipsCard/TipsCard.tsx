import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { Show, StyledText } from '@components';
import { useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import styles from './styles';
import { ProfileProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import { dimensions } from '@foundation';

const TipsCard = () => {
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      profileCompletionPercentage: data.profileCompletionPercentage,
      userMedia: data.userMedia,
    }),
  });

  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  const openProfileEditOrMemeVibe = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Update profile',
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false },
    });
  };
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

  const isProfileComplete = userData?.profileCompletionPercentage === 100;
  const cardLabel = isProfileComplete
    ? `Swipe memes regularly and increase your chances of getting likes & matches!`
    : 'Completed & verified profiles get up to 2x more likes. Don’t miss out!';

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/Tips.webp')}
          style={styles.tipsLogo}
        />
        <StyledText style={styles.cardHeaderText} variant="b2-m">
          Tips & tricks
        </StyledText>
      </View>
      <View style={styles.cardContentWrapper}>
        <View style={styles.cardContent}>
          <Show
            when={!isProfileComplete}
            fallback={
              <FastImage
                source={require('@images/schmoozed-you-matches-screen/memesFrog.webp')}
                style={styles.memesImage}
              />
            }
          >
            <Pressable
              style={{ marginBottom: 10 }}
              onPress={openProfileEditOrMemeVibe}
            >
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
                <StyledText variant="b2-m">{`Update Profile (${userData?.profileCompletionPercentage} %)`}</StyledText>
              </View>
            </Pressable>
          </Show>
          <StyledText style={styles.cardDescription} variant="b2-m">
            {cardLabel}
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default TipsCard;
