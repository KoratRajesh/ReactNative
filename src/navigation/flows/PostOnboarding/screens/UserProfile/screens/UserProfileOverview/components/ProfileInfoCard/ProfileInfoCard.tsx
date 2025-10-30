import { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Avatar from '../Avatar';
import { dimensions, gradients } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import { Modal, View } from 'react-native';
import styles from './styles';
import BehaviorScoreCard from '../BehaviorScoreCard';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import BehaviorScoreIntroModal from '../BehaviorScoreIntroModal';
import { useEffect, useState } from 'react';
import ImproveYourProfileCard from '../ImproveYourProfileCard';

const ProfileInfoCard = () => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const { data: config } = useFetchInitData();
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  const [animationFinish, setAnimationFinish] = useState(false);
  const [showIntroModal, setShowIntroModal] = useState(false);
  const [bsCardY, setBsCardY] = useState<number>(0);

  const { top } = useSafeAreaInsets();
  const wrapperStyle = useAnimatedStyle(() => {
    return {
      paddingTop: Math.max(top, dimensions[12]),
    };
  });

  const introShown = !!config?.userAppConfig?.behaviorScore?.introShown;
  const bookmarkIntroShown =
    !!config?.userAppConfig?.bookmarkIntro?.introModalShown;
  const bookmarkTooltipShown =
    !!config?.userAppConfig?.bookmarkIntro?.tooltipShown;

  useEffect(() => {
    if (!animationFinish) return;
    const shouldShowIntro =
      !introShown && !(bookmarkIntroShown && !bookmarkTooltipShown);
    if (shouldShowIntro) {
      setShowIntroModal(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animationFinish, introShown, bookmarkIntroShown]);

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

  const onTapCloseIntro = () => {
    setShowIntroModal(false);
  };

  const onPressAIPhotopicker = () => {
    //TODO:
  };
  const onPressImproveMyBio = () => {
    //TODO:
  };

  const navigateToBehaviorScore = () => {
    setShowIntroModal(false);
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
            showIntoText={!introShown}
            onFinish={() => setAnimationFinish(true)}
            onPress={navigateToBehaviorScore}
          />
        </View>
        <ImproveYourProfileCard
          onPressAIPhotopicker={onPressAIPhotopicker}
          onPressImproveMyBio={onPressImproveMyBio}
        />
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showIntroModal}
      >
        <BehaviorScoreIntroModal
          position={bsCardY}
          onClose={onTapCloseIntro}
          onPress={navigateToBehaviorScore}
        />
      </Modal>
    </>
  );
};

export default ProfileInfoCard;
