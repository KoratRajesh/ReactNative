import { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Avatar from '../Avatar';
import { dimensions, gradients } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { useUserDetailsQuery } from '@hooks';
import { Modal, View } from 'react-native';
import styles from './styles';
import BehaviorScoreCard from '../BehaviorScoreCard';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import BehaviorScoreIntroModal from '../BehaviorScoreIntroModal';
import { useState } from 'react';

const ProfileInfoCard = () => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  const [showIntroModal, setShowIntroModal] = useState(false);
  const [bsCardY, setBsCardY] = useState<number>(0);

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
    //check if not first time then normal flow
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Behaviour score',
    });
    navigation.navigate('BehaviorScore', { screen: 'BehaviorScoreHome' });
  };

  return (
    <>
      <View style={styles.wrapper}>
        <LinearGradient
          colors={gradients.userProfileHeader}
          style={[styles.gradient, wrapperStyle]}
        />
        <Avatar onPress={navigateToProfileEditScreen} />
        <View onLayout={(e) => setBsCardY(e.nativeEvent.layout.y)}>
          <BehaviorScoreCard
            // showIntoText
            onFinish={() => setShowIntroModal(true)}
            onPress={navigateToBehaviorScore}
          />
        </View>
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showIntroModal}
      >
        <BehaviorScoreIntroModal
          position={bsCardY}
          onPress={() => setShowIntroModal(false)}
        />
      </Modal>
    </>
  );
};

export default ProfileInfoCard;
