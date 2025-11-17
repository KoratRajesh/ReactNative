import * as Haptics from 'expo-haptics';
import { Animated, View } from 'react-native';
import { BotIcon, OutlinedText, PrimaryButton, StyledText } from '@components';
import { useEffect, useRef } from 'react';
import CardFrame from '../CardFrame';
import FastImage from '@d11/react-native-fast-image';
import { NavigationProp } from '../../types';
import { useNavigation } from '@react-navigation/native';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';

const duration = 3000;

const AICompanionIntroCard = ({ isFirstCard }: Props) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const navigation = useNavigation<NavigationProp>();

  const { data: userDetails } = useUserDetailsQuery({});
  const image =
    userDetails?.gender === 'Male'
      ? 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/ai-companion/ai_companion_men_intro.webp'
      : 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/ai-companion/ai_companion_women_intro.webp';

  const callAppearedEvent = useRef(false);
  useEffect(() => {
    if (isFirstCard && !callAppearedEvent.current) {
      callAppearedEvent.current = true;
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.MemeCard,
      //   eventName: 'AI for Profile Nudge Appeared',
      //   properties: {
      //     photos: userDetails?.userMedia?.length ?? 0,
      //     prompts: userDetails?.bioPromptResponses?.length ?? 0,
      //   },
      // });
    }
  }, [
    isFirstCard,
    userDetails?.userMedia?.length,
    userDetails?.bioPromptResponses?.length,
  ]);

  useEffect(() => {
    if (isFirstCard) {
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

  const onPressTryForFree = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MemeCard,
    //   eventName: 'SC Clicked CTA',
    // });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('AIBot');
  };

  return (
    <CardFrame extraStyles={styles.cardFrame}>
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/behaviour-score/rating-intro-card-bg.webp')}
          style={styles.bgImage}
        />
        <View style={styles.infoWrap}>
          <StyledText style={styles.introducing}>INTRODUCING</StyledText>
          <OutlinedText variant="h1-pro">AI companion</OutlinedText>
        </View>
        <FastImage
          resizeMode="contain"
          source={{ uri: image }}
          style={styles.image}
        />
        <PrimaryButton
          icon={<BotIcon />}
          label="Try for free"
          size="lg"
          onPress={onPressTryForFree}
        />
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

export default AICompanionIntroCard;

export type Props = {
  isFirstCard: boolean;
};
