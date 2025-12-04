import { View, Animated, Pressable, Platform } from 'react-native';
import { useEffect, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import { StyledText } from '@components';
import { useBehaviourScore, useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Props } from './types';
import styles from './styles';
import { MatchLocationCard } from '../../../Preferences/components/Settings/components';
import Svg, { Polygon } from 'react-native-svg';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';

const duration = 600;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TravelPassIntroModal = ({ onClose }: Props) => {
  const { mutate: initMutate } = useInitDataMutation();
  const { data: behaviourScoreData } = useBehaviourScore();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[15]) };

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

  const onPressMatchLocation = () => {};

  return (
    <Pressable style={[styles.wrapper, wrapperStyle]} onPress={onClose}>
      <AnimatedPressable
        style={[styles.bgWrapper, { opacity: fadeAnim }]}
        onPress={onClose}
      />
      <View style={styles.insideWrap}>
        <MatchLocationCard isBorderVisible onPress={onPressMatchLocation} />
        <View>
          <View style={styles.tooltipIcon}>{<TriangleTip />}</View>
          <View style={styles.progressInfoView}>
            <LinearGradient
              colors={['#FFFFFF', '#FAFFEB']}
              style={styles.gradient}
            />
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/match-location/travel-pass-green.webp')}
              style={styles.travelPassIcon}
            />
            <View style={styles.progressInfoText}>
              <StyledText
                style={{
                  color: colors.primary.blueShadesBlue_3,
                  textAlign: 'center',
                }}
              >
                Introducing Travel Pass
              </StyledText>
              <StyledText style={{ textAlign: 'center' }} variant="b2-m">
                Match beyond your current city & explore new profiles with
                Travel Pass
              </StyledText>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
};

const TriangleTip = () => (
  <Svg height={14} viewBox="0 0 24 14" width={24}>
    <Polygon fill={colors.background.white} points="0,14 12,0 24,14" />
  </Svg>
);

export default TravelPassIntroModal;
