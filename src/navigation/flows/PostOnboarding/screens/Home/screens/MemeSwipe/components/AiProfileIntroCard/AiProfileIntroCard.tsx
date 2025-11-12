import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, View } from 'react-native';
import { PrimaryButton, StyledText } from '@components';
import { useCallback, useEffect, useRef } from 'react';
import CardFrame from '../CardFrame';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationProp } from '../../types';
import { PurchasableGroupTypes } from '@types';
import { useNavigation } from '@react-navigation/native';
import styles from './styles';
import { useAiProfileFeatureStatus, useUserDetailsQuery } from '@hooks';

const duration = 3000;

const AiProfileIntroCard = ({ isFirstCard }: Props) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const navigation = useNavigation<NavigationProp>();

  const { data: userDetails } = useUserDetailsQuery({});
  const title = 'Improve your bio & photo with Schmooze AI';
  const aiText =
    userDetails?.gender === 'Male'
      ? 'GET 3X MORE PROFILE VIEW'
      : 'GET 3X BETTER MATCHES';

  const onPaymentSuccess = useCallback(
    (
      groupType: PurchasableGroupTypes | '',
      label: string,
      didBuySomething: boolean
    ) => {
      if (didBuySomething) {
        navigation.navigate('UserProfile', {
          screen: 'UserProfileEdit',
          params: { openCompletetionModal: false },
        });
      }
    },
    [navigation]
  );

  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const callAppearedEvent = useRef(false);
  useEffect(() => {
    if (isFirstCard && !callAppearedEvent.current) {
      callAppearedEvent.current = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeCard,
        eventName: 'AI for Profile Nudge Appeared',
        properties: {
          photos: userDetails?.userMedia?.length ?? 0,
          prompts: userDetails?.bioPromptResponses?.length ?? 0,
        },
      });
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [
    progressAnim,
    isFirstCard,
    userDetails?.userMedia?.length,
    userDetails?.bioPromptResponses?.length,
  ]);

  const navigateToScreen = () => {
    if (isAiProfileLifetime) {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: { openCompletetionModal: false },
      });
    } else {
      navigation.navigate('Monetization', {
        screen: 'AIPlansScreen',
        params: {
          groupType: 'AI_PROFILE_ASSISTANT',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
          source: 'AI for profile intro card',
        },
      });
    }
  };

  const onPressTryNow = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeCard,
      eventName: 'AI for Profile clicked CTA',
      properties: {
        photos: userDetails?.userMedia?.length ?? 0,
        prompts: userDetails?.bioPromptResponses?.length ?? 0,
      },
    });
    navigateToScreen();
  };

  return (
    <CardFrame extraStyles={styles.cardFrame}>
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#000000', '#020F12', '#021317', '#063846']}
          locations={[0, 0.25, 0.58, 1]}
          style={styles.bgGradient}
        />
        <FastImage
          resizeMode="contain"
          source={require('@images/aiphotopicker/ai-for-profile.webp')}
          style={styles.icon}
        />
        <View style={styles.titleWrap}>
          <StyledText style={styles.titleText} variant="h2">
            {title}
          </StyledText>
        </View>
        <View style={styles.body}>
          <View style={styles.aiPickerWrap}>
            <LinearGradient
              colors={['#093B5D', '#03253A']}
              style={styles.bgGradient}
            />
            <StyledText style={styles.improveWithAI}>{aiText}</StyledText>
          </View>
          <View style={styles.btnWrapper}>
            <PrimaryButton
              label="Try now"
              variant="white"
              onPress={onPressTryNow}
            />
          </View>
        </View>
      </View>
      <View style={styles.progressContainer}>
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
    </CardFrame>
  );
};

export default AiProfileIntroCard;

export type Props = {
  isFirstCard: boolean;
};
