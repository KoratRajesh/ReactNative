import { View } from 'react-native';
import {
  CircularTimer,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';
import { borderRadii, dimensions } from '@foundation';
import { useEffect, useRef } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import { useInterventionQueue } from '@hooks';
import { colors } from '@foundation';
import { StyleSheet } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

const TIMER_SECONDS = 5;

const PremiumNudgeScreen = ({ navigation, route }: Props) => {
  const { interviewType } = route.params;
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top ?? 0, dimensions[14]) };

  const { processNextIntervention } = useInterventionQueue();
  const isCloseEnable = useRef(false);

  const onClose = () => {
    navigation.goBack();
  };

  const onTimeout = () => {
    isCloseEnable.current = true;
  };

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', (e) => {
      processNextIntervention();
      if (!isCloseEnable.current) {
        e.preventDefault();
      }
    });

    return navListener;
  }, [navigation, processNextIntervention]);

  // const logEvent = useCallback(
  //   (eventName: string) => {
  //     AnalyticsManager.logEvent({
  //       eventType: EventEnum.SubscriptionTierNudge,
  //       eventName,
  //       properties: {
  //         nudge_type: groupType,
  //         user_type: subtype,
  //           product_previously_bought,
  //         }),
  //       },
  //     });
  //   },
  //   [
  //     groupType,
  //     hopium_score,
  //     no_of_chatrooms,
  //     no_of_days,
  //     no_of_matches,
  //     product_previously_bought,
  //     subtype,
  //     total_chatrooms,
  //   ]
  // );

  // const onGetPremium = () => {
  //   logEvent('Clicked');
  //   isCloseEnable.current = true;
  //   navigation.replace('Monetization', {
  //     screen: 'PremiumTiers',
  //     params: { groupType, source: 'Subscription Tier Nudge' },
  //   });
  // };

  // const firstTimeRef = useRef(true);
  // useEffect(() => {
  //   if (firstTimeRef.current) {
  //     logEvent('Appeared');
  //     firstTimeRef.current = false;
  //   }
  // }, [logEvent]);

  const onPressTryNow = () => {
    navigation.replace('ProfileVoiceInput', {
      type: interviewType ?? 'about_me',
    });
  };

  return (
    <ScreenFrame screenName="ProfileVoiceInputIntro">
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#071F31', '#06131E']}
          style={styles.bgOverlay}
        />
        <FastImage
          source={require('@images/common/voice-input-bg.webp')}
          style={styles.bgOverlay}
        />
        <View style={[styles.header, wrapperStyle]}>
          <View style={styles.timerWrap}>
            <CircularTimer
              crossStrokeWidth={1.2}
              seconds={TIMER_SECONDS}
              onClose={onClose}
              onTimeout={onTimeout}
            />
          </View>
          <OutlinedText variant="h2">MATCH MAKER</OutlinedText>
        </View>
        <View style={styles.insideWrap}>
          <AnimatedLottieView
            autoPlay
            cacheComposition
            loop={false}
            source={require('@lottie/common/voice-input-intro-2.json')}
            style={styles.lottie}
          />
          <View style={styles.headerInfo}>
            <StyledText style={styles.betaTag} variant="b2">
              BETA
            </StyledText>
            <StyledText style={styles.headerTitle} variant="b-ultra">
              Meet Riya, your AI wingwoman
            </StyledText>
          </View>
          <View style={{ gap: 20 }}>
            <View style={styles.infoWrap}>
              <FastImage
                source={require('@images/common/talk-to-riya.webp')}
                style={styles.infoIcon}
              />
              <StyledText style={styles.infoTitle} variant="b1">
                Talk to riya about your dream match & your type
              </StyledText>
            </View>
            <View style={styles.infoWrap}>
              <FastImage
                source={require('@images/common/handpicks-profiles.webp')}
                style={styles.infoIcon}
              />
              <StyledText style={styles.infoTitle} variant="b1">
                Talk to riya about your dream match & your type
              </StyledText>
            </View>
          </View>
        </View>
        <View style={styles.bottomContainer}>
          <PrimaryButton
            label="Try now"
            variant="white"
            onPress={onPressTryNow}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PremiumNudgeScreen;

const infoTileBg = '#06121D';
const styles = StyleSheet.create({
  betaTag: {
    alignSelf: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderRadius: borderRadii.full,
    color: colors.greenShades.gShadesGreen_8,
    paddingHorizontal: dimensions[1],
  },
  bgOverlay: StyleSheet.absoluteFillObject,
  bottomContainer: {
    gap: 20,
    paddingHorizontal: dimensions[5],
  },
  header: {
    alignItems: 'center',
    paddingBottom: dimensions[3],
  },
  headerInfo: { gap: dimensions[3] },
  headerTitle: {
    color: colors.common.white,
    textAlign: 'center',
  },
  infoIcon: {
    height: 56,
    width: 70,
  },
  infoTitle: {
    color: colors.common.white,
    flex: 1,
  },
  infoWrap: {
    alignItems: 'center',
    backgroundColor: infoTileBg,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[2],
  },
  insideWrap: {
    flex: 1,
    gap: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
  lottie: {
    alignSelf: 'center',
    aspectRatio: 335 / 304,
    width: '100%',
  },
  timerWrap: {
    aspectRatio: 1,
    bottom: dimensions[3],
    height: dimensions[8],
    left: dimensions[5],
    position: 'absolute',
  },
  wrapper: {
    backgroundColor: colors.common.black,
    flex: 1,
    gap: dimensions[3],
    paddingBottom: dimensions[7],
  },
});
