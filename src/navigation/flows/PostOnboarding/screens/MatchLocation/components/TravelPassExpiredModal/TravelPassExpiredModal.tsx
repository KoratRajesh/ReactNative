import { View, Animated, Pressable, Platform } from 'react-native';
import { useEffect, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { colors } from '@foundation';
import { useBehaviourScore, useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Props } from './types';
import styles from './styles';
import { HighlightedText, PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';

const duration = 600;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TravelPassExpiredModal = ({ onClose }: Props) => {
  const { mutate: initMutate } = useInitDataMutation();
  const { data: behaviourScoreData } = useBehaviourScore();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const score = behaviourScoreData?.userBehaviourScore ?? 0;
  const logicTextOpacity = useRef(new Animated.Value(0)).current;
  const logicTextTranslate = useRef(new Animated.Value(-10)).current;
  const btnOpacity = useRef(new Animated.Value(0)).current;
  const btnTranslate = useRef(new Animated.Value(-10)).current;
  const containerHeight = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 0.7,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.IntroProfileRating,
      eventName: 'landing page appeared',
    });
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const todayDate = new Date().toISOString().split('T')[0];
      initMutate({
        behaviorScore: {
          introShown: true,
          cardShownDate: todayDate,
          cardShownCount: 2,
        },
      });
    }, 1000);
    return () => clearTimeout(timeout);
  }, [initMutate]);

  const sendEventIntroFinish = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.IntroProfileRating,
      eventName: 'intro finished',
    });
  };

  useEffect(() => {
    const timeoutReveal = setTimeout(() => {
      let start = null;
      const step = (timestamp) => {
        if (!start) start = timestamp;
        const progress = timestamp - (start ?? 0);
        if (Platform.OS === 'ios') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } else {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        if (progress < duration) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 300);

    const timeoutAnim = setTimeout(() => {
      Animated.timing(containerHeight, {
        toValue: 140,
        duration: 400,
        useNativeDriver: false,
      }).start();

      setTimeout(() => {
        sendEventIntroFinish();

        Animated.parallel([
          Animated.timing(logicTextOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(logicTextTranslate, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(btnOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(btnTranslate, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();
      }, 100);
    }, 1300);

    return () => {
      clearTimeout(timeoutReveal);
      clearTimeout(timeoutAnim);
    };
  }, [
    btnOpacity,
    btnTranslate,
    containerHeight,
    logicTextOpacity,
    logicTextTranslate,
    score,
  ]);

  const renewYourPlan = () => {};

  return (
    <View style={styles.wrapper}>
      <AnimatedPressable
        style={[styles.bgWrapper, { opacity: fadeAnim }]}
        onPress={onClose}
      />
      <View style={styles.matchLocationCard}>
        <FastImage
          resizeMode="contain"
          source={require('@assets/images/match-location/travel-pass-green.webp')}
          style={styles.travelPassIcon}
        />
        <View style={{ gap: 12, paddingVertical: 24 }}>
          <StyledText style={{ textAlign: 'center' }} variant="h3">
            Your Travel Pass expired
          </StyledText>
          <HighlightedText
            color={colors.primary.blueShadesBlue_4}
            coloredWords={['Bangalore']}
            normalColor={colors.typography.onyx}
            style={{ textAlign: 'center' }}
            text="Your match location is reset to your current city (Bangalore) since your Travel pass expired"
          />
        </View>
        <PrimaryButton
          label="Renew your plan"
          size="lg"
          onPress={renewYourPlan}
        />
        <View
          style={{
            paddingTop: 16,
            flexDirection: 'row',
            gap: 8,
            alignItems: 'center',
            paddingHorizontal: 8,
            paddingVertical: 4,
            backgroundColor: colors.background.white,
          }}
        >
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/common/user-white-placeholder.webp')}
            style={styles.userPic}
          />
          <StyledText
            style={{ color: colors.divider.dividerDark }}
            variant="c1-m"
          >
            Travel Pass got you 5 match in another city!
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default TravelPassExpiredModal;
