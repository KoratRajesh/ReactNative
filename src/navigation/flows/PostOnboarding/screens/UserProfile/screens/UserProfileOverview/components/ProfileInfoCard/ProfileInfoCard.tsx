import { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Avatar from '../Avatar';
import { dimensions, gradients } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { useUserDetailsQuery } from '@hooks';
import { View } from 'react-native';
import styles from './styles';
import BehaviorScoreCard from '../BehaviorScoreCard';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';

const ProfileInfoCard = () => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const navigation = useNavigation<PostOnboardingNavigationProp>();

  const { top } = useSafeAreaInsets();
  const wrapperStyle = useAnimatedStyle(() => {
    return {
      paddingTop: Math.max(top, dimensions[12]),
    };
  });

  const navigateToProfileEditScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Edit profile top button',
      properties: {
        current_profile_completion_score: percentComplete,
      },
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false },
    });
  };

  const navigateToBehaviorScore = () => {
    console.log('==> My Profile Screen: Behaviour score');
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MyProfileScreen,
    //   eventName: 'Behaviour score',
    // });
    navigation.navigate('BehaviorScore', { screen: 'BehaviorScoreHome' });
  };

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={gradients.userProfileHeader}
        style={[styles.gradient, wrapperStyle]}
      />
      <Avatar onPress={navigateToProfileEditScreen} />
      <BehaviorScoreCard onPress={navigateToBehaviorScore} />
    </View>
  );
};

export default ProfileInfoCard;
